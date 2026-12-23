import { bezier, Layer } from '../layer.mjs';
import { createRandom, fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { INK } from '../world/palette.mjs';

const WOOD = ['#eab87c', '#b9804f', '#8b5a3f', '#643f36', '#452c2f', '#2f2028'];
const STONE = ['#f6f2fb', '#d3cce4', '#aaa3c6', '#7f79a1', '#5b567d', '#3f3b5d'];
const WATER = ['#ffffff', '#c9fbff', '#7fdcf0', '#45aede', '#3280bd', '#2c5b94'];
const IRON = ['#b9bce0', '#7e80ad', '#54557f', '#3a3a5c', '#28283f'];
const FIRE = ['#ffffff', '#fff3b0', '#ffcf55', '#ff9035', '#d8502f'];
const STRAW = ['#fff2b8', '#f3d07c', '#d9a552', '#aa7842', '#7a5238'];
const LEAF = ['#d9ee86', '#9ed061', '#66a954', '#3f8150', '#2a5f4a'];
const GOLD = ['#fffbd0', '#ffdf78', '#e9a63f', '#a9682f'];
const PURPLE = ['#e6c2ff', '#b886e2', '#8a5cbe', '#613f96', '#43306f'];
const RED = ['#ffc09a', '#ee7f62', '#c4544f', '#933a49', '#662b40'];
const CREAM = ['#fffdf4', '#fdeeda', '#e8cdb8', '#c2a099', '#957a86'];
const PETALS = [
  ['#ffd9ea', '#ff8fb8', '#c9528a'],
  ['#fff6c0', '#ffcf55', '#d98a35'],
  ['#ffffff', '#e3e0f5', '#a8a0d0'],
  ['#e8d0ff', '#b184ee', '#7550b4'],
  ['#ffc2a6', '#f4664e', '#a83848'],
  ['#c9ecff', '#6cb4f4', '#3f72b8'],
];

const pick = (ramp, light) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];
const rect = (layer, x0, y0, w, h, color) => {
  for (let y = y0; y < y0 + h; y++)
    for (let x = x0; x < x0 + w; x++)
      layer.set(x, y, typeof color === 'function' ? color(x - x0, y - y0) : color);
};
const make = (width, height, draw) => () => {
  const layer = new Layer(width, height);
  draw(layer);
  const canvas = new Canvas(width, height);
  layer.outline(INK).drawTo(canvas);
  return canvas;
};
const _wood =
  (w, base = 1) =>
  (x, y) =>
    pick(WOOD, base + (x / w) * 1.1 + (fractalNoise(x / 9, y / 2.4) - 0.5) * 1.8);
const post = (layer, x, y, w, h) =>
  rect(layer, x, y, w, h, (dx, dy) =>
    pick(WOOD, 0.4 + (dx / w) * 2.8 + (fractalNoise(dx, (y + dy) / 7) - 0.5)),
  );

/** Cuba redonda de pedra com água dentro. */
function basin(layer, cx, top, rx, ry, tall) {
  for (let y = 0; y < tall; y++)
    layer.ellipse(cx, top + y, rx, ry, (x, py, u) => {
      const seam =
        Math.floor((Math.asin(Math.max(-1, Math.min(1, u))) + 2) * (rx / 5)) !==
        Math.floor((Math.asin(Math.max(-1, Math.min(1, u - 1.2 / rx))) + 2) * (rx / 5));
      return seam
        ? STONE[4]
        : pick(STONE, 1.8 + u * 1.5 + (y / tall) * 1.2 + (fractalNoise(x / 5, py / 4) - 0.5) * 1.4);
    });
  layer.ellipse(cx, top, rx, ry, (_x, _y, u, v) => pick(STONE, 0.3 + u * 0.7 + v * 0.4));
  layer.ellipse(cx, top + 0.5, rx - 4, ry - 2.4, (x, y, u, v) => {
    if (v < -0.62) return WATER[5];
    const ring = Math.abs(Math.sin(Math.hypot(u, v) * 9 - 0.6)) < 0.2;
    return ring ? WATER[1] : pick(WATER, 2.6 + v * 0.9 + (fractalNoise(x / 8, y / 3) - 0.5) * 2);
  });
}

