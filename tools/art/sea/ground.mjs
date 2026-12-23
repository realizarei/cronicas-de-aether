import { loopNoise, TILE } from '../caravan/ground.mjs';
import { Layer } from '../layer.mjs';
import { createRandom, dither, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { INK } from '../world/palette.mjs';
import { BEACH, BED, GOLD, PINK, ROCK, SEA, TEAL, VIOLET, WOOD } from './palette.mjs';

const pick = (ramp, light) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];

/** Fundo do mar em volta do caminho: areia clara no meio e abismo azul nas beiras. */
function bedColor(x, y, deep) {
  const ripple = Math.sin((x * 0.3 + y * 1.9) / 6 + fractalNoise(x / 34, y / 26) * 14) * 0.45;
  const patch = (fractalNoise(x / 46, y / 36) - 0.5) * 2.6;
  if (deep > 0) return rampColor(SEA, 3 + deep * 3.4 + patch * 0.5, x, y);
  return rampColor(BED, 1.3 + ripple + patch + Math.max(0, 1 + deep * 2) * 2.2, x, y);
}

/** Quanto o ponto está para fora do caminho; negativo por dentro. */
const outside = ({ left, right, top, bottom }, x, y) => {
  const wave = (fractalNoise(x / 40, y / 34) - 0.5) * 60;
  return (
    Math.max(left - 18 - x, x - right - 18, top - 40 - y, y - bottom - 60) / 40 + wave / 90 - 0.1
  );
};

export function paintReef({ width, height, bounds, beach }, barriers) {
  const canvas = new Canvas(width, height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const shore = beach + (fractalNoise(x / 38, 4) - 0.5) * 46;
      if (y < shore) {
        const wet = shore - y < 16;
        const tone =
          1.1 +
          (fractalNoise(x / 22, y / 16) - 0.5) * 2.2 +
          (wet ? 1.8 : 0) +
          Math.max(0, 1 - y / 70) * 1.4;
        canvas.set(x, y, shore - y < 2 ? '#ffffff' : rampColor(BEACH, tone, x, y));
        continue;
      }
      const current = barriers.find(
        ({ kind, y: at }) => kind === 'current' && Math.abs(y - at) < 34,
      );
      const deep = outside(bounds, x, y);
      if (current && deep < 0) {
        // Leito da correnteza: seixos lisos e riscos na direção da água.
        const k = Math.abs(y - current.y) / 34;
        const streak = fractalNoise(x / 50, y / 2.4);
        canvas.set(x, y, k > 0.9 ? BED[4] : rampColor(BED, 3 + (streak - 0.5) * 4 - k, x, y));
        if (fractalNoise(x / 5, y / 4) > 0.72) canvas.set(x, y, ROCK[1]);
        continue;
      }
      canvas.set(x, y, bedColor(x, y, deep));
    }
  return canvas;
}

export function paintHarbor({ width, height, bounds, shell }) {
  const canvas = new Canvas(width, height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const ring = Math.hypot((x - shell.x) / 150, (y - shell.y + 10) / 92);
      const mosaic = ring < 1 && ring > 0.2;
      if (mosaic) {
        const angle = Math.atan2((y - shell.y + 10) / 92, (x - shell.x) / 150);
        const ray = Math.floor(((angle / Math.PI) * 9 + 18) % 2);
        const line = Math.abs(ring - 0.62) < 0.015 || Math.abs(ring - 0.94) < 0.018;
        canvas.set(
          x,
          y,
          ring > 0.985
            ? INK
            : line
              ? '#ffe07a'
              : rampColor(
                  ray ? SEA : BED,
                  (ray ? 0.4 : 0.2) + ring * 1.7 + (fractalNoise(x / 9, y / 8) - 0.5),
                  x,
                  y,
                ),
        );
        continue;
      }
      canvas.set(x, y, bedColor(x, y, outside(bounds, x, y)));
    }
  return canvas;
}

/** Água vista de cima, que emenda nos quatro lados. */
export function paintWaterTile() {
  const canvas = new Canvas(TILE, TILE);
  for (let y = 0; y < TILE; y++)
    for (let x = 0; x < TILE; x++) {
      const k = TILE / 6;
      const warp = loopNoise(x / k, y / k, 6);
      const cell = loopNoise((x / TILE) * 14 + warp * 0.001, (y / TILE) * 18, 18 * 7);
      const caustic = Math.abs(loopNoise((x / k) * 2, (y / k) * 2.4, 12) - 0.5);
      const glint = caustic < 0.028;
      canvas.set(
        x,
        y,
        glint ? SEA[0] : rampColor(SEA, 1.7 + (warp - 0.5) * 1.9 + (cell - 0.5) * 0.7, x, y),
      );
    }
  return canvas;
}

