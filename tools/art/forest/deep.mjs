import { bezier, Layer } from '../layer.mjs';
import { createRandom, fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';

const INK = '#120f24';
const BARK = ['#a98a78', '#745c5c', '#524350', '#3a3144', '#282338', '#1a1729'];
const DEAD = ['#cfc4c4', '#968a98', '#6b6278', '#4b455e', '#343047', '#221f33'];
const OAK = ['#a8d47a', '#6aa45c', '#3f7a52', '#2b5b4a', '#1f4442', '#173438', '#10262d'];
const TEAL = ['#a4ecc8', '#5cb89c', '#358680', '#256468', '#1c4a54', '#163843', '#102834'];
const PINE = ['#9cd090', '#54946c', '#346f5c', '#26544f', '#1c3f43', '#152f37', '#0f222b'];
const CAP = ['#f2fffb', '#a6fff0', '#4fe6d8', '#2ba9c8', '#2a72a8', '#2c4a80'];
const PURPLE = ['#fff0ff', '#f0b8ff', '#c27af0', '#8a4cc8', '#5c3496', '#3d2668'];
const STEM = ['#fdf2ea', '#d8c8d4', '#a290b0', '#6e6088'];
const STONE = ['#c4c8d8', '#8f94ac', '#686c88', '#4a4c68', '#34354e', '#232338'];
const MOSS = ['#c2e07c', '#7fae58', '#4c8050', '#305c48', '#20423e'];
const GOO = ['#f4ffb0', '#b8e85a', '#6fb848', '#3c8048', '#23564a', '#173c42', '#0f2632'];

const pick = (ramp, light) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];
const make = (width, height, draw) => () => {
  const layer = new Layer(width, height);
  draw(layer);
  const canvas = new Canvas(width, height);
  layer.outline(INK).drawTo(canvas);
  return canvas;
};
const bark = (ramp) => (_t, u, x, y) =>
  pick(ramp, 2.2 + u * 1.7 + (fractalNoise(x / 2.2, y / 10) - 0.5) * 3);

/** Tronco torto, com raízes que agarram o chão. */
function trunk(layer, x, top, bottom, half, lean, ramp = BARK) {
  for (const [reach, drop, k] of [
    [-24, 0, 0.62],
    [23, -1, 0.6],
    [-13, 2, 0.5],
    [12, 2, 0.5],
  ])
    layer.stroke(
      bezier(
        [x, bottom - 22],
        [x + reach * 0.2, bottom - 9],
        [x + reach * 0.6, bottom - 9],
        [x + reach, bottom + drop - 2],
      ),
      (t) => half * k * (1.15 - t),
      bark(ramp),
    );
  layer.stroke(
    bezier(
      [x + lean, top],
      [x + lean * 1.6, top + (bottom - top) * 0.3],
      [x - lean, top + (bottom - top) * 0.6],
      [x, bottom - 6],
    ),
    (t) => half * (0.62 + t * 0.55),
    bark(ramp),
  );
}

function crown(layer, puffs, ramp, seed) {
  const random = createRandom(seed);
  for (const [cx, cy, r] of puffs) {
    layer.ellipse(cx, cy, r, r * 0.8, (x, y, u, v) => {
      const leaf = fractalNoise(x / 2.6 + seed, y / 2.1);
      if (Math.hypot(u, v) > 0.82 && leaf < 0.48) return null;
      return pick(ramp, 3 + u * 1.2 + v * 2.2 + (leaf - 0.5) * 2.8);
    });
    for (let i = 0; i < r * 0.5; i++) {
      const [a, k] = [Math.PI * (1.05 + random() * 0.6), 0.5 + random() * 0.45];
      const [px, py] = [
        Math.round(cx + Math.cos(a) * r * k),
        Math.round(cy + Math.sin(a) * r * 0.8 * k),
      ];
      layer.set(px, py, ramp[0]).set(px + 1, py, ramp[1]);
    }
  }
}

