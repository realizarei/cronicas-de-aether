import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { FIRE, INK, WOOD } from '../world/palette.mjs';
import { paintPad } from './ground.mjs';
import { BELL_RAMPS, CORAL, CREAM, PAD, PETAL, SKY } from './palette.mjs';

const finish = (layer) => {
  const canvas = new Canvas(layer.fullWidth, layer.fullHeight);
  layer.outline(INK).drawTo(canvas);
  return canvas;
};
const pick = (ramp, light) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];
const stem = (layer, points, width, ramp = PAD) =>
  layer.stroke(
    bezier(...points),
    () => width,
    (_t, side) => pick(ramp, 1.8 + side * 1.5),
  );

/** Uma pétala: gota da base até a ponta. */
function petal(layer, base, tip, width, ramp, light = 0) {
  const [dx, dy] = [tip[0] - base[0], tip[1] - base[1]];
  layer.stroke(
    (t) => [base[0] + dx * t, base[1] + dy * t],
    (t) => Math.max(0.4, width * Math.sin(Math.PI * (0.16 + t * 0.84)) ** 0.8),
    (t, side) => pick(ramp, 2.5 - t * 1.9 + side * 0.9 + light + (Math.abs(side) < 0.12 ? 0.6 : 0)),
  );
}

/** Casa que é uma flor de cabeça para baixo: as pétalas são o telhado. */
const flowerHouse = (ramp, seed) => () => {
  const layer = new Layer(92, 100);
  layer.ellipse(46, 74, 27, 23, (x, y, u, v) =>
    y > 95
      ? null
      : pick(CREAM, 0.9 + u * 1.2 + v * 0.7 + (fractalNoise(x / 6 + seed, y / 6) - 0.5)),
  );
  layer.ellipse(46, 85, 9.5, 12, (_x, y) => (y > 95 ? null : WOOD[4]));
  layer.ellipse(46, 86, 7.5, 10, (x, y) => (y > 95 ? null : WOOD[x % 4 === 0 ? 3 : 2]));
  layer.set(50, 87, FIRE[1]).set(51, 87, FIRE[1]);
  for (const x of [27, 65]) {
    layer.ellipse(x, 76, 5.6, 6.6, WOOD[3]);
    layer.ellipse(x, 76, 4, 5, (_x, y) => FIRE[y < 75 ? 1 : 2]);
    for (let i = -4; i <= 4; i++) layer.set(x, 76 + i, WOOD[3]);
  }
  // De trás para a frente, para a pétala do meio ficar por cima.
  for (const [lean, drop, light] of [
    [-40, 60, 1],
    [40, 60, 1.6],
    [-25, 68, 0.3],
    [25, 68, 1],
    [0, 71, 0],
  ])
    petal(layer, [46 + lean * 0.12, 16], [46 + lean, drop], 15.5, ramp, light);
  layer.ellipse(46, 17, 11, 7, (_x, _y, u, v) => pick(PAD, 1.7 + u + v));
  stem(
    layer,
    [
      [46, 15],
      [46, 8],
      [50, 4],
      [58, 5],
    ],
    2.6,
  );
  return finish(layer);
};

function paperLantern() {
  const layer = new Layer(30, 58);
  stem(
    layer,
    [
      [8, 57],
      [7, 34],
      [6, 14],
      [14, 7],
    ],
    2,
    WOOD,
  );
  stem(
    layer,
    [
      [14, 7],
      [17, 5],
      [20, 7],
      [20, 13],
    ],
    1.3,
    WOOD,
  );
  layer.ellipse(20, 22, 7.6, 9, (_x, y, u, v) =>
    y % 4 === 0 ? FIRE[2] : pick(FIRE, 0.4 + Math.hypot(u, v) * 1.5),
  );
  layer.ellipse(20, 13, 4, 1.6, WOOD[2]).ellipse(20, 31, 4, 1.6, WOOD[2]);
  layer.set(20, 33, CORAL[2]).set(20, 34, CORAL[2]).set(20, 35, CORAL[3]);
  return finish(layer);
}

/** Lanterna que sobe para o céu na noite da canção. */
function skyLantern() {
  const layer = new Layer(18, 22);
  layer.polygon(
    [
      [3, 3],
      [15, 3],
      [13.5, 17],
      [4.5, 17],
    ],
    (x, y) => pick(FIRE, 2.4 - y / 9 + Math.abs(x - 9) / 6),
  );
  layer.ellipse(9, 3.5, 6, 2, FIRE[1]).ellipse(9, 17, 4.4, 1.6, FIRE[0]);
  return finish(layer);
}

