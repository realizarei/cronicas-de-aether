import { createRandom, fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';

const GRASS = ['#a4c46c', '#7ba45a', '#58854f', '#406b4a', '#2f5446', '#23423f', '#1a3237'];
const DIRT = ['#c8a488', '#9c7c6e', '#7a5f5e', '#5c4852', '#443747', '#302838'];
const WATER = ['#d8fff4', '#7fd8d0', '#3f9aa8', '#2a6c88', '#1f4a68', '#18344e'];
const LEAVES = ['#c86a48', '#a0484a', '#d8a050', '#7a5a8a'];
const pick = (ramp, light) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];

const pathDistance = (paths, x, y) => {
  let best = Number.POSITIVE_INFINITY;
  for (const { width, points } of paths)
    for (let i = 1; i < points.length; i++) {
      const [[ax, ay], [bx, by]] = [points[i - 1], points[i]];
      const k = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2);
      const t = Math.max(0, Math.min(1, k));
      best = Math.min(best, Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t) - width / 2);
    }
  return best;
};

/** Chão de mata fechada: musgo em manchas, trilha de terra, folhas caídas e escuro longe das clareiras. */
export function paintFloor({ plan, paths, areas, things, shadows, over }) {
  const { width: W, height: H, pond } = plan;
  const colors = new Array(W * H);
  const isGrass = new Uint8Array(W * H);
  const random = createRandom(43);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const index = y * W + x;
      const wall = Math.min(...areas.map((a) => Math.hypot((x - a.x) / a.rx, (y - a.y) / a.ry)));
      const far = Math.max(0, wall - 0.82) * 5;
      if (pond) {
        const r =
          (Math.hypot((x - pond.x) / pond.rx, (y - pond.y) / pond.ry) - 1) * pond.ry +
          (fractalNoise(x / 13, y / 11) - 0.5) * 12;
        if (r < 7) {
          const wave = fractalNoise(x / 14, y / 5);
          colors[index] =
            r > 1
              ? pick(DIRT, 3 + (7 - r) / 5)
              : r > -1.4
                ? WATER[1]
                : Math.abs(wave - 0.54) < 0.014
                  ? WATER[1]
                  : pick(WATER, 3 - r / 16 + (wave - 0.5) * 2);
          continue;
        }
      }
      const worn = pathDistance(paths, x, y) + (fractalNoise(x / 9, y / 8) - 0.5) * 17;
      if (worn < 0) {
        const pebble = fractalNoise(x / 2.8, y / 2.3);
        const root = Math.abs(fractalNoise(x / 34 + 3, y / 13) - 0.5) < 0.014;
        colors[index] =
          worn > -2
            ? DIRT[5]
            : root
              ? DIRT[4]
              : pebble > 0.78
                ? DIRT[1]
                : pick(
                    DIRT,
                    2.4 +
                      (fractalNoise(x / 20, y / 14) - 0.5) * 2.4 +
                      far * 0.6 +
                      (worn > -6 ? 0.7 : 0),
                  );
        continue;
      }
      isGrass[index] = 1;
      const blade = (fractalNoise(x / 1.6, y / 3.6) - 0.5) * 0.16;
      const v = fractalNoise(x / 62, y / 46) * 0.7 + fractalNoise(x / 17, y / 13) * 0.3 + blade;
      colors[index] = pick(
        GRASS,
        (v > 0.62 ? 1.6 : v > 0.48 ? 2.4 : v > 0.36 ? 3.3 : 4.2) + far + (worn < 5 ? 0.8 : 0),
      );
    }
  const put = (x, y, color) => {
    if (x >= 0 && y >= 0 && x < W && y < H && isGrass[y * W + x]) colors[y * W + x] = color;
  };
  for (let i = 0; i < W * H * 0.0065; i++) {
    const [x, y] = [Math.floor(random() * W), 4 + Math.floor(random() * (H - 6))];
    const tone = GRASS.indexOf(colors[y * W + x]);
    if (tone < 0) continue;
    const [light, dark] = [GRASS[Math.max(0, tone - 1)], GRASS[Math.min(6, tone + 1)]];
    for (const [dx, tall] of [
      [-3, 2],
      [-1, 4],
      [1, 3],
      [3, 2],
    ])
      for (let k = 0; k < tall; k++) put(x + dx, y - k, k ? light : dark);
  }
  // Folhas caídas, em montes.
  for (let i = 0; i < W * H * 0.006; i++) {
    const [x, y] = [Math.floor(random() * W), Math.floor(random() * H)];
    if (fractalNoise(x / 28 + 70, y / 22) < 0.56) continue;
    const color = LEAVES[Math.floor(random() * LEAVES.length)];
    const index = y * W + x;
    if (!isGrass[index] && !DIRT.includes(colors[index])) continue;
    colors[index] = color;
    if (x + 1 < W) colors[index + 1] = color;
  }
  const shade = new Uint8Array(W * H);
  for (const { kind, x, y } of things) {
    const cover = shadows[kind];
    if (!cover) continue;
    const { rx, ry } = cover;
    for (let py = Math.floor(y - ry); py <= y + ry; py++)
      for (let px = Math.floor(x - rx); px <= x + rx; px++) {
        if (px < 0 || py < 0 || px >= W || py >= H) continue;
        if (
          Math.hypot((px - x) / rx, (py - y) / ry) + (fractalNoise(px / 5, py / 4) - 0.5) * 0.3 <
          1
        )
          shade[py * W + px] = 1;
      }
  }
  const canvas = new Canvas(W, H);
  const cache = new Map();
  const dark = (hex) => {
    if (!cache.has(hex)) {
      const value = Number.parseInt(hex.slice(1), 16);
      const mix = (shift, cool) => Math.round(((value >> shift) & 255) * 0.58 + cool);
      cache.set(
        hex,
        `#${[mix(16, 2), mix(8, 6), mix(0, 20)].map((c) => c.toString(16).padStart(2, '0')).join('')}`,
      );
    }
    return cache.get(hex);
  };
  for (let i = 0; i < colors.length; i++) {
    const [x, y] = [i % W, Math.floor(i / W)];
    const base = over?.(x, y) ?? colors[i];
    canvas.set(x, y, shade[i] ? dark(base) : base);
  }
  return canvas;
}