const oak = (ramp, seed, lean) =>
  make(112, 132, (layer) => {
    trunk(layer, 56, 52, 129, 9, lean);
    // Um olho no tronco: a floresta escuta.
    layer.ellipse(56 - lean * 0.3, 98, 4, 6, '#0c0a18');
    for (const [x, y, dx] of [
      [30, 66, -1],
      [84, 62, 1],
    ])
      layer.stroke(
        bezier([56, 82], [56 + dx * 8, 74], [x - dx * 4, y + 10], [x, y]),
        (t) => 4.6 - t * 2,
        bark(BARK),
      );
    const random = createRandom(seed * 17);
    const puffs = [
      [24, 64, 19],
      [90, 62, 19],
      [56, 66, 20],
      [13, 48, 13],
      [100, 46, 12],
      [34, 46, 21],
      [78, 44, 21],
      [56, 48, 20],
      [40, 26, 19],
      [72, 24, 18],
      [56, 14, 14],
    ].map(([x, y, r]) => [x + (random() - 0.5) * 8, y + (random() - 0.5) * 5, r]);
    crown(layer, puffs, ramp, seed);
    // Barba-de-velho pendurada.
    for (let i = 0; i < 9; i++) {
      const [x, y] = [14 + random() * 84, 62 + random() * 14];
      const tall = 9 + random() * 15;
      if (!layer.has(Math.round(x), Math.round(y))) continue;
      layer.stroke(
        (t) => [x + Math.sin(t * 4 + i) * 1.6, y + t * tall],
        (t) => 1.7 - t * 1.1,
        (t) => pick(ramp, 2.6 + t * 2),
      );
    }
  });

const pine = (ramp, seed) =>
  make(84, 142, (layer) => {
    trunk(layer, 42, 104, 139, 6, 1);
    for (let tier = 6; tier >= 0; tier--) {
      const [top, tall, wide] = [2 + tier * 15.5, 31 + tier, 8 + tier * 4.7];
      for (let y = 0; y < tall; y++) {
        const k = y / tall;
        for (let dx = -Math.ceil(wide) - 4; dx <= wide + 4; dx++) {
          const teeth = Math.abs(((dx + 70 + tier * 3) % 9) - 4) * 1.7;
          const reach = 1 + k ** 0.9 * wide;
          if (Math.abs(dx) > reach || y > tall - teeth + (Math.abs(dx) / wide) * 4) continue;
          const needle = fractalNoise((42 + dx) / 1.7 + seed, (top + y) / 4.4);
          layer.set(
            42 + dx,
            Math.round(top + y),
            pick(
              ramp,
              2.6 +
                (dx / (reach + 1)) * 1.5 +
                k * 1.9 +
                (needle - 0.5) * 2.4 -
                (y > tall - teeth - 3 ? 1 : 0),
            ),
          );
        }
      }
    }
  });

/** Árvore morta, de galhos que parecem mãos. */
const dead = (flip) =>
  make(104, 128, (layer) => {
    const at = (x) => (flip ? 104 - x : x);
    trunk(layer, 52, 46, 125, 8, flip ? -5 : 5, DEAD);
    const limb = (points, width) =>
      layer.stroke(
        bezier(...points.map(([x, y]) => [at(x), y])),
        (t) => width * (1 - t * 0.78),
        bark(DEAD),
      );
    limb(
      [
        [52, 66],
        [40, 54],
        [24, 52],
        [12, 30],
      ],
      5,
    );
    limb(
      [
        [22, 48],
        [16, 46],
        [8, 48],
        [3, 42],
      ],
      2.6,
    );
    limb(
      [
        [16, 38],
        [22, 30],
        [22, 22],
        [28, 14],
      ],
      2.4,
    );
    limb(
      [
        [56, 58],
        [70, 48],
        [76, 36],
        [92, 26],
      ],
      5,
    );
    limb(
      [
        [78, 38],
        [78, 26],
        [72, 18],
        [76, 6],
      ],
      2.8,
    );
    limb(
      [
        [86, 30],
        [94, 32],
        [98, 38],
        [101, 36],
      ],
      2,
    );
    limb(
      [
        [55, 50],
        [50, 36],
        [56, 22],
        [48, 6],
      ],
      4.4,
    );
    limb(
      [
        [53, 28],
        [60, 22],
        [60, 14],
        [65, 9],
      ],
      2,
    );
    layer.ellipse(at(51), 92, 5, 8, '#0c0a18');
    layer.ellipse(at(49), 89, 1.4, 1.6, '#e8c860');
    layer.ellipse(at(53), 90, 1.2, 1.4, '#e8c860');
  });