function flowers(layer, x, y, w, h, count, seed) {
  const random = createRandom(seed);
  for (let i = 0; i < w * h * 0.13; i++)
    layer.ellipse(x + random() * w, y + random() * h, 2.6, 2.1, pick(LEAF, 1 + random() * 2.6));
  const spots = Array.from({ length: count }, () => [x + random() * w, y - 1 + random() * h]).sort(
    (a, b) => a[1] - b[1],
  );
  for (const [px, py] of spots) {
    const [light, main, dark] = PETALS[Math.floor(random() * PETALS.length)];
    const [cx, cy] = [Math.round(px), Math.round(py)];
    for (const [dx, dy, c] of [
      [0, -1, light],
      [-1, 0, light],
      [1, 0, main],
      [0, 1, main],
      [-1, 1, dark],
      [1, 1, dark],
      [0, 0, '#ffe27a'],
    ])
      layer.set(cx + dx, cy + dy, c);
  }
}

function gate(open) {
  return make(132, 104, (layer) => {
    for (const x of [4, 106]) {
      rect(layer, x, 26, 22, 74, (dx, y) => {
        const line = Math.floor(y / 9);
        const cell = dx + (line % 2) * 6;
        return y % 9 === 0 || cell % 12 === 0
          ? STONE[5]
          : pick(
              STONE,
              1.3 + dx / 11 + (fractalNoise(Math.floor(cell / 12) * 5 + x, line * 4) - 0.5) * 2,
            );
      });
      rect(layer, x - 3, 20, 28, 7, (dx, y) => (y === 0 ? STONE[0] : pick(STONE, 1 + dx / 14)));
      rect(layer, x + 5, 9, 12, 11, (dx, dy) =>
        dx === 0 || dx === 11 || dy === 10
          ? IRON[3]
          : pick(FIRE, Math.hypot(dx - 5.5, dy - 5) / 2.6),
      );
      layer.polygon(
        [
          [x + 2, 9],
          [x + 11, 1],
          [x + 20, 9],
        ],
        (px) => pick(IRON, 1 + (px - x) / 8),
      );
    }
    // Travessa com a estrela partida da vila.
    for (let x = 22; x < 110; x++) {
      const arc = Math.round(Math.sin(((x - 22) / 88) * Math.PI) * 6);
      rect(layer, x, 17 - arc, 1, 17, (_dx, dy) =>
        dy < 2
          ? WOOD[0]
          : dy > 14
            ? WOOD[4]
            : pick(WOOD, 1.2 + dy / 10 + (fractalNoise(x / 11, dy / 2) - 0.5) * 1.8),
      );
    }
    for (let y = -7; y <= 7; y++)
      for (let x = -13; x <= 13; x++)
        if (Math.sqrt(Math.abs(x) / 1.9) + Math.sqrt(Math.abs(y)) < 2.75 && x + y !== 2)
          layer.set(66 + x, 19 + y, pick(GOLD, 1 + (x + y) / 9));
    const leaf = (x0, w, squeeze) => {
      rect(layer, x0, 40, w, 58, (x, y) => {
        const board = Math.round(x * squeeze) % 9;
        const band = (y > 6 && y < 11) || (y > 44 && y < 49);
        if (band) return pick(IRON, 0.6 + (y % 5) / 2);
        return board === 0
          ? WOOD[4]
          : pick(WOOD, 1 + board / 7 + (fractalNoise(x / 3, y / 13) - 0.5) * 1.8);
      });
    };
    if (open) {
      leaf(26, 11, 3);
      leaf(95, 11, 3);
    } else {
      leaf(26, 40, 1);
      leaf(66, 40, 1);
      rect(layer, 65, 40, 2, 58, WOOD[5]);
      layer
        .ellipse(66, 70, 8, 8, (_x, _y, u, v) => pick(GOLD, 1.4 + u + v))
        .ellipse(66, 71, 2.6, 3.6, GOLD[3]);
    }
  });
}

