import { hash2, mosaic } from '../cells.mjs';
import { createRandom, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { fill } from '../sheet.mjs';
import { BONE, FROST, LINE, NIGHT, ORANGE, PINK, STONE, TEAL } from './palette.mjs';

/** Pedra de rua, redonda e gasta. */
function cobble(x, y, light = 0, ramp = STONE) {
  const cell = mosaic(x, y * 1.25, 13, 5);
  if (cell.edge < 1.6) return rampColor(NIGHT, 3.1 + light * 0.4, x, y);
  const tilt = (x - cell.x + (y * 1.25 - cell.y) * 1.5) / 13;
  return rampColor(
    ramp,
    1.9 + (cell.id - 0.5) * 1.5 + tilt * 0.8 + light + (fractalNoise(x / 5, y / 5) - 0.5) * 0.7,
    x,
    y,
  );
}

/** Ladrilho pintado: losangos com uma flor no meio. */
function tile(x, y, light) {
  const [u, v] = [((x % 32) + 32) % 32, ((y % 24) + 24) % 24];
  const near = Math.abs(u - 16) / 16 + Math.abs(v - 12) / 12;
  const far = Math.hypot(u - 16, (v - 12) * 1.3);
  if (far < 2.4) return rampColor(ORANGE, 0.8 + light, x, y);
  if (far < 6 + Math.sin(Math.atan2(v - 12, u - 16) * 6) * 1.8)
    return rampColor(PINK, 1.7 + light, x, y);
  if (Math.abs(near - 1) < 0.07) return rampColor(BONE, 1.6 + light, x, y);
  return near < 1
    ? rampColor(NIGHT, 0.9 + light + (fractalNoise(x / 6, y / 6) - 0.5), x, y)
    : rampColor(TEAL, 2.9 + light * 0.7, x, y);
}

/** Pétalas espalhadas: mais no meio do caminho, menos na beira. */
function petals(canvas, random, count, place, ramps) {
  for (let i = 0; i < count; i++) {
    const [x, y] = place(random);
    const ramp = ramps[Math.floor(random() * ramps.length)];
    const [px, py] = [Math.round(x), Math.round(y)];
    canvas.set(px, py, ramp[1]);
    canvas.set(px + 1, py, ramp[random() > 0.5 ? 0 : 2]);
    if (random() > 0.5) canvas.set(px, py + 1, ramp[2]);
  }
}

/** O céu da festa, com os morros cheios de velas. */
function sky(canvas, width, base, random) {
  fill(canvas, 0, 0, width, base, (x, y) =>
    rampColor(NIGHT, 4.9 - (y / base) * 3 + (fractalNoise(x / 70, y / 26) - 0.5) * 1.4, x, y),
  );
  for (let i = 0; i < 130; i++)
    canvas.set(
      Math.floor(random() * width),
      Math.floor(random() * base * 0.6),
      i % 4 ? NIGHT[0] : BONE[1],
    );
  for (const [layer, tone] of [
    [0, 3.4],
    [1, 4.2],
  ])
    for (let x = 0; x < width; x++) {
      const top = base - 58 + layer * 24 - fractalNoise(x / 58 + layer * 9, 4) * 34;
      for (let y = Math.floor(top); y < base; y++) {
        canvas.set(x, y, rampColor(NIGHT, tone, x, y));
        if (hash2(x >> 1, y >> 1, layer) > 0.985)
          canvas.set(x, y, hash2(x, y) > 0.4 ? ORANGE[1] : TEAL[1]);
      }
      // Cruzes e lápides na linha do morro.
      if (x % 23 === 7 + layer * 5) {
        fill(canvas, x - 1, top - 9, x + 2, top + 2, NIGHT[5]);
        fill(canvas, x - 4, top - 6, x + 5, top - 4, NIGHT[5]);
      }
    }
}

export function carnivalFloor({ width, height, floor, fountain, gate, book, bench }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(1311);
  const edge = (x, y) =>
    Math.min(x - 10, width - 10 - x, height - 14 - y) + (fractalNoise(x / 22, y / 22) - 0.5) * 12;
  const road = (x, y) =>
    Math.min(
      Math.abs(x - fountain.x + Math.sin(y / 34) * 9) - 34,
      Math.abs(y - fountain.y - 24 + Math.sin(x / 46) * 12) - 26,
    );
  fill(canvas, 0, 130, width, height, (x, y) => {
    const inside = edge(x, y);
    if (inside < 0) return rampColor(NIGHT, 4.4 + (fractalNoise(x / 9, y / 9) - 0.5), x, y);
    if (inside < 3) return inside < 1.4 ? BONE[2] : STONE[3];
    // O frio da Jarl come o chão em volta do banco.
    const cold =
      Math.hypot((x - bench.x) / 88, (y - bench.y) / 62) +
      (fractalNoise(x / 11, y / 11) - 0.5) * 0.5;
    if (cold < 1) return cobble(x, y, cold < 0.7 ? 0 : 0.5, FROST);
    const ring = Math.hypot(x - fountain.x, (y - fountain.y) * 1.35);
    if (ring > 104 && ring < 108) return BONE[2];
    if (ring < 104)
      return ring > 98 ? TEAL[3] : tile(x - fountain.x + 16, y - fountain.y + 12, ring / 110);
    if (road(x, y) < 0) return tile(x, y, road(x, y) > -4 ? 1.6 : 0.6);
    return cobble(x, y, y < 160 ? 0.8 : 0);
  });
  sky(canvas, width, 132, random);
  fill(canvas, 0, 130, width, 146, (x, y) => (y < 133 ? LINE : cobble(x, y, 1.2)));
  const petalRoad = (r) => {
    const t = r();
    return r() > 0.45
      ? [fountain.x + (r() - 0.5) * 62, book.y + t * (gate.y - book.y)]
      : [40 + t * (width - 80), fountain.y + 24 + (r() - 0.5) * 48];
  };
  petals(canvas, random, 900, petalRoad, [ORANGE, ORANGE, PINK]);
  petals(
    canvas,
    random,
    420,
    (r) => [30 + r() * (width - 60), floor.top + r() * (height - floor.top - 30)],
    [PINK, TEAL, ORANGE],
  );
  return canvas;
}

/** A roda de pedra solta no vazio, com as marcas das horas. */
export function ringFloor({ width, height, center, rx, ry, slices }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(1322);
  const tint = [PINK, TEAL];
  fill(canvas, 0, 0, width, height, (x, y) => {
    const [u, v] = [(x - center.x) / rx, (y - center.y) / ry];
    const far = Math.hypot(u, v);
    const rim = v > 0 ? 1.08 : 1;
    if (far > rim + (fractalNoise(x / 9, y / 9) - 0.5) * 0.05 * (rim - 1) * 12) {
      // O rio de almas embaixo.
      const drift = fractalNoise(x / 46 + y / 90, y / 13);
      return drift > 0.68 ? TEAL[4] : rampColor(NIGHT, 5.4 - drift * 2.4, x, y);
    }
    const lower = v > 0 && far > 1;
    if (lower) return rampColor(STONE, 3 + (y % 7 < 1 ? 1 : 0), x, y);
    if (far > 0.97) return BONE[2];
    if (far > 0.9) return Math.floor(Math.atan2(v, u) * 22) % 2 ? BONE[1] : PINK[3];
    const turn = ((Math.atan2(v, u) + Math.PI * 2) / (Math.PI * 2)) * slices;
    const near = Math.abs(turn - Math.round(turn)) * far * rx * 0.72;
    if (near < 1.4) return NIGHT[5];
    if (far < 0.2) return tile(x - center.x + 16, y - center.y + 12, 0.2);
    if (Math.abs(far - 0.2) < 0.015 || Math.abs(far - 0.62) < 0.012) return BONE[3];
    // Uma flor de osso em cada fatia.
    const middle = ((Math.floor(turn) % slices) + 0.5) * ((Math.PI * 2) / slices);
    const [fx, fy] = [
      center.x + Math.cos(middle) * rx * 0.76,
      center.y + Math.sin(middle) * ry * 0.76,
    ];
    const [px, py] = [x - fx, (y - fy) * 1.35];
    const petal = Math.hypot(px, py) - 11 - Math.sin(Math.atan2(py, px) * 8) * 4;
    if (petal < 0) return rampColor(tint[Math.floor(turn) % 2], petal > -1.4 ? 1.4 : 2.7, x, y);
    return cobble(x, y, far * 0.5 - 0.2);
  });
  petals(
    canvas,
    random,
    260,
    (r) => {
      const a = r() * Math.PI * 2;
      const far = Math.sqrt(r()) * 0.88;
      return [center.x + Math.cos(a) * rx * far, center.y + Math.sin(a) * ry * far];
    },
    [ORANGE, PINK],
  );
  return canvas;
}
