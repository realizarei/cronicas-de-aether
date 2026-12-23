import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { finish, pick, round } from '../roots/props.mjs';
import { INK } from '../world/palette.mjs';
import { COPPER, GLASS, GOLD, IRON, LAVA, STONE } from './palette.mjs';

const plate = (base) => (x, y) =>
  pick(
    IRON,
    base +
      (x % 16 < 1 || y % 14 < 1 ? 1.6 : 0) +
      (x % 16 === 3 && y % 14 === 3 ? -1.6 : 0) +
      (fractalNoise(x / 11, y / 5) - 0.5) * 1.1,
  );
const brick = (base) => (x, y) =>
  pick(
    STONE,
    base +
      (y % 8 === 0 || (x + (Math.floor(y / 8) % 2) * 6) % 12 === 0 ? 1.4 : 0) +
      (fractalNoise(x / 7, y / 6) - 0.5) * 1.3,
  );
const fire = (_x, _y, u, v) => LAVA[Math.min(4, Math.floor(Math.hypot(u, v) * 4.6))];
const rect = (layer, x0, y0, x1, y1, color) =>
  layer.polygon(
    [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    color,
  );

/** A forja que é a cidade inteira: uma bocarra de fogo entre duas chaminés. */
function greatForge() {
  const layer = new Layer(320, 250);
  for (const [x, tall] of [
    [34, 200],
    [286, 214],
    [84, 150],
    [236, 160],
  ]) {
    rect(layer, x - 17, 246 - tall, x + 17, 246, plate(2.6));
    rect(layer, x - 21, 246 - tall - 8, x + 21, 246 - tall + 5, (px) =>
      pick(COPPER, 1 + (px - x + 21) / 14),
    );
    layer.ellipse(x, 246 - tall - 8, 15, 4, LAVA[3]);
  }
  layer.polygon(
    [
      [24, 246],
      [40, 118],
      [94, 72],
      [226, 72],
      [280, 118],
      [296, 246],
    ],
    plate(2.2),
  );
  layer.polygon(
    [
      [86, 78],
      [160, 28],
      [234, 78],
    ],
    (x, y) => pick(COPPER, 1.2 + (x - 86) / 70 + (y % 9 === 0 ? 1.2 : 0)),
  );
  layer.ellipse(160, 200, 76, 74, (x, y, u, v) =>
    y > 246
      ? null
      : Math.hypot(u, v) > 0.88
        ? pick(GOLD, 1.4 + u + v)
        : pick(LAVA, Math.hypot(u, v + 0.1) * 3.6 + fractalNoise(x / 9, y / 13) * 1.8 - 0.5),
  );
  for (let i = -3; i <= 3; i++)
    layer.polygon(
      [
        [160 + i * 19 - 7, 138 + Math.abs(i) * 6],
        [160 + i * 19 + 7, 138 + Math.abs(i) * 6],
        [160 + i * 19, 160 + Math.abs(i) * 5],
      ],
      (x) => pick(IRON, 1 + (x - 152 - i * 19) / 5),
    );
  for (const x of [106, 214])
    layer.ellipse(x, 104, 15, 15, (_x, _y, u, v) =>
      Math.hypot(u, v) > 0.74 ? pick(GOLD, 1.6 + u + v) : fire(0, 0, u, v),
    );
  rect(layer, 60, 236, 260, 248, (x) => pick(IRON, 3 + (x % 9 === 0 ? 1.4 : 0)));
  return finish(layer);
}

/** Fechada há cem anos, com a porta arranhada. */
function oldForge() {
  const layer = new Layer(196, 158, { top: 10 });
  layer.polygon(
    [
      [14, 154],
      [20, 66],
      [176, 66],
      [182, 154],
    ],
    brick(1.8),
  );
  layer.polygon(
    [
      [4, 72],
      [48, 18],
      [148, 18],
      [192, 72],
    ],
    (x, y) =>
      pick(
        IRON,
        3 +
          (y % 10 < 1 ? 1.4 : 0) +
          (x % 19 < 1 ? 1 : 0) +
          (fractalNoise(x / 9, y / 6) - 0.5) * 1.6,
      ),
  );
  rect(layer, 128, 0, 154, 50, brick(2.4));
  layer.ellipse(98, 112, 36, 42, (_x, _y, u, v) =>
    Math.hypot(u, v) > 0.86 ? STONE[Math.hypot(u, v) > 0.93 ? 4 : 1] : null,
  );
  rect(layer, 68, 104, 128, 154, (x, y) =>
    pick(COPPER, 2.4 + (x % 15 < 1 ? 1.6 : 0) + (fractalNoise(x / 3, y / 24) > 0.66 ? -1.4 : 0)),
  );
  layer.ellipse(98, 104, 30, 32, (x, y) =>
    y > 106 ? null : pick(COPPER, 2.4 + (x % 15 < 1 ? 1.6 : 0)),
  );
  for (let i = 0; i < 4; i++)
    layer.stroke(
      (t) => [82 + i * 6 + t * 5, 128 + t * 20],
      () => 1.1,
      '#ffd9b0',
    );
  layer.ellipse(98, 88, 9, 9, (_x, _y, u, v) => (Math.hypot(u, v) > 0.6 ? GOLD[2] : IRON[5]));
  return finish(layer);
}

function ironHouse() {
  const layer = new Layer(142, 132);
  layer.polygon(
    [
      [12, 128],
      [16, 58],
      [126, 58],
      [130, 128],
    ],
    plate(2.2),
  );
  layer.ellipse(71, 60, 66, 42, (x, y, u, v) =>
    y > 62 ? null : pick(COPPER, 1.4 + u * 1.2 + v + (x % 18 < 1 ? 1.3 : 0)),
  );
  rect(layer, 102, 6, 118, 46, plate(3));
  rect(layer, 54, 82, 86, 128, (x, y) =>
    pick(COPPER, 2.6 + (x - 54) / 24 + (y % 11 === 0 ? 1 : 0)),
  );
  layer.ellipse(70, 84, 16, 13, (_x, y) => (y > 85 ? null : COPPER[3]));
  for (const x of [32, 108])
    layer.ellipse(x, 88, 11, 11, (_x, _y, u, v) =>
      Math.hypot(u, v) > 0.76
        ? GOLD[2]
        : Math.abs(u) < 0.1 || Math.abs(v) < 0.1
          ? IRON[5]
          : LAVA[1],
    );
  layer.set(80, 106, GOLD[0]).set(81, 106, GOLD[0]);
  return finish(layer);
}

function smithStall() {
  const layer = new Layer(120, 92);
  for (const x of [12, 108]) rect(layer, x - 3, 24, x + 3, 88, plate(2.4));
  layer.polygon(
    [
      [2, 30],
      [16, 8],
      [104, 8],
      [118, 30],
    ],
    (x) => (Math.floor(x / 12) % 2 ? LAVA[4] : IRON[4]),
  );
  rect(layer, 6, 58, 114, 88, plate(2.8));
  rect(layer, 4, 54, 116, 60, GOLD[2]);
  for (const [x, tall] of [
    [26, 24],
    [42, 28],
    [58, 22],
  ]) {
    rect(layer, x - 2, 54 - tall, x + 2, 50, (px) => IRON[px < x ? 0 : 2]);
    rect(layer, x - 5, 48, x + 5, 51, GOLD[1]);
  }
  layer
    .ellipse(86, 46, 13, 12, (_x, _y, u, v) => pick(COPPER, 1 + u + v))
    .ellipse(86, 46, 4, 4, GOLD[1]);
  return finish(layer);
}

function fireBowl() {
  const layer = new Layer(40, 66);
  rect(layer, 17, 34, 23, 62, plate(2.6));
  layer.ellipse(20, 62, 11, 3.4, IRON[4]);
  for (const [dx, tall, tone] of [
    [0, 28, 3],
    [-5, 19, 2],
    [5, 20, 2],
    [0, 14, 0],
  ])
    layer.stroke(
      (t) => [20 + dx + Math.sin(t * 4) * 3 * t, 30 - t * tall],
      (t) => 6 * (1 - t),
      LAVA[tone],
    );
  layer.ellipse(20, 32, 15, 7, (_x, y, u, v) => (y < 31 ? null : pick(IRON, 1.6 + u + v)));
  return finish(layer);
}

function gear() {
  const layer = new Layer(60, 60);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    layer.ellipse(30 + Math.cos(a) * 23, 30 + Math.sin(a) * 23, 6, 6, (_x, _y, u, v) =>
      pick(GOLD, 1.8 + u + v),
    );
  }
  layer.ellipse(30, 30, 22, 22, (_x, _y, u, v) =>
    pick(GOLD, 1.6 + u + v + (Math.abs(Math.hypot(u, v) - 0.66) < 0.05 ? 1.4 : 0)),
  );
  layer.ellipse(30, 30, 7, 7, IRON[5]);
  return finish(layer);
}