const lotus = (open) => () => {
  const layer = new Layer(120, 92);
  const petals = open
    ? [
        [-52, 46, 11],
        [52, 46, 11],
        [-42, 28, 12],
        [42, 28, 12],
        [-26, 14, 12],
        [26, 14, 12],
        [0, 8, 12],
        [-34, 62, 11],
        [34, 62, 11],
        [-14, 40, 11],
        [14, 40, 11],
      ]
    : [
        [-20, 22, 12],
        [20, 22, 12],
        [-11, 12, 12],
        [11, 12, 12],
        [0, 6, 13],
        [-16, 44, 11],
        [16, 44, 11],
        [0, 34, 12],
      ];
  petals.forEach(([lean, top, width], i) => {
    petal(layer, [60 + lean * 0.16, 82], [60 + lean, top], width, PETAL, i % 2 ? 0.7 : 0);
  });
  if (open) {
    layer.ellipse(60, 66, 13, 8, (x, y, u, v) =>
      (x + y) % 3 === 0 ? FIRE[2] : pick(FIRE, 0.7 + Math.hypot(u, v) * 1.6),
    );
    for (const x of [-9, -3, 3, 9])
      stem(
        layer,
        [
          [60 + x, 62],
          [60 + x, 58],
          [60 + x * 1.3, 54],
          [60 + x * 1.5, 50],
        ],
        0.9,
        FIRE,
      );
  }
  for (const side of [-1, 1])
    petal(layer, [60, 84], [60 + side * 40, 84], 6, PAD, side > 0 ? 0.8 : 0);
  return finish(layer);
};

/** Flor em forma de sino. Cada cor tem uma nota. */
const bell = (ramp, lit) => () => {
  const layer = new Layer(34, 44);
  stem(
    layer,
    [
      [17, 43],
      [15, 32],
      [19, 26],
      [17, 20],
    ],
    1.8,
  );
  petal(layer, [16, 40], [4, 34], 3.6, PAD);
  petal(layer, [18, 40], [30, 33], 3.6, PAD, 0.8);
  const light = lit ? -1.4 : 0;
  for (const [lean, top] of [
    [-12, 12],
    [12, 12],
    [-7, 5],
    [7, 5],
    [0, 3],
  ])
    petal(layer, [17 + lean * 0.2, 27], [17 + lean, top], 6, ramp, light + (lean > 0 ? 0.5 : 0));
  layer.ellipse(17, 15, 4, 3, lit ? '#ffffff' : FIRE[1]);
  return finish(layer);
};

function reeds() {
  const layer = new Layer(34, 44);
  for (const [x, top, lean] of [
    [8, 14, -3],
    [14, 4, 1],
    [20, 10, 2],
    [26, 18, 5],
  ]) {
    stem(
      layer,
      [
        [x, 43],
        [x, 32],
        [x + lean, 22],
        [x + lean, top],
      ],
      1.2,
    );
    layer.ellipse(x + lean, top + 5, 2.4, 6, (_x, _y, u) => pick(WOOD, 1.8 + u * 1.4));
  }
  petal(layer, [16, 43], [3, 28], 2.4, PAD);
  petal(layer, [18, 43], [31, 27], 2.4, PAD, 0.8);
  return finish(layer);
}

function waterLily() {
  const layer = new Layer(44, 28);
  const canvas = new Canvas(44, 28);
  paintPad(canvas, 22, 17, 20, 8.5, 0.5);
  for (const [lean, top] of [
    [-11, 9],
    [11, 9],
    [-6, 4],
    [6, 4],
    [0, 2],
  ])
    petal(layer, [22 + lean * 0.2, 18], [22 + lean, top], 3.8, PETAL, lean > 0 ? 0.6 : 0);
  layer.ellipse(22, 14, 2.4, 1.6, FIRE[1]).outline(INK).drawTo(canvas);
  return canvas;
}

/** A folha grande que leva gente. */
function ferry() {
  const canvas = new Canvas(68, 44);
  paintPad(canvas, 34, 20, 32, 18, -0.9);
  return canvas;
}

