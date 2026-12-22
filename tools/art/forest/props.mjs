import { Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { AETHER, FOREST_GRASS, INK, STONE, WOOD } from '../world/palette.mjs';

const make = (width, height, draw) => () => {
  const layer = new Layer(width, height);
  draw(layer);
  const canvas = new Canvas(width, height);
  layer.outline(INK).drawTo(canvas);
  return canvas;
};

const CAP = ['#c8fff2', '#6ef3e0', '#38b6cf', '#2b7fb0', '#2c4f8a'];
const STEM = ['#fff6e2', '#e5d6d8', '#b7a5bd'];
const GOO = ['#f0ffc4', '#b4ee7a', '#79d36a', '#46a45c', '#2c7455'];

function mushroom(layer, x, bottom, tall, cap) {
  for (let y = bottom - tall; y < bottom; y++)
    for (let dx = -cap * 0.28; dx < cap * 0.28; dx++)
      layer.set(Math.round(x + dx), y, STEM[dx < -cap * 0.08 ? 0 : dx < cap * 0.12 ? 1 : 2]);
  layer.ellipse(x, bottom - tall, cap, cap * 0.78, (px, py, u, v) => {
    if (v > 0.32) return null;
    if (v > 0.16) return STEM[2];
    const spot = fractalNoise(px / 2.6 + x, py / 2.2) > 0.63;
    const light = -(u * 0.6 + v * 0.7);
    return spot ? '#ffffff' : CAP[light > 0.75 ? 0 : light > 0.35 ? 1 : light > -0.1 ? 2 : 3];
  });
}

/** A parede no fim da floresta. Com os olhos abertos, mostra que é o Rei. */
function gooWall(eye, star = true) {
  return make(176, 74, (layer) => {
    const lumps = [
      [22, 50, 21, 22],
      [152, 50, 22, 22],
      [52, 40, 27, 32],
      [122, 40, 28, 32],
      [88, 34, 31, 32],
    ];
    for (const [cx, cy, rx, ry] of lumps)
      layer.ellipse(cx, cy, rx, ry, (x, y, u, v) => {
        if (y > 71 - Math.abs(u) * 3) return null;
        const light = -(u * 0.5 + v * 0.8) + (fractalNoise(x / 9, y / 7) - 0.5) * 0.7;
        const bubble = fractalNoise(x / 4 + 30, y / 4) > 0.74;
        return GOO[bubble ? 0 : light > 0.62 ? 1 : light > 0.05 ? 2 : light > -0.5 ? 3 : 4];
      });
    for (const [x, y] of [
      [44, 22],
      [78, 14],
      [112, 22],
      [16, 38],
      [144, 38],
    ])
      layer.ellipse(x, y, 5, 2.6, '#f7ffe0');
    if (star)
      layer.polygon(
        [
          [88, 26],
          [95, 38],
          [90, 52],
          [82, 46],
          [81, 34],
        ],
        (x, y) => (x < 87 ? AETHER[0] : y < 42 ? AETHER[1] : AETHER[2]),
      );
    for (const x of eye ? [54, 122] : []) {
      layer.ellipse(x, 40, 11, eye, INK);
      if (eye > 5)
        layer.ellipse(x - 3, 37, 3.4, 3.4, '#ffffff').ellipse(x + 4, 44, 1.6, 1.6, GOO[1]);
    }
  });
}

export const FOREST_PROP_ART = {
  mushroom: make(26, 32, (layer) => mushroom(layer, 13, 30, 15, 11)),
  'mushroom-small': make(22, 18, (layer) => {
    mushroom(layer, 7, 16, 7, 5);
    mushroom(layer, 15, 16, 5, 4);
  }),
  rock: make(30, 24, (layer) => {
    layer.ellipse(15, 14, 13, 10, (x, y, u, v) => {
      if (y > 21) return null;
      const light = -(u * 0.6 + v * 0.8) + (fractalNoise(x / 4, y / 3) - 0.5) * 0.7;
      if (v < -0.35 && fractalNoise(x / 4 + 9, y / 3) > 0.42)
        return FOREST_GRASS[light > 0.6 ? 1 : 2];
      return STONE[light > 0.65 ? 1 : light > 0.1 ? 2 : light > -0.45 ? 3 : 4];
    });
  }),
  stump: make(26, 22, (layer) => {
    layer.ellipse(13, 13, 9, 7.5, (_x, _y, u) => WOOD[u < -0.4 ? 1 : u < 0.35 ? 2 : 3]);
    for (const [x, y] of [
      [4, 18],
      [13, 20],
      [21, 18],
    ])
      layer.ellipse(x, y, 2.6, 1.8, WOOD[2]);
    layer.ellipse(13, 7, 9, 4.6, (_x, _y, u, v) => {
      const r = Math.hypot(u, v);
      return r > 0.86 ? WOOD[2] : Math.floor(r * 7) % 2 ? '#e8bf82' : '#f7dba4';
    });
  }),
  log: make(44, 22, (layer) => {
    for (let x = 5; x < 38; x++)
      for (let y = 5; y < 19; y++) {
        const v = (y - 12) / 7;
        const moss = v < -0.3 && fractalNoise(x / 5, y / 3) > 0.48;
        layer.set(
          x,
          y,
          moss ? FOREST_GRASS[1] : WOOD[v < -0.4 ? 0 : v < 0.2 ? (x % 7 ? 1 : 2) : 3],
        );
      }
    layer.ellipse(37, 12, 4.4, 7, (_x, _y, u, v) =>
      Math.floor(Math.hypot(u, v) * 5) % 2 ? '#e8bf82' : '#f7dba4',
    );
  }),
  fern: make(28, 22, (layer) => {
    for (const [tip, high] of [
      [-12, 9],
      [-8, 16],
      [0, 18],
      [8, 16],
      [12, 9],
    ])
      layer.stroke(
        (t) => [14 + tip * t, 20 - high * Math.sin(t * 1.9)],
        (t) => 2.5 * (1 - t) + 0.6,
        (t, side) => FOREST_GRASS[side < 0 ? (t > 0.5 ? 0 : 1) : 3],
      );
  }),
  signpost: make(34, 34, (layer) => {
    for (let y = 8; y < 32; y++) for (let x = 15; x < 19; x++) layer.set(x, y, WOOD[x - 15]);
    layer.polygon(
      [
        [3, 11],
        [8, 6],
        [30, 6],
        [30, 17],
        [8, 17],
      ],
      (x, y) => WOOD[y === 6 || x + y < 15 ? 0 : y > 15 ? 2 : 1],
    );
    for (const [x, y] of [
      [11, 10],
      [13, 10],
      [15, 10],
      [18, 10],
      [20, 10],
      [12, 13],
      [15, 13],
      [17, 13],
      [23, 13],
    ])
      layer.set(x, y, WOOD[4]).set(x + 1, y, WOOD[4]);
  }),
  // Barreira de gosma do rei: bolhas e um brilho de estrela preso lá dentro.
  'goo-wall': gooWall(0),
  'goo-gate': gooWall(0, false),
  'goo-wall-half': gooWall(3),
  'goo-wall-awake': gooWall(9),
};
