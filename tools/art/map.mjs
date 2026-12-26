// Desenha o mapa da Naya em public/assets/map: o papel, o desgaste e o desenho de cada lugar.
// Uso: node tools/art/map.mjs [prévias] [só este desenho]
import { bezier } from './layer.mjs';
import { createRandom, fractalNoise, rampColor } from './noise.mjs';
import { Canvas } from './png.mjs';
import { saveKingdom } from './saveKingdom.mjs';
import { fill, line, rect, sheet } from './sheet.mjs';

const [W, H] = [424, 172];
const PAPER = ['#f6ead0', '#eaDab8', '#dcc8a0', '#c8ae86', '#a88c6c', '#7c6250'].map((c) =>
  c.toLowerCase(),
);
const SEA = ['#b8d4cc', '#a0c4c0', '#88b0b4', '#6c94a0'];
const INK = '#4a3440';
/** Os buracos que ela achava que eram traças. São dez. */
export const HOLES = [
  [22, 26],
  [142, 22],
  [196, 92],
  [268, 118],
  [306, 12],
  [404, 106],
  [18, 142],
  [180, 154],
  [372, 158],
  [226, 60],
];

/** Onde a terra acaba e começa o mar, ao sul. */
const shore = (x) => {
  const rise = (from, to) => Math.max(0, Math.min(1, (x - from) / (to - from)));
  const ease = (t) => t * t * (3 - 2 * t);
  const bay = ease(rise(166, 206)) * ease(rise(304, 276)) * 62;
  return 176 - bay + Math.sin(x / 11) * 3 + (fractalNoise(x / 14, 3) - 0.5) * 18;
};

const paper = () => {
  const canvas = new Canvas(W, H);
  fill(canvas, 0, 0, W, H, (x, y) => {
    const edge = Math.min(x, y, W - 1 - x, H - 1 - y) + (fractalNoise(x / 7, y / 7) - 0.5) * 7;
    if (edge < -0.5) return PAPER[5];
    const tone = 1.1 + (fractalNoise(x / 60, y / 40) - 0.5) * 2 + Math.max(0, 7 - edge) * 0.32;
    const sea = y - shore(x);
    if (sea > 0 && edge > 4)
      return rampColor(SEA, 0.5 + sea / 26 + (fractalNoise(x / 20, y / 8) - 0.5), x, y);
    if (sea > -1.6 && edge > 3) return INK;
    return rampColor(PAPER, tone, x, y);
  });
  // Ondinhas, morrinhos e capim, tudo a tinta.
  const random = createRandom(58);
  for (let i = 0; i < 260; i++) {
    const [x, y] = [Math.floor(12 + random() * (W - 24)), Math.floor(12 + random() * (H - 24))];
    const sea = y - shore(x);
    if (sea > 6) {
      for (const [dx, dy] of [
        [0, 1],
        [1, 0],
        [2, 0],
        [3, 1],
        [4, 1],
        [5, 0],
        [6, 0],
      ])
        if (i % 3 === 0) canvas.set(x + dx, y + dy, SEA[3]);
    } else if (sea < -10) {
      if (i % 5 === 0)
        for (const [dx, dy] of [
          [0, 3],
          [1, 2],
          [2, 1],
          [3, 0],
          [4, 1],
          [5, 2],
          [6, 3],
        ])
          canvas.set(x + dx, y + dy, PAPER[4]);
      else if (i % 2)
        for (const [dx, dy] of [
          [0, 0],
          [1, 1],
          [3, 1],
          [4, 0],
        ])
          canvas.set(x + dx, y + dy, PAPER[3]);
    }
  }
  return canvas;
};

/** Dobras, borrões, uma marca de xícara e os dez buracos de queimado. */
const wear = () => {
  const canvas = new Canvas(W, H);
  for (const x of [141, 283])
    for (let y = 4; y < H - 4; y++) if ((y * 7) % 5) canvas.set(x, y, '#cfb68e');
  for (let x = 4; x < W - 4; x++) if ((x * 7) % 5) canvas.set(x, 86, '#cfb68e');
  for (let a = 0; a < 360; a++) {
    if (a > 250 && a < 300) continue;
    const r = (a % 360) / 57.3;
    canvas.set(Math.round(338 + Math.cos(r) * 13), Math.round(140 + Math.sin(r) * 11), '#c4a07c');
    canvas.set(Math.round(338 + Math.cos(r) * 12), Math.round(140 + Math.sin(r) * 10), '#d0b08c');
  }
  for (const [cx, cy] of HOLES)
    fill(canvas, cx - 8, cy - 7, cx + 9, cy + 8, (x, y) => {
      const d =
        Math.hypot((x - cx) / 5.4, (y - cy) / 4.4) +
        (fractalNoise((x + cx) / 3, (y + cy) / 3) - 0.5) * 0.7;
      return d < 0.72
        ? '#120c1c'
        : d < 1
          ? '#3c2428'
          : d < 1.25
            ? '#8c5c44'
            : d < 1.5
              ? '#b8946c'
              : null;
    });
  return canvas;
};

