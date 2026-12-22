import { dither, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { INK } from '../world/palette.mjs';
import { GOLD, ROCK, SAND, TILE, TURQUOISE, WALL } from './palette.mjs';

const CLIFF = 13;

/** Mar de dunas: ondas longas com a crista acesa e ondinhas de vento por cima. */
function dune(x, y) {
  const bend =
    Math.sin(x / 96 + fractalNoise(x / 170, y / 150) * 5) * 26 + fractalNoise(x / 70, y / 60) * 34;
  const wave = ((y + bend) / 58) % 1;
  // Sobe devagar no sol e cai de repente na sombra.
  const slope = wave < 0.74 ? 1.2 + (1 - wave / 0.74) * 2 : 3.2 + (wave - 0.74) * 5;
  const crest = wave > 0.69 && wave < 0.74 ? -1.4 : 0;
  const ripple = Math.sin((x * 0.35 + y * 1.5 + bend) / 2.6) * 0.42;
  return slope + crest + ripple + (fractalNoise(x / 9, y / 5) - 0.5) * 0.9;
}

export function paintSand(canvas) {
  for (let y = 0; y < canvas.height; y++)
    for (let x = 0; x < canvas.width; x++) canvas.set(x, y, rampColor(SAND, dune(x, y), x, y));
}

const wobble = (x, y, seed) => (fractalNoise(x / 15 + seed, y / 11 + seed) - 0.5) * 0.17;

/** Lajes de rocha firme, com beirada escura e areia acumulada em cima. */
export function paintRocks(canvas, rocks) {
  const inside = (x, y) =>
    rocks.some(
      ({ x: cx, y: cy, rx, ry }) => Math.hypot((x - cx) / rx, (y - cy) / ry) + wobble(x, y, 3) < 1,
    );
  const { width, height } = canvas;
  const solid = new Uint8Array(width * height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) solid[y * width + x] = inside(x, y) ? 1 : 0;
  const at = (x, y) => x >= 0 && y >= 0 && x < width && y < height && solid[y * width + x];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (at(x, y)) {
        const crack =
          Math.abs(fractalNoise(x / 34 + 9, y / 25) - 0.5) < 0.011 &&
          fractalNoise(x / 40, y / 40 + 7) > 0.44;
        const drift = fractalNoise(x / 38 + 4, y / 20) - 0.5;
        const rim = !at(x, y - 2) || !at(x - 2, y) || !at(x + 2, y) ? -1.3 : 0;
        if (crack) canvas.set(x, y, ROCK[3]);
        else if (drift > 0.1 && rim === 0)
          canvas.set(
            x,
            y,
            rampColor(SAND, 1.1 - drift * 3 + Math.sin((x + y * 2) / 2.7) * 0.4, x, y),
          );
        else
          canvas.set(
            x,
            y,
            rampColor(ROCK, 1 + rim + (fractalNoise(x / 12, y / 8) - 0.5) * 1.9, x, y),
          );
        continue;
      }
      let depth = 0;
      for (let k = 1; k <= CLIFF && !depth; k++) if (at(x, y - k)) depth = k;
      if (depth) {
        const strata = Math.sin(depth * 1.3 + fractalNoise(x / 9, depth / 3) * 4) * 0.5;
        canvas.set(
          x,
          y,
          depth === CLIFF ? INK : rampColor(ROCK, 2.6 + depth * 0.17 + strata, x, y),
        );
      } else if (at(x + 1, y) || at(x - 1, y) || at(x, y + 1)) canvas.set(x, y, INK);
      else {
        // Areia girando ao redor da rocha e sombra jogada para a direita.
        let shade = 0;
        for (let k = 3; k < 26 && !shade; k += 3) if (at(x - k, y - CLIFF - (k >> 1))) shade = 1;
        if (shade) canvas.set(x, y, rampColor(SAND, dune(x, y) + 1.7, x, y));
      }
    }
}

const onPath = (x, y, points, half) =>
  points.some(([ax, ay], i) => {
    const next = points[i + 1];
    if (!next) return false;
    const [dx, dy] = [next[0] - ax, next[1] - ay];
    const k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    return (
      Math.hypot(x - ax - dx * k, y - ay - dy * k) < half + (fractalNoise(x / 9, y / 9) - 0.5) * 9
    );
  });

