import { createRandom, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { measure } from '../roots/ground.mjs';
import { INK } from '../world/palette.mjs';
import { CLOUD, IRON, ROCK, SKY, TURF, WOOD } from './palette.mjs';

/** Céu com nuvens empilhadas. `depth` vai de 0, em cima, a 1. */
function skyAt(x, y, depth) {
  const puff = fractalNoise(x / 90, y / 34);
  const curl = fractalNoise(x / 38 + 7, y / 17);
  const bank = puff * 0.7 + curl * 0.3;
  if (bank > 0.57)
    return rampColor(CLOUD, 4.4 - (bank - 0.57) * 15 - fractalNoise(x / 60, y / 14) * 0.6, x, y);
  return rampColor(SKY, 5.6 - depth * 3 + (puff - 0.5) * 1.6, x, y);
}

/** Ilhas de pedra e capim, com a raiz de rocha pendurada embaixo. */
export function paintIslands({ width, height, rooms, paths, seed = 3 }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(seed);
  const field = measure(width, height, rooms, []);
  const road = measure(width, height, [], paths);
  const at = (x, y) => (y < 0 || y >= height ? 99 : field[y * width + x]);
  const hangs = rooms.map((room) => ({ ...room, long: Math.min(130, room.ry * 1.1 + 26) }));

  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      canvas.set(x, y, skyAt(x, y, y / height));
      for (const [i, { x: cx, y: cy, rx, ry, long }] of hangs.entries()) {
        const side = (x - cx) / rx;
        if (Math.abs(side) >= 1) continue;
        const rim = cy + Math.sqrt(1 - side * side) * ry;
        const down = y - rim;
        const spike = fractalNoise(x / 13 + i * 9, 4) * 0.7 + fractalNoise(x / 5, i) * 0.3;
        const tip = long * (1 - side * side) ** 0.6 * (0.45 + spike);
        if (down < -8 || down > tip) continue;
        canvas.set(
          x,
          y,
          down > tip - 2
            ? INK
            : rampColor(
                ROCK,
                2.2 + (down / tip) * 2.4 + side * 0.7 + (fractalNoise(x / 6, y / 13) - 0.5) * 2,
                x,
                y,
              ),
        );
      }
    }

  // Pontes de tábua, com corrente dos dois lados.
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const inside = road[y * width + x];
      if (inside >= 0) {
        if (inside < 6 && at(x, y) > 0) canvas.set(x, y, inside > 4 ? INK : WOOD[4]);
        continue;
      }
      const isDown = paths.some(
        ({ points }) =>
          Math.abs(points[0][0] - points[1][0]) < 20 &&
          Math.abs(x - points[0][0]) < 50 &&
          y > points[0][1] - 40 &&
          y < points[1][1] + 40,
      );
      const run = isDown ? y : x;
      const seam = run % 11 < 1;
      const plank = Math.floor(run / 11);
      canvas.set(
        x,
        y,
        inside > -2
          ? INK
          : inside > -6
            ? rampColor(IRON, 1.2 + (run % 9 < 4 ? 1.6 : 0), x, y)
            : seam
              ? WOOD[4]
              : rampColor(
                  WOOD,
                  1.1 +
                    fractalNoise(plank * 3.7, 2) * 1.5 +
                    (fractalNoise(x / (isDown ? 14 : 4), y / (isDown ? 4 : 14)) - 0.5),
                  x,
                  y,
                ),
      );
    }

  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const inside = at(x, y);
      if (inside >= 0) continue;
      if (inside > -2) {
        canvas.set(x, y, INK);
        continue;
      }
      const wear = fractalNoise(x / 44 + seed, y / 30);
      const isPaved = inside < -30 && wear > 0.44;
      const [row, shift] = [Math.floor(y / 15), Math.floor(y / 15) % 2 ? 12 : 0];
      const slab = fractalNoise(Math.floor((x + shift) / 24) * 2.3 + 5, row * 1.7);
      const seam = (x + shift) % 24 < 1 || y % 15 < 1;
      canvas.set(
        x,
        y,
        isPaved
          ? rampColor(
              ROCK,
              seam ? 3 : 0.7 + slab * 1.4 + (fractalNoise(x / 5, y / 4) - 0.5) * 0.7,
              x,
              y,
            )
          : rampColor(
              TURF,
              (inside > -7 ? 0.4 : 1.3) +
                (fractalNoise(x / 20, y / 13) - 0.5) * 2.2 +
                (fractalNoise(x / 2, y / 3) > 0.68 ? -0.8 : 0),
              x,
              y,
            ),
      );
    }

  // Correntes grossas que somem nas nuvens.
  const links = [];
  // A ilhota pequena é a única solta.
  for (const { x, y, rx } of rooms.filter((room) => room.rx > 80))
    for (const side of [-1, 1])
      links.push([x + side * rx * 0.9, y - 6, x + side * (rx + 190), y - 330]);
  for (const [x0, y0, x1, y1] of links)
    for (let i = 0; i < 17; i++) {
      const [cx, cy] = [x0 + ((x1 - x0) * i) / 17, y0 + ((y1 - y0) * i) / 17];
      if (at(Math.max(0, Math.min(width - 1, Math.round(cx))), Math.round(cy)) < -4 && i > 2) break;
      const [rx, ry] = i % 2 ? [4, 8] : [8, 6];
      for (let dy = -ry - 1; dy <= ry + 1; dy++)
        for (let dx = -rx - 1; dx <= rx + 1; dx++) {
          const d = Math.hypot(dx / rx, dy / ry);
          const [qx, qy] = [Math.round(cx + dx), Math.round(cy + dy)];
          if (d > 1.16 || d < 0.42 || qx < 0 || qx >= width) continue;
          // Longe, a corrente some na bruma.
          if ((qx + qy) % 2 && i > 11) continue;
          canvas.set(qx, qy, d > 0.98 || d < 0.54 ? INK : rampColor(IRON, 1.4 + dx / 5, qx, qy));
        }
    }
  for (let i = 0; i < 90; i++) {
    const [x, y] = [Math.floor(random() * width), Math.floor(random() * height)];
    if (at(x, y) < -8) {
      canvas.set(x, y, ['#ffffff', '#ffd66a', '#f39bbd'][i % 3]);
      canvas.set(x, y + 1, TURF[3]);
    }
  }
  return canvas;
}

/** Nuvens que emendam em cima e embaixo, para passar correndo. */
export function paintRush(size, isNear) {
  const canvas = new Canvas(size, size);
  // Mistura as bordas com o outro lado, para o desenho emendar.
  const wrap = (x, y, long, tall, seed) => {
    const at = (px, py) => fractalNoise(px / long + seed, py / tall + seed);
    const [u, v] = [x / size, y / size];
    const row = (py) => at(x, py) * (1 - u) + at(x - size, py) * u;
    return row(y) * (1 - v) + row(y - size) * v;
  };
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const bank = wrap(x, y, isNear ? 74 : 60, isNear ? 30 : 24, isNear ? 90 : 40);
      if (isNear) {
        if (bank > 0.57) canvas.set(x, y, rampColor(CLOUD, 3.4 - (bank - 0.57) * 17, x, y));
      } else
        canvas.set(
          x,
          y,
          bank > 0.53
            ? rampColor(SKY, 3.9 - (bank - 0.53) * 15, x, y)
            : rampColor(SKY, 5.2 - (bank - 0.4) * 6, x, y),
        );
    }
  return canvas;
}