/** Barreira de coral de ponta a ponta, feita de montinhos encostados. */
export function paintCoralWall(width, { left, right }) {
  const height = 74;
  const layer = new Layer(width, height);
  const random = createRandom(63);
  const ramps = [PINK, VIOLET, GOLD, TEAL];
  for (const [row, base] of [
    [0, 34],
    [1, 52],
  ])
    for (let x = left - 34; x < right + 40; x += 15 + random() * 9) {
      const ramp = ramps[Math.floor(random() * ramps.length)];
      const r = 13 + random() * 9;
      layer.ellipse(x, base - random() * 8, r, r * 0.95, (px, py, u, v) => {
        const maze = Math.abs(fractalNoise(px / 5 + row * 9, py / 5) - 0.5) < 0.05;
        return Math.hypot(u, v) > 0.93
          ? ramp[4]
          : pick(ramp, 1.1 + u * 0.9 + v * 1.2 + (maze ? 1.2 : 0));
      });
    }
  for (let x = left - 30; x < right + 36; x += 21)
    layer.ellipse(x, 64, 15, 7, (px, py) =>
      rampColor(ROCK, 3 + (fractalNoise(px / 5, py / 4) - 0.5) * 2, px, py),
    );
  const canvas = new Canvas(width, height);
  layer.outline(INK).drawTo(canvas);
  return canvas;
}

/** Laje de pedra que fica acima da cheia. */
export function paintSlab(rx, ry) {
  const [W, H] = [rx * 2 + 12, ry * 2 + 26];
  const canvas = new Canvas(W, H);
  const edge = (x, y) =>
    Math.hypot((x - W / 2) / rx, (y - ry - 3) / ry) +
    (fractalNoise((x + rx * 7) / 12, y / 10) - 0.5) * 0.14;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const e = edge(x, y);
      if (e < 1) {
        const moss = fractalNoise(x / 11 + rx, y / 9);
        canvas.set(
          x,
          y,
          e > 0.955
            ? INK
            : moss > 0.6
              ? pick(['#cfe88a', '#8fbf62', '#5b8f5a'], (moss - 0.6) * 12)
              : rampColor(ROCK, 0.6 + e * 1.1 + (moss - 0.5) * 2, x, y),
        );
        continue;
      }
      let drop = 1;
      while (drop < 18 && edge(x, y - drop) >= 1) drop++;
      if (drop < 18)
        canvas.set(
          x,
          y,
          drop > 15
            ? '#ffffff'
            : rampColor(ROCK, 2.6 + drop / 8 + (fractalNoise(x / 5, y / 8) - 0.5) * 2, x, y),
        );
    }
  return canvas;
}

/** Convés de navio visto de cima, com amurada e o costado descendo na frente. */
export function paintDeck({ left, right, top, bottom }, paint) {
  const [w, h] = [right - left, bottom - top];
  const SIDE = 34;
  const canvas = new Canvas(w + 24, h + SIDE + 12);
  const bow = (y) => 12 - Math.round(Math.sin((y / h) * Math.PI) * 10);
  for (let y = 0; y < h; y++) {
    const inset = bow(y);
    for (let x = inset; x < w + 24 - inset; x++) {
      const rim = x - inset < 6 || w + 24 - inset - x <= 6 || y < 6 || h - y <= 6;
      const seam = y % 11 === 0 || (x + Math.floor(y / 11) * 37) % 62 === 0;
      const grain = (fractalNoise(x / 22 + Math.floor(y / 11) * 5, y / 2.4) - 0.5) * 2;
      canvas.set(
        x,
        y,
        x === inset || x === w + 23 - inset || y === 0
          ? INK
          : rim
            ? pick(paint, 1 + (y < 6 ? -0.4 : x / w))
            : seam
              ? WOOD[3]
              : rampColor(WOOD, 0.9 + grain, x, y),
      );
    }
  }
  for (let y = h; y < h + SIDE; y++) {
    const k = (y - h) / SIDE;
    const inset = 12 + Math.round(k * k * 22);
    for (let x = inset; x < w + 24 - inset; x++) {
      const plank = Math.floor((y - h) / 7);
      canvas.set(
        x,
        y,
        y === h || x === inset || x === w + 23 - inset || y > h + SIDE - 2
          ? INK
          : k < 0.3
            ? pick(paint, 1.6 + k * 3)
            : k > 0.8 && dither(x, y) > 0.5
              ? '#c9fff2'
              : rampColor(WOOD, 2.2 + (plank % 2) * 0.6 + k, x, y),
      );
      if (k > 0.34 && k < 0.66 && (x - 30) % 46 < 9)
        canvas.set(x, y, (x - 30) % 46 < 1 || (x - 30) % 46 > 7 ? INK : '#ffe07a');
    }
  }
  return canvas;
}

/** Fundo da vila: areia clara com um caminho de conchinhas ligando `path`. */
export function paintVillage({ width, height, bounds }, path) {
  const canvas = new Canvas(width, height);
  const toPath = (x, y) => {
    let best = Number.POSITIVE_INFINITY;
    for (let i = 1; i < path.length; i++) {
      const [a, b] = [path[i - 1], path[i]];
      const [dx, dy] = [b.x - a.x, b.y - a.y];
      const t = ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy);
      const k = Math.max(0, Math.min(1, t));
      best = Math.min(best, Math.hypot(x - a.x - dx * k, y - a.y - dy * k));
    }
    return best;
  };
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const deep = outside(bounds, x, y);
      canvas.set(x, y, bedColor(x, y, deep));
      if (deep > 0) continue;
      const trail = toPath(x, y) + (fractalNoise(x / 20, y / 17) - 0.5) * 22;
      if (trail < 25) {
        const pebble = fractalNoise(x / 3.4, y / 2.8);
        canvas.set(
          x,
          y,
          pebble > 0.66
            ? pick(PINK, (pebble - 0.6) * 5)
            : rampColor(BEACH, 0.5 + trail / 18 + (pebble - 0.5) * 1.8, x, y),
        );
      }
    }
  return canvas;
}
