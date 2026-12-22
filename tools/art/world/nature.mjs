import { Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { BLOSSOM, DEEP_LEAF, DEEP_PINE, INK, LEAF, PINE, TEAL_LEAF, WOOD } from './palette.mjs';

const finish = (layer) => {
  const canvas = new Canvas(layer.width, layer.height);
  layer.outline(INK).drawTo(canvas);
  return canvas;
};

/** Copa feita de bolas de folhas, iluminada de cima e da esquerda. */
function crown(layer, puffs, ramp, seed) {
  for (const [cx, cy, r] of puffs) {
    layer.ellipse(cx, cy, r, r * 0.88, (x, y, u, v) => {
      const leaf = (fractalNoise(x / 2.4 + seed, y / 2) - 0.5) * 1.5;
      const light = -(u * 0.55 + v * 0.8) + leaf;
      const shade = light > 0.75 ? 0 : light > 0.3 ? 1 : light > -0.2 ? 2 : light > -0.65 ? 3 : 4;
      return ramp[shade];
    });
  }
}

function trunk(layer, x, top, bottom, half) {
  for (let y = top; y < bottom; y++) {
    const flare = y > bottom - 4 ? (bottom - y < 2 ? 3 : 1) : 0;
    for (let dx = -half - flare; dx < half + flare; dx++)
      layer.set(x + dx, y, WOOD[dx < -half / 2 ? 1 : dx < half / 2 ? 2 : 3]);
  }
}

const leafy = (ramp, seed) => () => {
  const layer = new Layer(50, 62);
  trunk(layer, 25, 40, 60, 4);
  crown(
    layer,
    [
      [25, 33, 17],
      [12, 32, 11],
      [38, 32, 11],
      [17, 20, 13],
      [33, 20, 13],
      [25, 13, 11.5],
    ],
    ramp,
    seed,
  );
  return finish(layer);
};

const pine = (ramp) => () => {
  const layer = new Layer(40, 68);
  trunk(layer, 20, 54, 66, 3);
  for (let tier = 3; tier >= 0; tier--) {
    const top = 2 + tier * 12;
    const tall = 20 + tier * 2;
    for (let y = 0; y < tall; y++) {
      const k = y / tall;
      const half = 1 + k * (8 + tier * 3.1) + (y % 4 === 3 ? 1 : 0);
      for (let x = Math.floor(20 - half); x < 20 + half; x++) {
        if (k > 0.86 && (x + tier) % 5 > 2) continue;
        const u = (x + 0.5 - 20) / half;
        const light =
          -(u * 0.75 + (k - 0.4) * 1.1) + (fractalNoise(x / 2, (y + top) / 3) - 0.5) * 1.1;
        const shade = light > 0.8 ? 0 : light > 0.32 ? 1 : light > -0.2 ? 2 : light > -0.7 ? 3 : 4;
        layer.set(x, y + top, ramp[shade]);
      }
    }
  }
  return finish(layer);
};

export const FOREST_TREES = {
  'dark-oak': leafy(DEEP_LEAF, 5),
  'teal-oak': leafy(TEAL_LEAF, 11),
  'dark-pine': pine(DEEP_PINE),
};

export const NATURE_ART = {
  'tree-round': leafy(LEAF, 3),
  'tree-blossom': leafy(BLOSSOM, 17),
  'tree-pine': pine(PINE),
  bush: () => {
    const layer = new Layer(30, 22);
    crown(
      layer,
      [
        [8, 14, 7],
        [22, 14, 7],
        [15, 11, 9],
      ],
      LEAF,
      29,
    );
    for (const [x, y] of [
      [8, 10],
      [15, 6],
      [21, 11],
      [13, 14],
      [25, 15],
      [5, 15],
    ])
      layer
        .set(x, y, '#ffffff')
        .set(x + 1, y, '#ffcfe2')
        .set(x, y + 1, '#f9a3c6');
    return finish(layer);
  },
};
