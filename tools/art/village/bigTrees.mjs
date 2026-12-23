import { bezier, Layer } from '../layer.mjs';
import { createRandom, fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { INK } from '../world/palette.mjs';

const LEAF = ['#eef79a', '#bfe06a', '#83c057', '#4f9a52', '#33764e', '#235646', '#1a3f3c'];
const PINK = ['#ffffff', '#ffdcea', '#ffb3d2', '#ee82b0', '#c05c92', '#87416f', '#5a3056'];
const PINE = ['#c6e89a', '#86c47c', '#4f9c6c', '#357a62', '#285d56', '#1f4649', '#18343a'];
const BARK = ['#d8a26c', '#a56f49', '#7b4d3a', '#573531', '#3b2529'];
const pick = (ramp, light) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];
const finish = (layer) => {
  const canvas = new Canvas(layer.width, layer.height);
  layer.outline(INK).drawTo(canvas);
  return canvas;
};

function trunk(layer, x, top, bottom, half) {
  const bark = (t, u, px, py) =>
    pick(BARK, 1.6 + u * 1.3 + (fractalNoise(px / 2.2, py / 9) - 0.5) * 2.4 + (t < 0.2 ? 1 : 0));
  for (const [dx, reach] of [
    [-1, 10],
    [1, 10],
    [-0.4, 6],
    [0.5, 7],
  ])
    layer.stroke(
      bezier(
        [x, bottom - 14],
        [x + dx * 3, bottom - 7],
        [x + dx * reach * 0.7, bottom - 3],
        [x + dx * reach, bottom],
      ),
      (t) => half * 0.8 * (1 - t * 0.6),
      bark,
    );
  layer.stroke(
    bezier([x + 1, top], [x - 2, top + 12], [x + 2, bottom - 18], [x, bottom - 3]),
    (t) => half * (0.8 + t * 0.35),
    bark,
  );
}

/** Tufos de folhas, de trás para a frente. Cada um tem luz própria e um recorte de folhinhas. */
function crown(layer, puffs, ramp, seed) {
  const random = createRandom(seed);
  for (const [cx, cy, r] of puffs) {
    layer.ellipse(cx, cy, r, r * 0.86, (x, y, u, v) => {
      const rim = Math.hypot(u, v);
      const leaf = fractalNoise(x / 2.7 + seed, y / 2.3);
      if (rim > 0.86 && leaf < 0.46) return null;
      const light = 2.6 + u * 1.2 + v * 2 + (leaf - 0.5) * 2.6 + (rim > 0.9 ? 0.9 : 0);
      return pick(ramp, light);
    });
    // Folhas soltas pegando sol na borda de cima.
    for (let i = 0; i < r * 0.9; i++) {
      const a = Math.PI * (1.02 + random() * 0.72);
      const k = 0.45 + random() * 0.5;
      const [px, py] = [
        Math.round(cx + Math.cos(a) * r * k),
        Math.round(cy + Math.sin(a) * r * 0.86 * k),
      ];
      layer
        .set(px, py, ramp[0])
        .set(px + 1, py, ramp[1])
        .set(px, py + 1, ramp[1]);
    }
  }
}

const leafy = (ramp, seed) => () => {
  const layer = new Layer(96, 112);
  trunk(layer, 48, 58, 108, 7);
  const random = createRandom(seed * 13);
  const wobble = () => (random() - 0.5) * 5;
  crown(
    layer,
    [
      [22, 62, 17],
      [74, 62, 17],
      [48, 68, 20],
      [14, 48, 12],
      [82, 48, 12],
      [30, 46, 19],
      [66, 46, 19],
      [48, 50, 18],
      [28, 28, 16],
      [67, 28, 16],
      [48, 30, 18],
      [40, 15, 13],
      [57, 16, 12],
    ].map(([x, y, r]) => [x + wobble(), y + wobble() * 0.6, r]),
    ramp,
    seed,
  );
  return finish(layer);
};

const pine = (ramp, seed) => () => {
  const layer = new Layer(76, 124);
  trunk(layer, 38, 92, 120, 5);
  for (let tier = 5; tier >= 0; tier--) {
    const top = 2 + tier * 16;
    const tall = 31 + tier * 1.4;
    const wide = 9 + tier * 5;
    for (let y = 0; y < tall; y++) {
      const k = y / tall;
      for (let dx = -wide - 3; dx <= wide + 3; dx++) {
        const teeth = Math.abs(((dx + 60 + tier * 3) % 7) - 3) * 1.5;
        const reach = 1 + k ** 0.85 * wide;
        if (Math.abs(dx) > reach || y > tall - teeth - (Math.abs(dx) / wide) * 3) continue;
        const u = dx / (reach + 0.5);
        const needle = fractalNoise((38 + dx) / 1.8 + seed, (top + y) / 4);
        const light =
          2.2 + u * 1.5 + k * 1.7 + (needle - 0.5) * 2.4 - (y > tall - teeth - 4 ? 1.1 : 0);
        layer.set(38 + dx, top + y, pick(ramp, light));
      }
    }
  }
  return finish(layer);
};

const bush = (berries, seed) => () => {
  const layer = new Layer(52, 38);
  crown(
    layer,
    [
      [13, 25, 11],
      [39, 25, 11],
      [26, 27, 11],
      [19, 17, 11],
      [34, 17, 11],
    ],
    LEAF,
    seed,
  );
  const random = createRandom(seed);
  for (let i = 0; i < 13; i++) {
    const [x, y] = [Math.round(7 + random() * 38), Math.round(9 + random() * 20)];
    if (!layer.has(x, y) || !layer.has(x + 2, y + 1)) continue;
    layer
      .set(x, y, berries[0])
      .set(x + 1, y, berries[1])
      .set(x, y + 1, berries[1])
      .set(x + 1, y + 1, berries[2]);
  }
  return finish(layer);
};

export const BIG_NATURE = {
  'tree-round': leafy(LEAF, 3),
  'tree-tall': leafy(
    ['#f6f7a0', '#d2de66', '#a0bb50', '#6f9549', '#4b7247', '#345541', '#243f3a'],
    8,
  ),
  'tree-blossom': leafy(PINK, 17),
  'tree-pine': pine(PINE, 5),
  bush: bush(['#ffffff', '#ffcfe2', '#f07aa8'], 29),
  'bush-berry': bush(['#ffb3a0', '#e8485c', '#9c2c4c'], 41),
};