export const THING_ART = {
  fountain: make(124, 98, (layer) => {
    basin(layer, 62, 66, 57, 20, 11);
    rect(layer, 54, 38, 16, 30, (x, y) => (y % 10 === 0 ? STONE[4] : pick(STONE, 0.9 + x / 6)));
    basin(layer, 62, 35, 28, 9.5, 7);
    rect(layer, 57, 17, 10, 17, (x) => pick(STONE, 0.9 + x / 4));
    layer.ellipse(62, 17, 11, 4.4, (_x, _y, u, v) => pick(STONE, 0.6 + u + v));
    layer.ellipse(62, 16, 7.5, 2.4, WATER[2]);
    for (const side of [-1, 1])
      for (const reach of [22, 27])
        layer.stroke(
          bezier(
            [62 + side * reach, 37],
            [62 + side * (reach + 5), 40],
            [62 + side * (reach + 8), 52],
            [62 + side * (reach + 9), 65],
          ),
          (t) => 1.4 + t * 1.2,
          (t, u) => ((Math.floor(t * 18) + reach) % 4 === 0 ? WATER[0] : pick(WATER, 1.4 + u)),
        );
    for (const x of [30, 35, 89, 94]) layer.ellipse(x, 67, 5, 1.8, WATER[0]);
  }),
  // Pedaço da Estrela Mãe que flutua sobre a fonte.
  shard: make(34, 52, (layer) => {
    layer.polygon(
      [
        [17, 1],
        [30, 18],
        [25, 39],
        [17, 51],
        [7, 38],
        [3, 17],
      ],
      (x, y) => {
        const facets = ['#ffffff', '#d6fffa', '#8ff5ea', '#45d2da', '#2b98bd'];
        if (y < 17 + Math.abs(x - 17) * 0.35) return x < 17 ? facets[0] : facets[1];
        if (x < 12) return facets[1];
        if (x < 18) return y < 35 ? facets[0] : facets[2];
        return x < 24 ? facets[2] : facets[3];
      },
    );
  }),
  lamp: make(26, 72, (layer) => {
    rect(layer, 11, 26, 4, 40, (x) => IRON[x]);
    rect(layer, 7, 64, 12, 5, (x, y) => pick(STONE, y + x / 6));
    for (const side of [-1, 1])
      layer.stroke(
        bezier([13, 34], [13 + side * 3, 30], [13 + side * 7, 32], [13 + side * 6, 27]),
        () => 1,
        IRON[2],
      );
    rect(layer, 5, 8, 16, 18, (x, y) =>
      x === 0 || x === 15 || y === 17 || x === 8
        ? IRON[3]
        : pick(FIRE, Math.hypot(x - 7.5, y - 9) / 4.2),
    );
    layer.polygon(
      [
        [13, 0],
        [24, 9],
        [2, 9],
      ],
      (x) => pick(IRON, 0.6 + x / 9),
    );
    rect(layer, 7, 26, 12, 2, IRON[2]);
  }),
  barrel: make(26, 32, (layer) => {
    for (let y = 3; y < 30; y++) {
      const half = 9 + Math.sin((y / 30) * Math.PI) * 2.6;
      for (let x = Math.ceil(13 - half); x < 13 + half; x++)
        layer.set(
          x,
          y,
          y === 8 || y === 9 || y === 23 || y === 24
            ? pick(IRON, 0.8 + x / 11)
            : x % 5 === 0
              ? WOOD[4]
              : pick(WOOD, 0.3 + x / 9),
        );
    }
    layer.ellipse(13, 4, 9.4, 3.4, WOOD[0]).ellipse(13, 4, 7, 2.2, WOOD[2]);
  }),
  crate: make(30, 30, (layer) => {
    rect(layer, 2, 2, 26, 8, (x, y) => (y === 7 ? WOOD[4] : x % 7 === 0 ? WOOD[2] : WOOD[0]));
    rect(layer, 2, 10, 26, 18, (x, y) => {
      if (x < 3 || x > 22 || y < 3 || y > 14) return pick(WOOD, 0.8 + x / 20);
      return Math.abs(x - 3 - (y - 3) * 1.8) < 2 ? WOOD[0] : x % 6 === 0 ? WOOD[4] : WOOD[2];
    });
  }),
  anvil: make(38, 38, (layer) => {
    layer.ellipse(19, 29, 13, 7, (_x, _y, u, v) => pick(WOOD, 1.8 + u + v));
    rect(layer, 6, 21, 26, 9, (x) => (x % 8 === 0 ? WOOD[4] : pick(WOOD, 1 + x / 14)));
    layer.ellipse(19, 21, 13, 5, (_x, _y, u, v) =>
      Math.abs(Math.hypot(u, v) - 0.6) < 0.09 ? WOOD[2] : WOOD[0],
    );
    layer.polygon(
      [
        [1, 7],
        [35, 7],
        [35, 13],
        [26, 15],
        [24, 20],
        [14, 20],
        [12, 15],
        [6, 13],
      ],
      (x, y) => (y < 9 ? '#eef2ff' : pick(IRON, 0.5 + x / 17 + (y - 7) / 9)),
    );
    rect(layer, 15, 5, 12, 2, (x) => FIRE[x < 5 ? 1 : 2]);
  }),
  dummy: make(40, 62, (layer) => {
    post(layer, 18, 40, 5, 20);
    rect(layer, 2, 27, 36, 5, (x, y) =>
      x < 7 || x > 28 ? pick(STRAW, 1 + y / 2) : pick(WOOD, 0.8 + y / 2),
    );
    layer.ellipse(20, 34, 11, 13, (x, y, u, v) =>
      Math.floor(y / 6) % 2 && x % 4 === 0
        ? STRAW[3]
        : pick(STRAW, 1.3 + u + v * 0.7 + (fractalNoise(x / 2, y / 5) - 0.5)),
    );
    layer.ellipse(20, 13, 10, 10.5, (x, y, u, v) =>
      pick(STRAW, 1.2 + u + v + (fractalNoise(x / 2, y / 4) - 0.5)),
    );
    rect(layer, 11, 23, 19, 4, (x, y) => pick(RED, 1 + x / 12 + y / 4));
    layer
      .ellipse(20, 35, 6.4, 7, '#fff6e2')
      .ellipse(20, 35, 4.2, 4.8, RED[2])
      .ellipse(20, 35, 1.8, 2, '#fff6e2');
    for (const x of [16, 24])
      for (const [dx, dy] of [
        [-1, -1],
        [1, 1],
        [1, -1],
        [-1, 1],
        [0, 0],
      ])
        layer.set(x + dx, 12 + dy, INK);
    for (let x = 17; x < 24; x++) layer.set(x, 17 + (x % 2), INK);
  }),
  well: make(66, 84, (layer) => {
    basin(layer, 33, 58, 26, 10.5, 15);
    layer.ellipse(33, 58, 20, 7, '#1b2347').ellipse(33, 61, 16, 4, WATER[4]);
    for (const x of [10, 52]) post(layer, x, 22, 5, 38);
    rect(layer, 10, 34, 47, 4, (x, y) => pick(WOOD, 0.6 + y / 1.6 + x / 60));
    rect(layer, 32, 37, 2, 12, STRAW[2]);
    rect(layer, 27, 48, 12, 10, (x, y) => (y === 3 || y === 7 ? IRON[1] : pick(WOOD, 0.8 + x / 6)));
    for (let y = 0; y < 26; y++) {
      const half = 7 + y * 0.98;
      for (let x = Math.ceil(33 - half); x < 33 + half; x++) {
        const line = Math.floor(y / 7);
        layer.set(
          x,
          y + 2,
          y % 7 === 6 || (x + (line % 2) * 4) % 9 === 0
            ? RED[4]
            : pick(RED, 0.9 + x / 40 + (y % 7 === 0 ? -0.8 : 0)),
        );
      }
    }
  }),
  fence: make(50, 38, (layer) => {
    for (const y of [15, 26])
      rect(layer, 0, y, 50, 5, (x, dy) =>
        pick(WOOD, 0.6 + dy / 1.8 + (fractalNoise(x / 9, y) - 0.5)),
      );
    for (const x of [4, 21, 38]) {
      post(layer, x, 6, 8, 30);
      layer.polygon(
        [
          [x, 7],
          [x + 4, 1],
          [x + 8, 7],
        ],
        WOOD[0],
      );
    }
  }),
  stall: make(128, 104, (layer) => {
    for (const x of [10, 113]) post(layer, x, 24, 5, 76);
    rect(layer, 15, 40, 98, 30, (x, y) =>
      pick(['#4a2f3a', '#382433', '#2a1b2b'], y / 14 + x / 120),
    );
    // Poções na prateleira.
    rect(layer, 15, 54, 98, 3, WOOD[1]);
    const glass = [
      ['#ffb0c8', '#f04a7c'],
      ['#b8fff4', '#2fc4b8'],
      ['#fff0a0', '#f2a93b'],
      ['#dcc4ff', '#8f5fe0'],
      ['#b9dcff', '#4a86e8'],
      ['#d2f7a0', '#6abf45'],
    ];
    for (let i = 0; i < 9; i++) {
      const [light, main] = glass[i % 6];
      const x = 21 + i * 10.6;
      layer.ellipse(x, 50, 3.8, 3.8, (_x, _y, u, v) =>
        u + v < -0.5 ? '#ffffff' : u + v < 0.4 ? light : main,
      );
      rect(layer, Math.round(x - 1), 43, 3, 4, light);
      rect(layer, Math.round(x - 1), 42, 3, 1, WOOD[1]);
    }
    rect(layer, 5, 70, 118, 30, (x, y) =>
      x % 13 === 0 ? WOOD[4] : pick(WOOD, 1 + x / 90 + (fractalNoise(x / 3, y / 11) - 0.5) * 1.6),
    );
    rect(layer, 2, 66, 124, 6, (x, y) => (y < 2 ? WOOD[0] : pick(WOOD, 1 + x / 110)));
    rect(layer, 46, 72, 36, 24, (x, y) =>
      y > 18 && Math.abs(x - 17.5) < 18 - (24 - y) * 3 ? null : pick(PURPLE, 1.4 + x / 30),
    );
    layer.ellipse(64, 82, 6, 6, (_x, _y, u, v) =>
      Math.sqrt(Math.abs(u)) + Math.sqrt(Math.abs(v)) < 1.05 ? GOLD[1] : null,
    );
    for (const [x, fruit] of [
      [14, 2],
      [26, 0],
      [92, 4],
      [104, 1],
    ]) {
      layer.ellipse(x + 3, 64, 7, 4, STRAW[2]);
      for (const dx of [-2, 3, 8])
        layer.ellipse(
          x + dx,
          61,
          3,
          3,
          (_x, _y, u, v) => PETALS[(fruit + 4) % 6][u + v < -0.3 ? 0 : u + v < 0.5 ? 1 : 2],
        );
    }
    for (let y = 4; y < 42; y++)
      for (let x = 2; x < 126; x++) {
        const strip = Math.floor((x - 2) / 15.5);
        const hem = 32 + Math.sin((((x - 2) % 15.5) / 15.5) * Math.PI) * 7;
        const inset = (32 - Math.min(32, y)) * 0.32;
        if (y > hem || x < 2 + inset || x > 125 - inset) continue;
        const ramp = strip % 2 ? CREAM : PURPLE;
        layer.set(
          x,
          y,
          y < 7 ? ramp[0] : y > 30 && y < 32 ? ramp[3] : pick(ramp, 0.8 + y / 26 + x / 160),
        );
      }
  }),
  gate: gate(false),
  'gate-open': gate(true),
  'feast-table': make(96, 56, (layer) => {
    for (const x of [8, 82]) post(layer, x, 30, 6, 24);
    rect(layer, 4, 24, 88, 22, (x, y) => {
      const hem = 15 + Math.round(Math.sin(x / 5) * 2);
      return y > hem ? null : pick(CREAM, 0.6 + y / 9 + Math.sin(x / 4) * 0.5);
    });
    rect(layer, 2, 20, 92, 7, (x, y) => (y < 4 ? CREAM[0] : (x >> 3) % 2 ? RED[2] : CREAM[2]));
    // Assado, pão, frutas, jarra e o bolo da Maelis, queimado embaixo.
    layer.ellipse(18, 16, 11, 6, (_x, _y, u, v) =>
      pick(['#f0b070', '#c4703c', '#8a4430'], 1 + u + v),
    );
    layer.ellipse(8, 14, 3, 2, CREAM[0]);
    for (const x of [34, 41])
      layer.ellipse(x, 17, 5, 4, (_x, _y, u, v) => pick(STRAW, 1.4 + u + v));
    rect(layer, 50, 6, 8, 14, (x) => pick(IRON, 0.5 + x / 3));
    for (const [x, y, p] of [
      [66, 17, 4],
      [71, 18, 1],
      [68, 13, 0],
    ])
      layer.ellipse(
        x,
        y,
        3.4,
        3.4,
        (_x, _y, u, v) => PETALS[p][u + v < -0.3 ? 0 : u + v < 0.5 ? 1 : 2],
      );
    layer.ellipse(84, 16, 8, 5, (_x, _y, _u, v) => (v > 0.35 ? '#5a3430' : pick(STRAW, 1.2 + v)));
    layer.ellipse(84, 12, 7, 3, CREAM[0]);
  }),
  stage: make(104, 74, (layer) => {
    const wing = (x) =>
      rect(layer, x, 8, 5, 62, (dx, dy) => pick(WOOD, 0.6 + dx / 2 + (dy % 9 === 0 ? 1 : 0)));
    wing(6);
    wing(93);
    // O lençol verde que faz o papel do Rei Gosma.
    for (let x = 11; x < 93; x++) {
      const tall = 38 + Math.round(Math.sin(x / 5) * 3);
      for (let y = 8; y < tall; y++) layer.set(x, y, pick(LEAF, 1.6 + Math.sin(x / 3.4) + y / 34));
    }
    for (const x of [36, 64])
      layer.ellipse(x, 22, 6, 6, '#fffdf4').ellipse(x + 1, 23, 2.4, 2.6, INK);
    for (let i = 0; i < 9; i++)
      layer.polygon(
        [
          [32 + i * 4, 31],
          [36 + i * 4, 31],
          [34 + i * 4, 36],
        ],
        '#fffdf4',
      );
    for (const [x, w] of [
      [8, 30],
      [37, 30],
      [66, 30],
    ])
      rect(layer, x, 46, w, 26, (dx, dy) =>
        dy < 3
          ? WOOD[0]
          : dx < 3 || dx > w - 4 || dy > 22
            ? WOOD[1]
            : Math.abs(dx - dy * 1.2) < 2
              ? WOOD[0]
              : WOOD[3],
      );
  }),
  bench: make(58, 36, (layer) => {
    for (const x of [6, 47]) post(layer, x, 8, 5, 27);
    for (const y of [5, 12])
      rect(layer, 2, y, 54, 5, (x, dy) =>
        pick(WOOD, 0.4 + dy / 1.8 + (fractalNoise(x / 11, y) - 0.5)),
      );
    rect(layer, 2, 21, 54, 7, (x, y) =>
      y < 4 ? pick(WOOD, 0.2 + (fractalNoise(x / 9, y) - 0.4) * 1.6) : WOOD[3],
    );
  }),
  'flower-bed': make(84, 40, (layer) => {
    layer.ellipse(42, 25, 40, 13, (x, _y, _u, v) =>
      v > 0.2
        ? pick(
            STONE,
            1.4 + (fractalNoise(Math.floor(x / 7) * 5, 1) - 0.5) * 2 + (x % 7 === 0 ? 3 : 0),
          )
        : '#6b4538',
    );
    layer.ellipse(42, 22, 36, 10, (x, y) =>
      fractalNoise(x / 3, y / 2) > 0.5 ? '#5a3a34' : '#7a5142',
    );
    flowers(layer, 9, 12, 66, 16, 34, 7);
  }),
  'flower-pot': make(28, 40, (layer) => {
    for (let y = 22; y < 38; y++) {
      const half = 9 - (y - 22) * 0.2;
      for (let x = Math.ceil(14 - half); x < 14 + half; x++)
        layer.set(x, y, y < 26 ? pick(RED, 0.4 + x / 14) : pick(RED, 1.2 + x / 13));
    }
    flowers(layer, 5, 6, 18, 15, 11, 12);
  }),
  veggies: make(120, 78, (layer) => {
    for (let row = 0; row < 3; row++) {
      const y = 22 + row * 23;
      layer.ellipse(60, y, 57, 8.5, (x, py, _u, v) =>
        pick(
          ['#a5745a', '#835545', '#64403c', '#4a2f34'],
          1.2 + v * 1.3 + (fractalNoise(x / 4, py / 2) - 0.5) * 2,
        ),
      );
      for (let i = 0; i < 7; i++) {
        const x = 13 + i * 15.6;
        if (row === 0) {
          layer.ellipse(x, y - 5, 7, 6.4, (_px, _py, u, v) =>
            Math.abs(Math.sin(u * 4 + v)) < 0.2 ? LEAF[0] : pick(LEAF, 1.2 + u + v),
          );
          layer.ellipse(x, y - 5.6, 3.6, 3.4, (_x, _y, u, v) =>
            pick(['#f4ffce', '#d5ee9a', '#a6d06b'], 1 + u + v),
          );
        } else if (row === 1) {
          for (const dx of [-4, 0, 4])
            layer.stroke(
              bezier([x, y - 1], [x + dx * 0.4, y - 7], [x + dx, y - 11], [x + dx * 1.6, y - 15]),
              (t) => 2 - t,
              (t) => pick(LEAF, 2.4 - t * 2),
            );
          layer.ellipse(x, y - 1, 3.6, 3.4, (_x, _y, u, v) =>
            pick(['#ffc27a', '#f58a3c', '#c05a35'], 1 + u + v),
          );
        } else {
          layer.ellipse(x + 3, y - 8, 7, 4.4, (_x, _y, u, v) => pick(LEAF, 1.6 + u + v));
          layer.ellipse(x - 1, y - 3, 6.6, 5.8, (_x, _y, u, v) =>
            Math.abs(Math.sin(u * 5)) < 0.24
              ? '#b9552f'
              : pick(['#ffd08a', '#f79a3c', '#d06a32', '#96432f'], 1 + u + v),
          );
          rect(layer, Math.round(x - 1), y - 11, 2, 4, LEAF[3]);
        }
      }
    }
  }),
  laundry: make(140, 74, (layer) => {
    for (const x of [4, 131]) {
      post(layer, x, 8, 5, 64);
      rect(layer, x - 3, 10, 11, 3, WOOD[1]);
    }
    const line = (x) => 14 + Math.sin(((x - 6) / 128) * Math.PI) * 6;
    for (const [x, w, h, ramp] of [
      [16, 26, 32, CREAM],
      [48, 18, 26, RED],
      [72, 22, 34, ['#d6f0ff', '#9ccdf0', '#6a9bd0', '#4a72a8']],
      [100, 24, 28, GOLD],
    ])
      for (let dx = 0; dx < w; dx++) {
        const top = Math.round(line(x + dx));
        const hem = h + Math.round(Math.sin(dx / 4 + x) * 1.6);
        for (let dy = 0; dy < hem; dy++)
          layer.set(x + dx, top + dy, pick(ramp, 1 + Math.sin(dx / 3.2 + dy / 15) * 0.9 + dy / 50));
      }
    for (let x = 8; x < 132; x++) layer.set(x, Math.round(line(x)), CREAM[2]);
    for (const x of [18, 39, 50, 63, 74, 91, 102, 121])
      rect(layer, x, Math.round(line(x)) - 2, 2, 5, WOOD[0]);
  }),
  'hay-cart': make(104, 72, (layer) => {
    layer.ellipse(48, 30, 42, 24, (x, y, u, v) =>
      v > 0.55
        ? null
        : pick(STRAW, 1.3 + u * 0.9 + v * 1.1 + (fractalNoise(x / 2, y / 5) - 0.5) * 2.4),
    );
    rect(layer, 6, 38, 84, 14, (x, y) =>
      y % 7 === 0 ? WOOD[4] : pick(WOOD, 0.8 + x / 60 + (fractalNoise(x / 11, y / 3) - 0.5) * 1.6),
    );
    layer.stroke(
      (t) => [88 + t * 14, 48 + t * 8],
      () => 2.4,
      (_t, u) => pick(WOOD, 1 + u),
    );
    for (const x of [24, 72]) {
      layer.ellipse(x, 55, 15, 15, (_x, _y, u, v) => {
        const r = Math.hypot(u, v);
        const spoke = Math.abs(Math.sin(Math.atan2(v, u) * 4)) < 0.24;
        return r > 0.78 ? pick(WOOD, 1.6 + u + v) : r < 0.24 ? IRON[1] : spoke ? WOOD[1] : null;
      });
    }
  }),
  woodpile: make(66, 42, (layer) => {
    for (const [row, count] of [
      [0, 5],
      [1, 4],
      [2, 3],
    ])
      for (let i = 0; i < count; i++)
        layer.ellipse(11 + i * 11 + row * 5.5, 34 - row * 10, 5.9, 5.7, (_x, _y, u, v) => {
          const r = Math.hypot(u, v);
          return r > 0.84 ? WOOD[4] : Math.abs(r - 0.45) < 0.12 ? WOOD[1] : WOOD[0];
        });
  }),
  beehive: make(34, 44, (layer) => {
    for (const x of [6, 24]) post(layer, x, 32, 4, 11);
    rect(layer, 2, 30, 30, 4, (x) => pick(WOOD, 0.6 + x / 18));
    for (let i = 0; i < 5; i++)
      layer.ellipse(17, 27 - i * 5, 13 - i * 1.9, 4, (_x, _y, u, v) =>
        pick(STRAW, 1 + u + v * 1.4),
      );
    layer.ellipse(17, 25, 3, 3, '#3a2430');
  }),
  signpost: make(56, 64, (layer) => {
    post(layer, 25, 8, 6, 54);
    layer.polygon(
      [
        [4, 12],
        [44, 12],
        [52, 19],
        [44, 26],
        [4, 26],
      ],
      (x, y) => (y < 14 ? WOOD[0] : pick(WOOD, 1 + x / 60)),
    );
    layer.polygon(
      [
        [52, 30],
        [14, 30],
        [6, 37],
        [14, 44],
        [52, 44],
      ],
      (x, y) => (y < 32 ? WOOD[0] : pick(WOOD, 1.2 + x / 60)),
    );
    for (const [y, x] of [
      [18, 12],
      [36, 18],
    ])
      for (let i = 0; i < 24; i++)
        if (i % 7 !== 5)
          layer.set(x + i, y + (i % 3 === 0 ? 1 : 0), WOOD[4]).set(x + i, y + 3, WOOD[4]);
  }),
  rock: make(46, 34, (layer) => {
    layer.ellipse(20, 20, 18, 13, (x, y, u, v) =>
      pick(STONE, 1.6 + u + v * 1.6 + (fractalNoise(x / 5, y / 4) - 0.5) * 2),
    );
    layer.ellipse(35, 25, 9, 7, (x, y, u, v) =>
      pick(STONE, 1.8 + u + v * 1.4 + (fractalNoise(x / 4, y / 4) - 0.5)),
    );
    for (let i = 0; i < 9; i++)
      layer.ellipse(8 + i * 3, 11 + Math.abs(i - 4), 3, 2, LEAF[1 + (i % 2)]);
  }),
  reeds: make(44, 46, (layer) => {
    for (let i = 0; i < 9; i++) {
      const [x, lean] = [8 + i * 3.4, (i - 4) * 1.6 + (i % 2 ? 2 : -2)];
      layer.stroke(
        bezier([x, 45], [x, 30], [x + lean * 0.5, 18], [x + lean, 8 + (i % 3) * 5]),
        (t) => 1.9 - t,
        (t, u) => pick(LEAF, 2.8 + u - t * 1.8),
      );
      if (i % 3 === 1)
        rect(layer, Math.round(x + lean) - 1, 4 + (i % 3) * 5, 3, 9, (dx) => WOOD[1 + dx]);
    }
  }),
};

