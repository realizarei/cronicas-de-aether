// Desenha os símbolos das bênçãos, na ordem de src/content/blessings.ts.
// Uso: node tools/art/blessings.mjs [prévia]
import { blessings } from '../../src/content/blessings.ts';
import { bezier, Layer } from './layer.mjs';
import { Canvas } from './png.mjs';

const SIZE = 40;
const C = SIZE / 2;
const INK = '#1a1033';
const GOLD = ['#fff0a8', '#f2bd4c', '#c08038'];

const heart = (x, y, grow = 0) => {
  const u = (x + 0.5 - C) / (10 + grow);
  const v = -(y + 0.5 - 18) / (10 + grow);
  return (u * u + v * v - 0.62) ** 3 - u * u * v ** 3 * 1.6 <= 0;
};

const SYMBOLS = {
  'coracao-de-carvalho': (layer) => {
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        if (!heart(x, y)) continue;
        const ring = Math.hypot(x - 16, (y - 15) * 1.1);
        const bark = !heart(x, y, -2.4);
        const grain = Math.floor(ring) % 4 === 0;
        layer.set(
          x,
          y,
          bark
            ? x + y < 34
              ? '#a8703f'
              : '#6d452f'
            : grain
              ? '#b9814c'
              : x + y < 36
                ? '#f0c484'
                : '#d9a063',
        );
      }
    }
    const leaf = (points, light) =>
      layer.polygon(points, (x, y) => ((x + y) % 5 === 0 ? '#569a41' : light));
    layer.stroke(bezier([20, 14], [20, 10], [21, 8], [22, 6]), () => 1.1, '#6d452f');
    leaf(
      [
        [22, 8],
        [25, 3],
        [31, 3],
        [29, 8],
      ],
      '#8fce52',
    );
    leaf(
      [
        [21, 9],
        [17, 4],
        [12, 5],
        [15, 9],
      ],
      '#b6e070',
    );
  },
  'lamina-faminta': (layer) => {
    layer.polygon(
      [
        [20, 3],
        [24, 8],
        [23, 23],
        [17, 23],
        [16, 8],
      ],
      (x) => (x < 19 ? '#ffffff' : x === 19 || x === 20 ? '#e2485a' : '#a3aed2'),
    );
    layer.polygon(
      [
        [11, 22],
        [29, 22],
        [31, 19],
        [30, 26],
        [10, 26],
        [9, 19],
      ],
      (_x, y) => (y < 23 ? GOLD[0] : y < 25 ? GOLD[1] : GOLD[2]),
    );
    layer.polygon(
      [
        [18, 26],
        [22, 26],
        [22, 33],
        [18, 33],
      ],
      (_x, y) => (y % 3 === 0 ? '#631f34' : '#982f3d'),
    );
    layer.ellipse(20, 34.5, 2.6, 2.4, (_x, _y, u) => (u < 0 ? '#ff9a86' : '#d94c48'));
    layer.ellipse(29, 14, 2.4, 3, (_x, _y, u, v) => (u + v < -0.3 ? '#ffb0a0' : '#e2485a'));
    layer.polygon(
      [
        [29, 7.5],
        [31, 13],
        [27, 13],
      ],
      '#e2485a',
    );
  },
  'passo-do-vento': (layer) => {
    const gust = (a, b, c, d, wide) =>
      layer.stroke(
        bezier(a, b, c, d),
        (t) => 0.6 + Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.8) * wide,
        (_t, side) => (side < -0.2 ? '#ffffff' : side < 0.45 ? '#d4ffe2' : '#7fdcae'),
      );
    gust([5, 18], [18, 20], [34, 20], [31, 10], 2.2);
    gust([31, 10], [29, 5], [22, 7], [25, 12], 1.6);
    gust([8, 24], [18, 25], [27, 22], [34, 25], 2);
    gust([34, 25], [38, 30], [30, 33], [29, 28], 1.5);
    gust([11, 30], [15, 31], [19, 28], [23, 31], 1.6);
  },
  'olho-do-falcao': (layer) => {
    layer.polygon(
      [
        [4, 19],
        [11, 12],
        [20, 9],
        [29, 12],
        [36, 19],
        [29, 26],
        [20, 29],
        [11, 26],
      ],
      (_x, y) => (y < 14 ? '#fff0a8' : y < 25 ? '#f2bd4c' : '#c08038'),
    );
    layer.polygon(
      [
        [8, 19],
        [13, 14.5],
        [20, 12],
        [27, 14.5],
        [32, 19],
        [27, 23.5],
        [20, 26],
        [13, 23.5],
      ],
      (_x, y) => (y < 16 ? '#d8cfe8' : '#ffffff'),
    );
    layer.ellipse(20, 19, 6.4, 6.4, (_x, _y, u, v) =>
      Math.hypot(u, v) > 0.8 ? '#a5562c' : u + v < -0.2 ? '#ffd75e' : '#f29a3a',
    );
    layer.ellipse(20, 19, 2.6, 4.6, INK);
    layer.set(18, 16, '#ffffff').set(19, 16, '#ffffff').set(18, 17, '#ffffff');
    for (const side of [-1, 1])
      layer.stroke(
        bezier([20 + side * 3, 7], [20 + side * 9, 4], [20 + side * 14, 7], [20 + side * 17, 13]),
        (t) => 2.2 - t * 1.6,
        (_t, _side, _x, y) => (y < 7 ? '#c98f58' : '#8b5b3a'),
      );
    layer.polygon(
      [
        [18, 6],
        [22, 6],
        [20, 11],
      ],
      '#8b5b3a',
    );
  },
  'fonte-arcana': (layer) => {
    layer.polygon(
      [
        [20, 1],
        [22.5, 6.5],
        [28, 9],
        [22.5, 11.5],
        [20, 17],
        [17.5, 11.5],
        [12, 9],
        [17.5, 6.5],
      ],
      (x, y) =>
        Math.abs(x - 19.5) + Math.abs(y - 8.5) < 4 ? '#ffffff' : x < 20 ? '#d6e4ff' : '#8fb2ff',
    );
    for (const [x, y] of [
      [9, 13],
      [30, 13],
      [6, 6],
      [33, 6],
    ])
      layer.ellipse(x + 0.5, y + 0.5, 1.6, 2, (_x, _y, u, v) =>
        u + v < 0 ? '#d6e4ff' : '#6f9bff',
      );
    layer.polygon(
      [
        [5, 22],
        [35, 22],
        [31, 30],
        [26, 33],
        [14, 33],
        [9, 30],
      ],
      (x, y) => (y > 30 ? '#4a3f8f' : x < 14 ? '#a89ee6' : x < 27 ? '#7d72c4' : '#5a4fa3'),
    );
    layer.ellipse(20, 22, 15, 3.4, (_x, _y, u, v) =>
      Math.hypot(u, v) > 0.86 ? '#cfc8f7' : v < -0.1 ? '#3f5fd0' : '#8fb2ff',
    );
  },
  'pele-de-pedra': (layer) => {
    layer.polygon(
      [
        [6, 7],
        [13, 7],
        [20, 3],
        [27, 7],
        [34, 7],
        [34, 19],
        [29, 28],
        [20, 35],
        [11, 28],
        [6, 19],
      ],
      (x, y) => {
        const crack = Math.abs(x - 24 - Math.round(Math.sin(y / 2.2) * 2)) < 1 && y > 8 && y < 24;
        const seam = Math.abs(x + y * 0.5 - 22) < 0.6 && y > 16;
        if (crack || seam) return '#4a3f70';
        const slab = (Math.floor((x + y * 0.4) / 9) + Math.floor(y / 11)) % 3;
        return y < 9 + Math.abs(x - 20) * 0.2 ? '#efeafc' : ['#b3aace', '#9d93bf', '#c4bddb'][slab];
      },
    );
    layer.polygon(
      [
        [29, 24],
        [33, 20],
        [29, 28],
        [21, 34],
      ],
      '#6f6596',
    );
    layer.ellipse(14, 26, 3, 1.6, '#7fae5f').ellipse(10, 18, 2, 1.4, '#9ccb74');
  },
};

const sheet = new Canvas(SIZE * blessings.length, SIZE);
blessings.forEach(({ id }, frame) => {
  const draw = SYMBOLS[id];
  if (!draw) throw new Error(`Falta o símbolo de "${id}"`);
  const layer = new Layer(SIZE, SIZE);
  draw(layer);
  layer.outline(INK).drawTo(sheet, frame * SIZE);
});
sheet.save('public/assets/sanctuary/blessings.png');
if (process.argv[2]) sheet.scaled(6, '#3a3270').save(process.argv[2]);