const [WALL, ROOF, LEAF, DARK, GOLD, ICE, PINK, STONE] = [
  '#f8eed8',
  '#c25a50',
  '#6a9a70',
  '#5a4a68',
  '#d8a050',
  '#a8d0dc',
  '#c88aa8',
  '#a89a98',
];
const house = (layer, x, y, roof = ROOF, w = 9, h = 6) => {
  rect(layer, x, y - h, x + w, y, WALL);
  layer.polygon(
    [
      [x - 1.5, y - h],
      [x + w / 2, y - h - 6],
      [x + w + 1.5, y - h],
    ],
    roof,
  );
};
const dome = (layer, x, y, r, color) => {
  rect(layer, x - r, y - 6, x + r, y, WALL);
  layer.ellipse(x, y - 6, r, r, color);
};
const skull = (layer, x, y) => {
  layer.ellipse(x, y - 9, 8, 7, WALL);
  rect(layer, x - 4, y - 5, x + 5, y, WALL);
  rect(layer, x - 5, y - 10, x - 1, y - 6, DARK);
  rect(layer, x + 2, y - 10, x + 6, y - 6, DARK);
  rect(layer, x - 1, y - 4, x, y, DARK);
  rect(layer, x + 2, y - 4, x + 3, y, DARK);
};