/** Cada morto tem um sino de vidro, com as próprias cinzas. */
const bell = (isEmpty) => () => {
  const layer = new Layer(40, 62);
  layer.polygon(
    [
      [16, 60],
      [24, 60],
      [22, 30],
      [18, 30],
    ],
    plate(2.8),
  );
  layer.stroke(bezier([20, 34], [6, 28], [8, 6], [20, 5]), () => 1.6, GOLD[2]);
  layer.ellipse(20, 26, 12, 15, (_x, _y, u, v) =>
    Math.hypot(u, v) > 0.86
      ? GLASS[2]
      : u < -0.4 && v < 0
        ? GLASS[0]
        : !isEmpty && v > 0.1 + Math.sin(u * 5) * 0.1
          ? pick(['#d8ccd4', '#a294a4', '#6f6276'], 0.8 + u + v)
          : isEmpty
            ? GLASS[4]
            : GLASS[3],
  );
  layer.ellipse(20, 41, 13, 3, GOLD[1]);
  if (!isEmpty) layer.set(17, 34, LAVA[2]).set(23, 36, LAVA[1]);
  return finish(layer);
};

/** O muro que cai de tanta alegria. */
const wall = (isDown) => () => {
  const layer = new Layer(66, 74);
  if (!isDown) rect(layer, 8, 10, 58, 72, brick(1.6));
  else
    for (let i = 0; i < 22; i++) {
      const [x, y, s] = [
        8 + ((i * 17) % 50),
        68 - ((i * 7) % 22) * (1 - Math.abs(((i * 17) % 50) - 25) / 40),
        5 + (i % 3) * 2,
      ];
      layer.polygon(
        [
          [x - s, y],
          [x, y - s * 0.8],
          [x + s, y],
          [x, y + s * 0.6],
        ],
        (px) => pick(STONE, 1.4 + (px - x) / s + (i % 3) * 0.4),
      );
    }
  return finish(layer);
};