/** Chão da cidade: areia batida, ruas de ladrilho e uma praça em mosaico de sol. */
export function paintCity(canvas, { plaza, streets, court }) {
  for (let y = 0; y < canvas.height; y++)
    for (let x = 0; x < canvas.width; x++) {
      const sand =
        1.4 + (fractalNoise(x / 40, y / 26) - 0.5) * 2.4 + (fractalNoise(x / 5, y / 4) - 0.5) * 0.9;
      canvas.set(x, y, rampColor(SAND, sand, x, y));
      if (streets.some(({ points, half }) => onPath(x, y, points, half))) {
        const row = Math.floor(y / 9);
        const column = Math.floor((x + (row % 2) * 8) / 16);
        const seam = y % 9 === 0 || (x + (row % 2) * 8) % 16 === 0;
        const tone = ((row * 7 + column * 13) % 5) * 0.25 + (fractalNoise(x / 7, y / 6) - 0.5);
        canvas.set(x, y, seam ? TILE[3] : rampColor(TILE, 0.7 + tone, x, y));
      }
      if (x > court.left && x < court.right && y > court.top && y < court.bottom) {
        const [u, v] = [(x - court.left) % 18, (y - court.top) % 14];
        const edge = Math.min(x - court.left, court.right - x, y - court.top, court.bottom - y);
        const star = Math.abs(u - 9) / 9 + Math.abs(v - 7) / 7;
        if (edge < 3) canvas.set(x, y, GOLD[edge < 1 ? 3 : 2]);
        else if (edge < 6) canvas.set(x, y, TURQUOISE[3]);
        else
          canvas.set(
            x,
            y,
            star < 0.34
              ? TURQUOISE[2]
              : star < 0.46
                ? GOLD[2]
                : rampColor(TILE, 0.3 + (fractalNoise(x / 9, y / 7) - 0.4) * 1.6, x, y),
          );
      }
      const [px, py] = [(x - plaza.x) / plaza.rx, (y - plaza.y) / plaza.ry];
      const r = Math.hypot(px, py);
      if (r > 1) {
        if (r < 1.03) canvas.set(x, y, INK);
        continue;
      }
      const angle = Math.atan2(py, px);
      const ray = Math.abs((((angle / Math.PI) * 8 + 16.5) % 1) - 0.5) * 2;
      const grout = Math.abs(Math.sin(r * 34)) < 0.13;
      let color = rampColor(TILE, 0.5 + (fractalNoise(x / 6, y / 5) - 0.5) * 1.4, x, y);
      if (r > 0.93) color = GOLD[r > 0.96 ? 3 : 1];
      else if (r > 0.86) color = TURQUOISE[grout ? 4 : 2 + (Math.floor(angle * 24) % 2 ? 1 : 0)];
      else if (r < 0.8 && r > 0.3 && ray > r * 0.95)
        color = dither(x, y) > ray - r * 0.9 ? GOLD[2] : GOLD[1];
      else if (r <= 0.3) color = r > 0.26 ? TURQUOISE[3] : GOLD[1];
      if (grout && r < 0.86) color = TILE[3];
      canvas.set(x, y, color);
    }
}

/** Muralha em volta da cidade, com ameias, e tapetes estendidos no chão. */
export function furnishCity(canvas, { rugs, gate }) {
  const { width, height } = canvas;
  const brick = (x, y, base) =>
    rampColor(
      WALL,
      base +
        (y % 10 === 0 || (x + (Math.floor(y / 10) % 2) * 9) % 18 === 0 ? 1 : 0) +
        (fractalNoise(x / 9, y / 7) - 0.5) * 1.4,
      x,
      y,
    );
  for (const [left, top, wide, tall, ramp] of rugs)
    for (let y = 0; y < tall; y++)
      for (let x = 0; x < wide; x++) {
        const edge = Math.min(x, wide - 1 - x, y, tall - 1 - y);
        const gem = Math.abs(((x + 9) % 18) - 9) / 9 + Math.abs(((y + 7) % 14) - 7) / 7;
        const tone =
          edge < 1
            ? INK
            : edge < 4
              ? GOLD[1]
              : edge < 6
                ? ramp[3]
                : gem < 0.42
                  ? GOLD[2]
                  : gem < 0.62
                    ? ramp[1]
                    : ramp[2];
        canvas.set(left + x, top + y, tone);
      }
  const block = (left, top, right, bottom, base) => {
    for (let y = top; y < bottom; y++)
      for (let x = left; x < right; x++)
        canvas.set(x, y, y === bottom - 1 ? INK : brick(x, y, base));
  };
  // Fundo: muralha alta atrás do palácio, com o deserto por cima.
  block(0, 96, width, 168, 1.6);
  for (let x = 0; x < width; x++)
    if (Math.floor(x / 9) % 2) for (let y = 84; y < 96; y++) canvas.set(x, y, WALL[y < 86 ? 0 : 1]);
  for (const side of [0, 1]) {
    const left = side ? width - 40 : 0;
    block(left, 96, left + 40, height, side ? 2.6 : 1);
    for (let y = 96; y < height; y++) canvas.set(side ? left : left + 39, y, INK);
  }
  block(0, height - 26, gate - 60, height, 1.8);
  block(gate + 60, height - 26, width, height, 1.8);
}

/** Escurece o chão ao lado das construções: sombra comprida de fim de tarde. */
export function castShadows(canvas, things, sizes) {
  const done = new Uint8Array(canvas.width * canvas.height);
  for (const { kind, x, y } of things) {
    const size = sizes[kind];
    if (!size) continue;
    const [half, long] = size;
    for (let k = 0; k < long; k++)
      for (let i = -half; i <= half; i++) {
        const [X, Y] = [Math.round(x + i + k), Math.round(y - 5 + k * 0.36)];
        const index = Y * canvas.width + X;
        if (X < 0 || Y < 0 || X >= canvas.width || Y >= canvas.height || done[index]) continue;
        done[index] = 1;
        const o = index * 4;
        canvas.data[o] = canvas.data[o] * 0.66 + 14;
        canvas.data[o + 1] = canvas.data[o + 1] * 0.56 + 10;
        canvas.data[o + 2] = canvas.data[o + 2] * 0.76 + 40;
      }
  }
}

export const blank = ({ width, height }) => new Canvas(width, height);