/** Um desenho por lugar, na ordem de src/content/worldMap.ts. */
const DRAW = [
  // Aurora
  (l) => {
    house(l, 4, 25);
    house(l, 14, 27, '#d88a50', 10, 7);
    house(l, 25, 25);
  },
  // Floresta
  (l) => {
    for (const [x, y] of [
      [9, 24],
      [18, 27],
      [27, 24],
    ]) {
      l.polygon(
        [
          [x - 7, y],
          [x, y - 18],
          [x + 7, y],
        ],
        LEAF,
      );
      rect(l, x - 1, y, x + 2, y + 3, '#7a5a48');
    }
  },
  // Raizalta
  (l) => {
    l.stroke(bezier([18, 29], [17, 22], [19, 18], [18, 12]), (t) => 8 - t * 3, '#8a6450');
    l.ellipse(18, 10, 14, 8, LEAF);
    l.ellipse(10, 12, 5, 4, '#80ae80');
  },
  // Cantiga
  (l) => {
    l.ellipse(18, 23, 15, 6, ICE);
    for (const x of [8, 18, 28]) {
      line(l, [x, 6], [x, 11], 1, INK);
      l.ellipse(x, 13, 2.6, 3, '#ffe08a');
    }
  },
  // Âmbarra
  (l) => {
    dome(l, 9, 27, 6, GOLD);
    dome(l, 27, 27, 6, GOLD);
    dome(l, 18, 27, 8, '#e0b060');
    line(l, [18, 6], [18, 12], 1.6, GOLD);
  },
  // Oásis
  (l) => {
    l.polygon(
      [
        [5, 20],
        [31, 20],
        [26, 28],
        [10, 28],
      ],
      '#9a7058',
    );
    line(l, [18, 4], [18, 20], 1.8, '#7a5a48');
    l.polygon(
      [
        [19, 5],
        [30, 17],
        [19, 17],
      ],
      WALL,
    );
  },
  // Maravéu
  (l) => {
    house(l, 5, 22, '#4c90a0');
    house(l, 21, 22, '#4c90a0');
    rect(l, 3, 22, 33, 24, '#7a5a48');
    for (const x of [6, 15, 24, 30]) rect(l, x, 24, x + 2, 29, '#7a5a48');
  },
  // Coral
  (l) => {
    for (const [x, h, c] of [
      [10, 12, PINK],
      [18, 18, '#e08a80'],
      [26, 11, PINK],
    ]) {
      l.stroke(bezier([x, 28], [x, 24], [x + 1, 20], [x, 28 - h]), () => 5, c);
      l.ellipse(x, 27 - h, 4, 4, c);
    }
  },
  // Brasaforte
  (l) => {
    l.polygon(
      [
        [2, 28],
        [13, 8],
        [23, 8],
        [34, 28],
      ],
      '#8a6a68',
    );
    l.polygon(
      [
        [13, 8],
        [23, 8],
        [20, 16],
        [17, 12],
        [15, 15],
      ],
      '#e8743a',
    );
    l.ellipse(20, 4, 4, 3, STONE);
  },
  // Altoraio
  (l) => {
    for (const [x, y, w] of [
      [11, 14, 9],
      [26, 20, 8],
    ]) {
      l.polygon(
        [
          [x - w, y],
          [x + w, y],
          [x + 2, y + 9],
          [x - 2, y + 8],
        ],
        STONE,
      );
      rect(l, x - w, y - 2, x + w, y, LEAF);
      house(l, x - 4, y - 2, ROOF, 8, 4);
    }
  },
  // Horavã
  (l) => {
    rect(l, 11, 12, 25, 29, WALL);
    l.polygon(
      [
        [9, 12],
        [18, 2],
        [27, 12],
      ],
      '#8c6a3f',
    );
    l.ellipse(18, 18, 5, 5, '#fff8e4');
    line(l, [18, 18], [18, 14], 1, INK);
    line(l, [18, 18], [21, 18], 1, INK);
  },
  // Cristalys
  (l) => {
    l.polygon(
      [
        [4, 28],
        [9, 12],
        [14, 28],
      ],
      ICE,
    );
    l.polygon(
      [
        [11, 28],
        [18, 4],
        [25, 28],
      ],
      '#c8e4ec',
    );
    l.polygon(
      [
        [22, 28],
        [27, 13],
        [32, 28],
      ],
      ICE,
    );
  },
  // Páginara
  (l) => {
    l.polygon(
      [
        [3, 12],
        [18, 15],
        [18, 28],
        [3, 25],
      ],
      '#fff8e4',
    );
    l.polygon(
      [
        [33, 12],
        [18, 15],
        [18, 28],
        [33, 25],
      ],
      WALL,
    );
    for (const y of [17, 20, 23]) {
      line(l, [6, y - 1], [15, y + 1], 0.8, '#8a7a80');
      line(l, [21, y + 1], [30, y - 1], 0.8, '#8a7a80');
    }
  },
  // Vitrália
  (l) => {
    for (const [x, h, c] of [
      [5, 13, ICE],
      [14, 20, PINK],
      [24, 15, '#a8c890'],
    ]) {
      rect(l, x, 28 - h, x + 8, 28, c);
      line(l, [x + 2, 26], [x + 6, 30 - h], 1, '#ffffff');
    }
  },
  // Ossália
  (l) => skull(l, 18, 27),
  // Trincália
  (l) => {
    rect(l, 3, 23, 33, 28, '#8a7060');
    for (const [x, c, s] of [
      [9, '#5a78b0', 1],
      [27, ROOF, -1],
    ]) {
      line(l, [x, 5], [x, 23], 1.4, '#7a5a48');
      l.polygon(
        [
          [x, 5],
          [x + 9 * s, 9],
          [x, 13],
        ],
        c,
      );
    }
  },
  // Umbravel
  (l) => {
    rect(l, 8, 14, 28, 29, DARK);
    for (const x of [6, 15, 24]) {
      rect(l, x, 9, x + 6, 29, '#6c5a7c');
      l.polygon(
        [
          [x - 1, 9],
          [x + 3, 1],
          [x + 7, 9],
        ],
        DARK,
      );
    }
    rect(l, 16, 22, 20, 29, '#ffd98a');
  },
  // Oca
  (l) => {
    for (const x of [4, 14, 24]) {
      rect(l, x, 20, x + 9, 28, '#d0c8c0');
      l.polygon(
        [
          [x - 1, 20],
          [x + 4.5, 14],
          [x + 10, 20],
        ],
        '#b8b0ac',
      );
    }
  },
  // Lúmen
  (l) => {
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + (i / 8) * Math.PI;
      line(
        l,
        [18 + Math.cos(a) * 11, 21 + Math.sin(a) * 11],
        [18 + Math.cos(a) * 16, 21 + Math.sin(a) * 16],
        1.4,
        GOLD,
      );
    }
    dome(l, 18, 28, 9, '#fffdf4');
  },
  // Arenária
  (l) => {
    l.ellipse(18, 21, 16, 9, STONE);
    l.ellipse(18, 18, 12, 6, '#e2b078');
    for (const [x, c] of [
      [6, ROOF],
      [18, '#5a78b0'],
      [30, ROOF],
    ]) {
      line(l, [x, 5], [x, 14], 1.2, '#7a5a48');
      l.polygon(
        [
          [x, 5],
          [x + 6, 7],
          [x, 10],
        ],
        c,
      );
    }
  },
];
const places = () => sheet(36, 32, DRAW.length, (layer, frame) => DRAW[frame](layer), INK);

saveKingdom('map', { paper, wear, places });