function bone() {
  const layer = new Layer(26, 14);
  layer.stroke(
    (t) => [6 + t * 14, 7],
    () => 2,
    '#fff6e2',
  );
  for (const [x, y] of [
    [5, 4],
    [5, 10],
    [21, 4],
    [21, 10],
  ])
    layer.ellipse(x, y, 3.2, 3, '#fff6e2');
  return finish(layer);
}

function bed(ramp) {
  return () => {
    const layer = new Layer(66, 92);
    rect(layer, 4, 6, 62, 88, plate(2.8));
    rect(layer, 9, 12, 57, 84, '#efe6da');
    layer.ellipse(33, 24, 17, 9, (_x, _y, u, v) =>
      pick(['#ffffff', '#e6dcec', '#bfb2cc'], 0.8 + u + v),
    );
    // Esticada, sem uma dobra.
    rect(layer, 9, 40, 57, 84, (x, y) => (y < 45 ? ramp[0] : pick(ramp, 1.2 + (x - 9) / 40)));
    return finish(layer);
  };
}

/** O quarto da hospedaria, à noite. */
function room() {
  const layer = new Layer(420, 250);
  rect(layer, 0, 0, 420, 84, plate(3.6));
  rect(layer, 0, 84, 420, 250, (x, y) =>
    pick(
      ['#8a6a62', '#6a4e52', '#4e3a46', '#382a38'],
      1.2 +
        (y % 17 < 1 ? 1.4 : 0) +
        ((x + Math.floor(y / 17) * 37) % 74 < 1 ? 1.2 : 0) +
        (fractalNoise(x / 26, y / 4) - 0.5),
    ),
  );
  rect(layer, 0, 82, 420, 87, IRON[6]);
  layer.ellipse(210, 42, 30, 30, (_x, _y, u, v) =>
    Math.hypot(u, v) > 0.86
      ? GOLD[2]
      : Math.abs(u) < 0.07 || Math.abs(v) < 0.07
        ? IRON[5]
        : pick(LAVA, 3 + v * 1.4 + Math.hypot(u, v)),
  );
  layer.ellipse(210, 178, 92, 40, (x, y, u, v) =>
    Math.hypot(u, v) > 0.9
      ? GOLD[3]
      : pick(['#8f3446', '#6d2640', '#4c1c36'], 0.8 + ((x + y) % 14 < 2 ? 1 : 0)),
  );
  return finish(layer);
}

function helmet(ramp) {
  return () => {
    const layer = new Layer(28, 28, { top: 10 });
    layer.ellipse(14, 14, 11, 12, round(ramp, 3, 0.8));
    rect(layer, 5, 13, 23, 16, INK);
    rect(layer, 13, 13, 15, 24, INK);
    layer.stroke(
      (t) => [14, 5 - t * 3],
      () => 3,
      LAVA[3],
    );
    return finish(layer);
  };
}

function loaf() {
  const layer = new Layer(34, 24);
  layer.ellipse(17, 14, 14, 8, (_x, _y, u, v) =>
    pick(['#ffe6b8', '#e8b070', '#b87848', '#7f4c3c'], 0.8 + u * 0.8 + v),
  );
  for (const x of [10, 17, 24])
    layer.stroke(
      (t) => [x - 2 + t * 4, 9 + t * 5],
      () => 1,
      '#fff6dc',
    );
  return finish(layer);
}

export const BRASA_ART = {
  'great-forge': greatForge,
  'old-forge': oldForge,
  'iron-house': ironHouse,
  'smith-stall': smithStall,
  'fire-bowl': fireBowl,
  gear,
  bell: bell(false),
  'bell-empty': bell(true),
  wall: wall(false),
  'wall-down': wall(true),
  bone,
  'bed-hers': bed(['#8fd0e8', '#4f94bc', '#336b94', '#254a6e']),
  'bed-yours': bed(['#e8a070', '#b8584c', '#863a48', '#5a2840']),
  room,
  helmet: helmet(IRON),
  loaf,
};