function mushroomAt(layer, x, bottom, tall, cap, ramp) {
  layer.stroke(
    bezier(
      [x + 1, bottom - tall],
      [x - 2, bottom - tall * 0.6],
      [x + 3, bottom - tall * 0.3],
      [x, bottom],
    ),
    (t) => cap * (0.2 + t * 0.12),
    (_t, u) => pick(STEM, 1 + u * 1.4),
  );
  layer.ellipse(x, bottom - tall + cap * 0.2, cap * 0.86, cap * 0.22, (px) =>
    px % 3 ? STEM[2] : STEM[3],
  );
  layer.ellipse(x, bottom - tall, cap, cap * 0.72, (px, py, u, v) => {
    if (v > 0.24 + Math.cos(u * 2) * 0.1) return null;
    const spot = fractalNoise(px / 3.4 + x, py / 2.8) > 0.66;
    return spot ? ramp[0] : pick(ramp, 2.2 + u * 1.1 + v * 1.7);
  });
  for (let i = -1; i <= 1; i++)
    layer.stroke(
      (t) => [x + i * cap * 0.55, bottom - tall + cap * 0.16 + t * 5],
      () => 0.7,
      ramp[1],
    );
}

/** A parede no fim da floresta. Com os olhos abertos, mostra que é o Rei. */
const gooWall = (eye, star = true) =>
  make(196, 104, (layer) => {
    for (const [cx, cy, rx, ry] of [
      [26, 76, 26, 28],
      [168, 76, 26, 28],
      [60, 62, 34, 44],
      [136, 62, 34, 44],
      [98, 54, 40, 50],
    ])
      layer.ellipse(cx, cy, rx, ry, (x, y, u, v) => {
        if (y > 100 - Math.abs(u) * 4) return null;
        const flow = fractalNoise(x / 6, y / 22);
        return Math.hypot(u, v) > 0.95
          ? GOO[1]
          : pick(GOO, 3.5 + u * 0.8 + v * 1.3 + (flow - 0.5) * 2.6);
      });
    // Ossos e um elmo, do lado de dentro.
    for (const [x, y] of [
      [48, 78],
      [146, 72],
    ]) {
      layer.ellipse(x, y, 7, 7.5, (_x, _y, u, v) =>
        pick(['#a8c090', '#7a9a78', '#4e7264'], 1 + u + v),
      );
      for (const dx of [-3, 3]) layer.ellipse(x + dx, y, 1.8, 2.4, GOO[6]);
      layer.set(x, y + 4, GOO[6]);
    }
    if (star)
      layer.polygon(
        [
          [98, 44],
          [108, 62],
          [101, 84],
          [90, 76],
          [88, 58],
        ],
        (x, y) => (x < 97 ? '#ffffff' : y < 66 ? '#fff0a8' : '#ffd166'),
      );
    for (let i = 0; i < 13; i++) {
      const x = 14 + i * 14;
      layer.stroke(
        (t) => [x + Math.sin(i + t * 2), 82 + t * (12 + ((i * 7) % 9))],
        (t) => 3 - t * 1.6,
        (t) => pick(GOO, 2 + t * 2),
      );
    }
    if (eye)
      for (const [x, y, k] of [
        [64, 44, 1],
        [132, 42, 1.15],
        [100, 24, 0.6],
        [38, 62, 0.5],
        [160, 58, 0.45],
      ]) {
        const [rx, ry] = [12 * k, Math.max(1.4, eye * k)];
        layer.ellipse(x, y, rx + 2, ry + 2, GOO[6]);
        layer.ellipse(x, y, rx, ry, (_x, _y, u, v) =>
          pick(['#fffbd0', '#ffe066', '#e89a2c', '#9c4c24'], Math.hypot(u, v) * 3),
        );
        if (eye > 5) layer.ellipse(x, y, 2.2 * k + 0.4, ry * 0.86, '#0c0a18');
      }
  });

export const DEEP_TREES = {
  'dark-oak': oak(OAK, 5, 6),
  'teal-oak': oak(TEAL, 11, -7),
  'dark-pine': pine(PINE, 4),
  'dead-tree': dead(false),
  'dead-tree-b': dead(true),
};