function sheet(width, height, frames, draw) {
  const canvas = new Canvas(width * frames, height);
  for (let frame = 0; frame < frames; frame++) {
    const layer = new Layer(width, height);
    draw(layer, frame);
    layer.outline(INK).drawTo(canvas, frame * width);
  }
  return canvas;
}

export const CRITTER_ART = {
  /** Galinha: 0 e 1 andando, 2 e 3 ciscando. */
  chicken: () =>
    sheet(26, 26, 4, (layer, frame) => {
      const peck = frame > 1;
      const step = frame % 2;
      for (const side of [-1, 1])
        rect(layer, 12 + side * 2 + (side > 0 ? step : -step), 19, 1, 5, '#e9963f');
      layer.ellipse(5, 13, 4, 4.6, (_x, _y, u, v) => pick(CREAM, 0.8 + u + v));
      layer.ellipse(12, 15, 7.6, 6, (_x, _y, u, v) => pick(CREAM, 0.7 + u * 0.7 + v * 1.4));
      layer.ellipse(10, 15, 4.4, 3, CREAM[2]);
      const [x, y] = peck ? [20, 17 + step * 2] : [18, 8 - step];
      layer.ellipse((x + 17) / 2, (y + 13) / 2, 3.4, 4, CREAM[1]);
      layer.ellipse(x, y, 3.6, 3.6, CREAM[0]);
      rect(layer, x - 2, y - 5, 4, 2, RED[2]);
      rect(layer, x + 3, y, 3, 2, '#f2a93b');
      layer.set(x + 1, y - 1, INK).set(x + 2, y + 3, RED[2]);
    }),
  /** Gato dormindo na grama: respira e, de vez em quando, abre um olho. */
  cat: () =>
    sheet(34, 24, 3, (layer, frame) => {
      const FUR = ['#ffd9a0', '#f0a052', '#c4713f', '#8c4c38'];
      const rise = frame === 1 ? 1 : 0;
      layer.ellipse(18, 15 - rise * 0.5, 13, 7 + rise * 0.6, (x, _y, u, v) =>
        x % 6 < 2 && v < 0.2 ? FUR[2] : pick(FUR, 0.8 + u * 0.5 + v * 1.4),
      );
      layer.stroke(
        bezier([30, 17], [34, 22], [22, 24], [13, 20]),
        () => 2.2,
        (t, u) => pick(FUR, 1.4 + u + (Math.floor(t * 8) % 2)),
      );
      layer.ellipse(9, 13, 6.4, 5.6, (_x, _y, u, v) => pick(FUR, 0.6 + u * 0.4 + v));
      for (const x of [4, 12])
        layer.polygon(
          [
            [x - 2, 9],
            [x, 3],
            [x + 3, 9],
          ],
          FUR[1],
        );
      for (const x of [6, 11]) {
        layer.set(x, 13, INK).set(x + 1, 13, INK);
        if (frame === 2 && x === 6) layer.set(x, 12, '#6abf45').set(x + 1, 12, '#6abf45');
      }
      layer.set(8, 15, '#e8748a').set(9, 15, '#e8748a');
    }),
};