function boat() {
  const layer = new Layer(64, 34);
  layer.polygon(
    [
      [2, 12],
      [62, 12],
      [52, 30],
      [12, 30],
    ],
    (_x, y) => (y % 6 === 0 ? WOOD[3] : pick(WOOD, 1 + (y - 12) / 9)),
  );
  layer.ellipse(32, 12, 30, 5, WOOD[0]).ellipse(32, 13, 26, 3.4, WOOD[4]);
  layer.stroke(bezier([10, 6], [24, 10], [40, 12], [58, 20]), () => 1.4, WOOD[1]);
  return finish(layer);
}

function fishRack() {
  const layer = new Layer(56, 42);
  for (const x of [6, 49])
    stem(
      layer,
      [
        [x, 41],
        [x, 30],
        [x, 16],
        [x, 4],
      ],
      2,
      WOOD,
    );
  stem(
    layer,
    [
      [4, 8],
      [20, 9],
      [36, 9],
      [52, 8],
    ],
    1.6,
    WOOD,
  );
  for (const [i, x] of [15, 27, 40].entries()) {
    const ramp = [SKY, CORAL, SKY][i];
    layer.polygon(
      [
        [x - 3, 32],
        [x + 3, 32],
        [x, 26],
      ],
      ramp[3],
    );
    layer.ellipse(x, 20, 4, 8, (_x, y, u) => pick(ramp, 1.4 + u * 1.4 + (y % 3 === 0 ? 0.7 : 0)));
    layer.set(x - 1, 15, INK);
  }
  return finish(layer);
}

function fish() {
  const layer = new Layer(24, 14);
  layer.polygon(
    [
      [1, 2],
      [8, 7],
      [1, 12],
    ],
    CORAL[3],
  );
  layer.ellipse(14, 7, 9, 5, (_x, _y, u, v) => pick(CORAL, 1.2 + v * 1.6 - u * 0.4));
  layer.set(19, 5, INK);
  return finish(layer);
}

/** Poste com a ponta do cipó que liga Cantiga a Raizalta. */
function vinePost() {
  const layer = new Layer(56, 92, { top: 10, side: 8 });
  stem(
    layer,
    [
      [26, 91],
      [24, 62],
      [30, 34],
      [27, 12],
    ],
    5,
    WOOD,
  );
  stem(
    layer,
    [
      [27, 14],
      [36, 18],
      [46, 12],
      [55, 0],
    ],
    2,
  );
  stem(
    layer,
    [
      [25, 46],
      [38, 42],
      [36, 30],
      [24, 26],
    ],
    1.8,
  );
  for (const [x, y] of [
    [36, 14],
    [46, 8],
    [34, 38],
    [20, 30],
  ])
    petal(layer, [x, y], [x + 5, y + 8], 3, PAD);
  layer.ellipse(14, 34, 5.6, 7, (_x, _y, u, v) => pick(FIRE, 0.4 + Math.hypot(u, v) * 1.6));
  stem(
    layer,
    [
      [25, 22],
      [20, 20],
      [14, 21],
      [14, 27],
    ],
    1.2,
    WOOD,
  );
  return finish(layer);
}

function firefly() {
  const canvas = new Canvas(7, 7);
  for (const [x, y, c] of [
    [3, 3, '#ffffff'],
    [2, 3, '#ffe27a'],
    [4, 3, '#ffe27a'],
    [3, 2, '#ffe27a'],
    [3, 4, '#ffe27a'],
    [1, 1, '#d6ffb0'],
    [5, 1, '#d6ffb0'],
  ])
    canvas.set(x, y, c);
  return canvas;
}

export const CANTIGA_ART = {
  'house-coral': flowerHouse(CORAL, 1),
  'house-sky': flowerHouse(SKY, 5),
  'house-cream': flowerHouse(PETAL, 9),
  'paper-lantern': paperLantern,
  'sky-lantern': skyLantern,
  lotus: lotus(false),
  'lotus-open': lotus(true),
  ...Object.fromEntries(
    BELL_RAMPS.flatMap((ramp, i) => [
      [`bell-${i}`, bell(ramp, false)],
      [`bell-${i}-lit`, bell(ramp, true)],
    ]),
  ),
  reeds,
  'water-lily': waterLily,
  ferry,
  boat,
  'fish-rack': fishRack,
  fish,
  'vine-post': vinePost,
  firefly,
};
