import { Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { AETHER, DIRT, FIRE, GOLD, INK, STONE, WATER, WOOD } from '../world/palette.mjs';

const make = (width, height, draw) => () => {
  const layer = new Layer(width, height);
  draw(layer);
  const canvas = new Canvas(width, height);
  layer.outline(INK).drawTo(canvas);
  return canvas;
};
const rect = (layer, x0, y0, w, h, color) => {
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      layer.set(x0 + x, y0 + y, typeof color === 'function' ? color(x, y) : color);
};

function basin(layer, cx, top, rx, ry, tall) {
  for (let i = tall; i > 0; i--)
    layer.ellipse(cx, top + i, rx, ry, (x, _y, u) =>
      i === tall || (x + 200) % 12 === 0 ? STONE[4] : STONE[u < -0.5 ? 1 : u < 0.4 ? 2 : 3],
    );
  layer.ellipse(cx, top, rx, ry, (_x, _y, _u, v) => STONE[v < 0 ? 1 : 0]);
  layer.ellipse(cx, top, rx - 4, ry - 2.6, (x, y, u, v) => {
    if (v < -0.6) return WATER[4];
    if (Math.abs(Math.hypot(u, v) - 0.55) < 0.05) return WATER[0];
    return WATER[fractalNoise(x / 7, y / 3) > 0.52 ? 2 : 3];
  });
}

export const PROP_ART = {
  fountain: make(76, 62, (layer) => {
    basin(layer, 38, 41, 35, 13, 7);
    rect(layer, 33, 22, 10, 19, (x) => STONE[x < 3 ? 1 : x < 7 ? 2 : 3]);
    basin(layer, 38, 21, 15, 5.5, 4);
    for (const side of [-1, 1])
      for (let i = 0; i < 17; i++) {
        const x = 38 + side * (12 + i * 0.5);
        rect(layer, Math.round(x), 24 + i, 2, 1, i % 4 === 0 ? WATER[0] : WATER[1]);
      }
    for (const [x, y] of [
      [17, 43],
      [59, 43],
      [22, 45],
      [54, 45],
    ])
      rect(layer, x, y, 5, 1, WATER[0]);
  }),
  // Pedaço da Estrela Mãe que flutua sobre a fonte.
  shard: make(22, 34, (layer) => {
    layer.polygon(
      [
        [11, 1],
        [19, 12],
        [16, 25],
        [11, 33],
        [5, 24],
        [3, 11],
      ],
      (x, y) => {
        if (y < 11 + Math.abs(x - 11) * 0.3) return x < 11 ? AETHER[0] : AETHER[1];
        if (x < 8) return AETHER[1];
        if (x < 12) return y < 22 ? AETHER[0] : AETHER[2];
        return x < 15 ? AETHER[2] : AETHER[3];
      },
    );
  }),
  lamp: make(18, 44, (layer) => {
    rect(layer, 8, 17, 2, 24, (x) => ['#6b6d9c', '#3b3a62'][x]);
    rect(layer, 5, 39, 8, 3, (_x, y) => STONE[1 + y]);
    rect(layer, 4, 5, 10, 11, (x, y) =>
      x === 0 || x === 9 || y === 10 ? '#3b3a62' : x + y < 8 ? FIRE[0] : FIRE[1],
    );
    layer.polygon(
      [
        [9, 0],
        [16, 5.5],
        [2, 5.5],
      ],
      (x) => (x < 9 ? '#6b6d9c' : '#3b3a62'),
    );
    rect(layer, 6, 16, 6, 1, '#6b6d9c');
  }),
  barrel: make(16, 20, (layer) => {
    for (let y = 1; y < 18; y++) {
      const half = 5.4 + Math.sin((y / 18) * Math.PI) * 1.5;
      for (let x = Math.ceil(8 - half); x < 8 + half; x++)
        layer.set(
          x,
          y,
          y === 5 || y === 13 ? '#6b6d9c' : WOOD[x % 4 === 0 ? 3 : x < 6 ? 0 : x < 10 ? 1 : 2],
        );
    }
    layer.ellipse(8, 3, 5.6, 2, WOOD[0]).ellipse(8, 3, 4, 1.2, WOOD[2]);
  }),
  crate: make(18, 18, (layer) => {
    rect(layer, 1, 1, 16, 5, (_x, y) => WOOD[y === 4 ? 3 : 0]);
    rect(layer, 1, 6, 16, 11, (x, y) =>
      x < 2 || x > 13 || y < 2 || y > 8
        ? WOOD[1]
        : Math.abs(x - 2 - y * 1.3) < 1.4
          ? WOOD[0]
          : WOOD[3],
    );
  }),
  anvil: make(24, 24, (layer) => {
    rect(layer, 6, 13, 13, 9, (x, y) => (y === 0 ? WOOD[0] : WOOD[x < 5 ? 1 : 2]));
    layer.polygon(
      [
        [1, 4],
        [22, 4],
        [22, 8],
        [16, 9],
        [15, 13],
        [9, 13],
        [8, 9],
        [4, 8],
      ],
      (x, y) => (y < 5 ? '#dfe6fb' : x < 10 ? '#8d93ae' : '#5f6588'),
    );
    rect(layer, 9, 3, 8, 1, FIRE[2]);
    rect(layer, 11, 2, 5, 1, FIRE[1]);
  }),
  dummy: make(24, 38, (layer) => {
    rect(layer, 11, 26, 3, 11, (x) => WOOD[x + 1]);
    rect(layer, 1, 17, 22, 3, (x, y) => (x < 4 || x > 17 ? DIRT[y] : WOOD[y + 1]));
    layer.ellipse(12, 21, 6.5, 8, (x, y, u) =>
      Math.floor(y / 4) % 2 && x % 3 === 0 ? DIRT[3] : DIRT[u < -0.2 ? 0 : u < 0.5 ? 1 : 2],
    );
    layer.ellipse(12, 8, 6, 6.4, (_x, _y, u, v) => DIRT[u + v < -0.4 ? 0 : u + v < 0.5 ? 1 : 2]);
    rect(layer, 8, 14, 9, 2, '#b84a4c');
    layer.ellipse(12, 21, 3.4, 3.8, '#fff6e2').ellipse(12, 21, 2, 2.3, '#e2705c');
    layer.set(10, 7, INK).set(14, 7, INK).set(11, 10, INK).set(12, 10, INK).set(13, 10, INK);
  }),
  well: make(40, 50, (layer) => {
    for (const x of [6, 31]) rect(layer, x, 13, 3, 22, (dx) => WOOD[dx + 1]);
    basin(layer, 20, 34, 16, 6.5, 9);
    rect(layer, 6, 19, 28, 2, (_x, y) => WOOD[y + 1]);
    rect(layer, 19, 21, 1, 7, DIRT[1]);
    rect(layer, 16, 27, 7, 6, (x, y) => (y === 2 ? '#6b6d9c' : WOOD[x < 3 ? 1 : 2]));
    for (let y = 0; y < 15; y++) {
      const half = 5 + y * 0.95;
      for (let x = Math.ceil(20 - half); x < 20 + half; x++)
        layer.set(x, y + 1, y % 5 === 4 ? '#873545' : x < 20 ? '#e2705c' : '#b84a4c');
    }
  }),
  fence: make(34, 24, (layer) => {
    for (const y of [9, 16]) rect(layer, 1, y, 32, 3, (_x, dy) => WOOD[dy]);
    for (const x of [3, 14, 25]) {
      rect(layer, x, 4, 5, 19, (dx) => WOOD[dx < 2 ? 0 : dx < 4 ? 1 : 3]);
      rect(layer, x + 1, 2, 3, 2, WOOD[0]);
    }
  }),
  gate: gate(false),
  'gate-open': gate(true),
};

/** Portão da vila, fechado ou com as folhas encostadas nos pilares. */
function gate(open) {
  return make(78, 62, (layer) => {
    for (const x of [2, 66]) {
      rect(layer, x, 16, 10, 44, (dx, y) =>
        y % 8 === 0 || (dx + (Math.floor(y / 8) % 2) * 4) % 8 === 0
          ? STONE[4]
          : STONE[dx < 4 ? 1 : 2],
      );
      rect(layer, x - 1, 13, 12, 4, (_dx, y) => STONE[y === 0 ? 0 : 2]);
      layer.ellipse(x + 5, 10, 3.4, 3.8, (_x, _y, u, v) => (u + v < -0.3 ? FIRE[0] : FIRE[1]));
    }
    rect(layer, 12, 24, 54, 33, (x, y) => {
      if (open && x > 6 && x < 47) return null;
      if (x === 26 || x === 27) return WOOD[4];
      if (y < 3 || (y > 13 && y < 17) || y > 29) return ['#8492c4', '#5f6ca3', '#444d80'][y % 3];
      return WOOD[x % 7 === 0 ? 3 : x % 7 < 3 ? 1 : 2];
    });
    if (!open) layer.ellipse(39, 38, 5, 5, GOLD[1]).ellipse(39, 38, 3, 3, GOLD[3]);
    rect(layer, 14, 4, 50, 13, (x, y) =>
      x === 0 || y === 0 ? WOOD[0] : y === 12 ? WOOD[3] : WOOD[y % 5 === 0 ? 2 : 1],
    );
    // Estrela partida da vila.
    for (let y = -4; y <= 4; y++)
      for (let x = -8; x <= 8; x++)
        if (Math.sqrt(Math.abs(x) / 2) + Math.sqrt(Math.abs(y)) < 2.1 && x + y !== 1)
          layer.set(39 + x, 10 + y, x < 0 ? GOLD[0] : GOLD[1]);
  });
}