export const DEEP_PROPS = {
  thicket: make(74, 46, (layer) =>
    crown(
      layer,
      [
        [14, 32, 13],
        [60, 32, 13],
        [37, 33, 15],
        [26, 20, 14],
        [49, 19, 14],
      ],
      OAK.slice(1).concat(OAK[6]),
      23,
    ),
  ),
  mushroom: make(46, 58, (layer) => {
    mushroomAt(layer, 33, 55, 20, 9, CAP);
    mushroomAt(layer, 18, 56, 38, 16, CAP);
  }),
  'mushroom-small': make(36, 28, (layer) => {
    mushroomAt(layer, 11, 26, 13, 8, PURPLE);
    mushroomAt(layer, 25, 26, 9, 6, PURPLE);
  }),
  rock: make(52, 42, (layer) => {
    layer.ellipse(24, 25, 21, 16, (x, y, u, v) => {
      if (v < -0.2 && fractalNoise(x / 5 + 9, y / 4) > 0.44) return pick(MOSS, 1 + u + v * 2 + 1.5);
      const crack = Math.abs(fractalNoise(x / 9, y / 7) - 0.5) < 0.03;
      return crack
        ? STONE[5]
        : pick(STONE, 2 + u * 1.3 + v * 1.7 + (fractalNoise(x / 5, y / 4) - 0.5) * 1.6);
    });
    layer.ellipse(42, 32, 8, 7, (_x, _y, u, v) => pick(STONE, 2.2 + u + v * 1.6));
  }),
  stump: make(52, 42, (layer) => {
    trunk(layer, 26, 14, 40, 12, 0);
    layer.ellipse(26, 14, 14, 6.4, (_x, _y, u, v) => {
      const r = Math.hypot(u, v);
      return r > 0.86 ? BARK[3] : Math.floor(r * 8) % 2 ? '#8c6c5c' : '#c0987c';
    });
    layer
      .polygon(
        [
          [13, 13],
          [15, 2],
          [20, 12],
        ],
        BARK[1],
      )
      .polygon(
        [
          [33, 12],
          [38, 4],
          [39, 13],
        ],
        BARK[2],
      );
  }),
  log: make(84, 40, (layer) => {
    layer.stroke(
      bezier([10, 24], [28, 20], [52, 24], [72, 22]),
      () => 12,
      (_t, u, x, y) =>
        u < -0.35 && fractalNoise(x / 7, y / 4) > 0.46
          ? pick(MOSS, 1.4 + u + 1)
          : pick(BARK, 1.9 + u * 1.7 + (fractalNoise(x / 12, y / 2.4) - 0.5) * 2.6),
    );
    layer.ellipse(73, 22, 7, 11, (_x, _y, u, v) => {
      const r = Math.hypot(u, v);
      return r > 0.84 ? BARK[3] : r < 0.55 ? '#0c0a18' : '#8c6c5c';
    });
    layer.stroke(bezier([34, 14], [36, 8], [42, 8], [44, 2]), (t) => 3.4 - t * 2, bark(BARK));
    mushroomAt(layer, 22, 16, 9, 5, PURPLE);
  }),
  fern: make(56, 40, (layer) => {
    for (const [tip, high] of [
      [-25, 16],
      [-17, 28],
      [-6, 34],
      [7, 33],
      [18, 27],
      [25, 15],
    ])
      layer.stroke(
        (t) => [28 + tip * t, 38 - high * Math.sin(t * 2)],
        (t) => 4 * (1 - t) + 0.7,
        (t, u, x) => (x % 3 === 0 ? MOSS[4] : pick(MOSS, 2.2 + u * 1.2 - t * 1.4)),
      );
  }),
  roots: make(92, 34, (layer) => {
    for (const [a, b, c, d, w] of [
      [[4, 30], [20, 6], [34, 8], [48, 26], 5],
      [[40, 30], [54, 4], [72, 6], [88, 30], 5.4],
      [[22, 31], [34, 18], [58, 16], [70, 31], 3.6],
    ])
      layer.stroke(bezier(a, b, c, d), (t) => w * (0.7 + Math.sin(t * Math.PI) * 0.4), bark(BARK));
  }),
  signpost: make(56, 64, (layer) => {
    layer.stroke(bezier([30, 8], [28, 24], [31, 44], [28, 62]), () => 3.6, bark(BARK));
    layer.polygon(
      [
        [4, 16],
        [12, 8],
        [52, 12],
        [50, 28],
        [10, 26],
      ],
      (x, y) => pick(BARK, 0.9 + (y - 8) / 12 + (fractalNoise(x / 9, y / 2.4) - 0.5) * 1.8),
    );
    for (let i = 0; i < 26; i++)
      if (i % 6 !== 5) layer.set(16 + i, 17 + (i % 3), BARK[5]).set(17 + i, 22, BARK[5]);
    for (let i = 0; i < 4; i++)
      layer.stroke(
        (t) => [36 + i * 3 - t * 5, 8 + t * 22],
        () => 0.8,
        BARK[5],
      );
  }),
  /** Pedra em pé, com uma marca antiga. O Rei racha nela. */
  menhir: make(54, 88, (layer) => {
    layer.polygon(
      [
        [8, 84],
        [6, 40],
        [14, 12],
        [27, 3],
        [40, 14],
        [48, 44],
        [46, 84],
      ],
      (x, y) => {
        const crack = Math.abs(fractalNoise(x / 11, y / 14) - 0.5) < 0.022;
        const light = 1.3 + (x - 8) / 15 + (fractalNoise(x / 6, y / 7) - 0.5) * 1.8;
        return crack
          ? STONE[5]
          : y > 70 && fractalNoise(x / 5, y / 4) > 0.42
            ? pick(MOSS, light)
            : pick(STONE, light);
      },
    );
    layer.stroke(
      (t) => [27 + Math.sin(t * 7) * 8, 24 + t * 34],
      () => 1.7,
      '#8fd0c8',
    );
    layer.ellipse(27, 42, 9, 9, (_x, _y, u, v) =>
      Math.abs(Math.hypot(u, v) - 0.86) < 0.16 ? '#8fd0c8' : null,
    );
  }),
  pebble: make(20, 15, (layer) =>
    layer.ellipse(10, 8, 7.4, 5, (_x, _y, u, v) => pick(STONE, 1.2 + u + v * 1.3)),
  ),
  bones: make(58, 34, (layer) => {
    for (let i = 0; i < 5; i++)
      layer.stroke(
        bezier([18 + i * 7, 30], [14 + i * 7, 18], [18 + i * 7, 8], [28 + i * 6, 7]),
        (t) => 1.9 - t * 0.7,
        (t, u) => pick(DEAD, 0.6 + u + t),
      );
    layer.stroke(
      (t) => [14 + t * 38, 7 + Math.sin(t * 3) * 2],
      () => 2,
      (_t, u) => pick(DEAD, 1 + u),
    );
    layer.ellipse(9, 22, 7.4, 7, (_x, _y, u, v) => pick(DEAD, 0.8 + u + v));
    for (const x of [6, 12]) layer.ellipse(x, 22, 1.8, 2.3, INK);
    layer.set(9, 26, INK);
  }),
  // Barreira de gosma do rei: um brilho de estrela preso no meio do que ele já engoliu.
  'goo-wall': gooWall(0),
  'goo-gate': gooWall(0, false),
  'goo-wall-half': gooWall(3),
  'goo-wall-awake': gooWall(11),
};

/** Quanto cada coisa escurece o chão. */
export const DEEP_SHADOWS = {
  'dark-oak': { rx: 46, ry: 17 },
  'teal-oak': { rx: 46, ry: 17 },
  'dark-pine': { rx: 32, ry: 13 },
  'dead-tree': { rx: 30, ry: 9 },
  'dead-tree-b': { rx: 30, ry: 9 },
  thicket: { rx: 38, ry: 11 },
  menhir: { rx: 26, ry: 10 },
  mushroom: { rx: 15, ry: 6 },
  rock: { rx: 24, ry: 9 },
  stump: { rx: 22, ry: 8 },
  log: { rx: 40, ry: 9 },
  fern: { rx: 22, ry: 6 },
  signpost: { rx: 13, ry: 5 },
};
