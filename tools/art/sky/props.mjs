import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { finish, pick, round } from '../roots/props.mjs';
import { sheet } from '../sea/creatures.mjs';
import { INK } from '../world/palette.mjs';
import { CLOTH, GOLD, IRON, KITES, ROCK, TURF, WOOD } from './palette.mjs';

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
const stone = (base) => (x, y) =>
  pick(
    ROCK,
    base +
      (y % 9 === 0 || (x + (Math.floor(y / 9) % 2) * 7) % 14 === 0 ? 1.2 : 0) +
      (fractalNoise(x / 7, y / 6) - 0.5) * 1.3,
  );
const plank = (base) => (x, y) =>
  pick(WOOD, base + (x % 8 < 1 ? 1.3 : 0) + (fractalNoise(x / 3, y / 16) - 0.5) * 1.4);
const lit = (layer, x, y, rx, ry) =>
  layer
    .ellipse(x, y, rx + 2, ry + 2, WOOD[3])
    .ellipse(x, y, rx, ry, (_x, _y, u, v) => pick(GOLD, Math.hypot(u, v) * 1.9));

/** Pipa de papel. O rabo balança com `sway`. */
function drawKite(layer, x, y, size, ramp, sway = 0) {
  layer.stroke(
    bezier(
      [x, y + size],
      [x + sway, y + size * 1.5],
      [x - sway, y + size * 1.9],
      [x + sway * 1.4, y + size * 2.4],
    ),
    () => 0.8,
    ramp[2],
  );
  for (const k of [1.4, 1.8, 2.2])
    layer.ellipse(x + sway * (k - 1.4), y + size * k, 1.8, 1.2, ramp[0]);
  layer.polygon(
    [
      [x, y - size],
      [x + size * 0.74, y - size * 0.1],
      [x, y + size],
      [x - size * 0.74, y - size * 0.1],
    ],
    (px, py) => ramp[px < x === py < y - size * 0.1 ? 0 : 1],
  );
  layer.stroke(
    (t) => [x, y - size + t * size * 2],
    () => 0.6,
    ramp[2],
  );
}

/** O salão do Conselho: três cadeiras altas e um vento que nunca para. */
function council() {
  const layer = new Layer(300, 214);
  layer.ellipse(150, 200, 144, 13, stone(2.6));
  for (const [x, tall] of [
    [38, 118],
    [262, 118],
    [84, 150],
    [216, 150],
  ]) {
    rect(layer, x - 11, 204 - tall, x + 11, 204, (px, py) =>
      pick(ROCK, 1 + (px - x + 11) / 9 + (fractalNoise(px / 3, py / 20) - 0.5)),
    );
    rect(layer, x - 15, 204 - tall - 7, x + 15, 204 - tall + 3, stone(0.8));
    layer.ellipse(x, 204 - tall - 14, 8, 8, round(GOLD, 1));
  }
  rect(layer, 62, 92, 238, 200, stone(1.7));
  layer.polygon(
    [
      [46, 96],
      [150, 26],
      [254, 96],
    ],
    (x, y) =>
      pick(
        TURF,
        2 + (Math.floor((y + Math.abs(x - 150) * 0.5) / 7) % 2 ? 0.9 : 0) + (x - 46) / 200,
      ),
  );
  layer.ellipse(150, 74, 15, 15, (_x, _y, u, v) =>
    Math.hypot(u, v) > 0.72 ? GOLD[1] : pick(IRON, 1 + u + v),
  );
  // Uma balança, com o raio no meio.
  layer.polygon(
    [
      [152, 62],
      [144, 76],
      [150, 76],
      [147, 87],
      [157, 72],
      [151, 72],
    ],
    '#ffffff',
  );
  for (const [x, tall] of [
    [100, 62],
    [150, 78],
    [200, 62],
  ]) {
    rect(layer, x - 17, 196 - tall, x + 17, 198, plank(2));
    layer.ellipse(x, 196 - tall, 17, 12, plank(1.4));
    layer.ellipse(x, 170, 11, 15, (_x, _y, u, v) =>
      pick(['#c86a80', '#94405c', '#602844'], 1 + u + v),
    );
  }
  for (const x of [68, 232]) lit(layer, x, 128, 5, 9);
  return finish(layer);
}

function windHouse() {
  const layer = new Layer(118, 122);
  rect(layer, 20, 54, 98, 116, stone(1.2));
  layer.polygon(
    [
      [8, 60],
      [30, 22],
      [88, 22],
      [110, 60],
    ],
    (x, y) =>
      pick(
        ['#c8b0e8', '#9078c4', '#64529a', '#443a72'],
        0.8 + (y % 8 < 1 ? 1.4 : 0) + (x - 8) / 70 + ((x + Math.floor(y / 8) * 5) % 11 < 1 ? 1 : 0),
      ),
  );
  rect(layer, 74, 6, 86, 34, stone(1.8));
  rect(layer, 50, 82, 68, 116, plank(2));
  layer.ellipse(59, 82, 9, 8, plank(1.6));
  lit(layer, 34, 78, 6, 7);
  lit(layer, 84, 78, 6, 7);
  drawKite(layer, 24, 26, 9, KITES[1], 3);
  return finish(layer);
}

/** O Ninho de Pipa: um galpão redondo, com pipas penduradas em tudo. */
function nest() {
  const layer = new Layer(196, 168);
  layer.ellipse(98, 126, 78, 36, plank(2.4));
  layer.ellipse(98, 104, 78, 34, (x, y, u, v) =>
    pick(
      WOOD,
      1.4 + u * 0.8 + v + ((x * 2 + y) % 17 < 3 ? 1.4 : 0) + ((x * 2 - y) % 19 < 3 ? -1 : 0),
    ),
  );
  layer.polygon(
    [
      [16, 98],
      [98, 14],
      [180, 98],
    ],
    (x, y) =>
      pick(
        CLOTH,
        Math.floor((Math.atan2(y - 6, x - 98) * 9) / Math.PI) % 2
          ? 0.6
          : 1.8 + (fractalNoise(x / 9, y / 9) - 0.5),
      ),
  );
  layer.ellipse(98, 98, 82, 10, (x) => pick(CLOTH, x % 16 < 8 ? 1 : 2));
  layer.ellipse(98, 134, 18, 25, (_x, y, u, v) =>
    y > 158 ? null : Math.hypot(u, v) > 0.84 ? WOOD[3] : pick(GOLD, 1.4 + v),
  );
  for (const [i, [x, y, size]] of [
    [30, 40, 13],
    [166, 38, 15],
    [58, 22, 10],
    [136, 20, 9],
  ].entries())
    drawKite(layer, x, y, size, KITES[i], i % 2 ? 4 : -4);
  layer.stroke(
    (t) => [98, 16 - t * 14],
    () => 1.6,
    IRON[1],
  );
  return finish(layer);
}

function letterBox() {
  const layer = new Layer(54, 52, { top: 10 });
  rect(layer, 6, 18, 48, 48, plank(1.7));
  layer.polygon(
    [
      [3, 20],
      [10, 8],
      [44, 8],
      [51, 20],
    ],
    plank(1),
  );
  for (const [x, y, lean] of [
    [15, 9, -3],
    [24, 5, 2],
    [34, 8, 4],
  ])
    layer.polygon(
      [
        [x - 6 + lean, y - 4],
        [x + 5 + lean, y - 5],
        [x + 6, y + 6],
        [x - 5, y + 6],
      ],
      (px, py) => (py % 3 === 0 ? '#d8c8b8' : '#fffaf0'),
    );
  rect(layer, 6, 28, 48, 31, IRON[2]);
  layer.ellipse(27, 33, 4, 4.5, GOLD[1]).set(27, 33, INK).set(27, 34, INK);
  return finish(layer);
}

function kiteRack() {
  const layer = new Layer(70, 74);
  for (const x of [8, 62])
    layer.stroke(
      (t) => [x, 72 - t * 54],
      () => 2,
      plank(1.6),
    );
  layer.stroke(
    (t) => [6 + t * 58, 20 + Math.sin(t * Math.PI) * 4],
    () => 1.2,
    WOOD[2],
  );
  for (const [i, x] of [18, 36, 53].entries())
    drawKite(layer, x, 33 + (i % 2) * 3, 11, KITES[(i + 1) % 4], i - 1);
  return finish(layer);
}

function vane() {
  const layer = new Layer(44, 88);
  layer.stroke(
    (t) => [22, 86 - t * 70],
    (t) => 2.6 - t,
    (_t, u) => pick(IRON, 1.6 + u),
  );
  layer.ellipse(22, 82, 9, 4, stone(2));
  layer.polygon(
    [
      [4, 24],
      [30, 24],
      [30, 18],
      [42, 27],
      [30, 36],
      [30, 30],
      [4, 30],
      [10, 27],
    ],
    (_x, y) => GOLD[y < 27 ? 1 : 2],
  );
  layer.ellipse(22, 12, 4, 4, GOLD[0]);
  return finish(layer);
}

function mooring() {
  const layer = new Layer(38, 44);
  layer.ellipse(19, 38, 15, 5, stone(2.6));
  rect(layer, 11, 12, 27, 38, (x, y) => pick(IRON, 1 + (x - 11) / 7 + (y % 9 < 2 ? -0.8 : 0)));
  layer.ellipse(19, 11, 11, 6, (_x, _y, u, v) => pick(IRON, 1 + u + v));
  layer.ellipse(19, 26, 13, 6, (_x, _y, u, v) =>
    Math.hypot(u, v) > 0.6 ? pick(IRON, 2 + u) : null,
  );
  return finish(layer);
}

function windLamp() {
  const layer = new Layer(26, 62);
  layer.stroke(
    (t) => [13, 60 - t * 36],
    () => 2,
    (_t, u) => pick(IRON, 2 + u),
  );
  layer.ellipse(13, 17, 10, 12, (_x, _y, u, v) =>
    Math.hypot(u, v) > 0.8
      ? IRON[3]
      : ['#ffffff', '#e8fbff', '#9fe8ff', '#5aa8f0'][
          Math.min(3, Math.floor(Math.hypot(u, v + 0.1) * 4))
        ],
  );
  rect(layer, 6, 4, 20, 8, IRON[2]);
  return finish(layer);
}

/** A balsa de pipas que sobe de Brasaforte. */
function kiteBoat() {
  const layer = new Layer(132, 150);
  for (const [i, [x, y, size]] of [
    [36, 34, 20],
    [92, 30, 22],
    [64, 22, 18],
  ].entries()) {
    layer.stroke(
      (t) => [x + (66 - x) * t * 0.7, y + size + t * (104 - y - size)],
      () => 0.8,
      WOOD[3],
    );
    drawKite(layer, x, y, size, KITES[i], i % 2 ? 5 : -5);
  }
  layer.polygon(
    [
      [10, 104],
      [122, 104],
      [104, 144],
      [28, 144],
    ],
    (x, y) => pick(WOOD, 1.4 + (y % 9 < 1 ? 1.5 : 0) + (fractalNoise(x / 14, y / 3) - 0.5) * 1.3),
  );
  layer.ellipse(66, 104, 56, 8, (_x, _y, u, v) => (Math.hypot(u, v) > 0.86 ? WOOD[0] : WOOD[3]));
  return finish(layer);
}

const beiraHouse = (isBroken) => () => {
  const layer = new Layer(94, 98);
  rect(layer, 16, 48, 78, 92, stone(1.4));
  if (isBroken) {
    layer.polygon(
      [
        [14, 48],
        [80, 48],
        [80, 66],
        [62, 54],
        [50, 72],
        [34, 56],
        [22, 70],
      ],
      ROCK[5],
    );
    for (const [x, y, lean] of [
      [28, 44, 15],
      [56, 40, -12],
    ])
      layer.stroke(
        (t) => [x + lean * t, y + 12 - t * 32],
        () => 2.4,
        plank(2),
      );
    for (let i = 0; i < 7; i++) layer.ellipse(14 + i * 11, 91 - (i % 3) * 3, 6, 4, stone(2));
    return finish(layer);
  }
  layer.polygon(
    [
      [6, 54],
      [47, 12],
      [88, 54],
    ],
    (x, y) =>
      pick(
        ['#ffc89a', '#e0866c', '#a85460', '#74395a'],
        0.8 + (y % 7 < 1 ? 1.4 : 0) + (x - 6) / 60,
      ),
  );
  rect(layer, 40, 64, 55, 92, plank(2));
  lit(layer, 27, 66, 5, 6);
  lit(layer, 67, 66, 5, 6);
  return finish(layer);
};

/** Beira inteira, vista de longe, despencando. */
function beiraChunk() {
  const layer = new Layer(220, 190);
  layer.polygon(
    [
      [12, 84],
      [208, 84],
      [180, 122],
      [150, 136],
      [124, 184],
      [104, 146],
      [74, 158],
      [54, 124],
      [28, 112],
    ],
    (x, y) => pick(ROCK, 1.6 + (y - 84) / 34 + (fractalNoise(x / 7, y / 12) - 0.5) * 2.2),
  );
  layer.ellipse(110, 82, 100, 16, (x, y) =>
    pick(TURF, 1.2 + (fractalNoise(x / 7, y / 4) - 0.5) * 2),
  );
  for (const [i, x] of [38, 74, 112, 150, 184].entries()) {
    const y = 78 - (i % 2) * 7;
    rect(layer, x - 13, y - 20, x + 13, y, stone(1));
    layer.polygon(
      [
        [x - 18, y - 18],
        [x, y - 38],
        [x + 18, y - 18],
      ],
      (px) => pick(['#ffc89a', '#e0866c', '#a85460'], 0.6 + (px - x + 18) / 18),
    );
    layer.ellipse(x, y - 10, 3, 4, GOLD[0]);
  }
  for (const side of [-1, 1])
    layer.stroke(
      bezier(
        [110 + side * 88, 84],
        [110 + side * 98, 60],
        [110 + side * 86, 40],
        [110 + side * 100, 12],
      ),
      () => 2.4,
      (t) => IRON[Math.floor(t * 16) % 2 ? 1 : 3],
    );
  return finish(layer);
}

function letter() {
  const layer = new Layer(30, 24);
  layer.polygon(
    [
      [2, 6],
      [26, 2],
      [28, 18],
      [4, 22],
    ],
    (x, y) =>
      y % 4 === 1 && x > 6 && x < 22
        ? '#8c6a5c'
        : pick(['#fff0d0', '#e8cf9c', '#c0a070'], fractalNoise(x / 5, y / 5) * 2),
  );
  return finish(layer);
}

export const SKY_ART = {
  council,
  'wind-house': windHouse,
  nest,
  'letter-box': letterBox,
  'kite-rack': kiteRack,
  vane,
  mooring,
  'wind-lamp': windLamp,
  'kite-boat': kiteBoat,
  'beira-house': beiraHouse(false),
  'beira-broken': beiraHouse(true),
  'beira-chunk': beiraChunk,
  letter,
  kites: () => sheet(30, 48, 4, (layer, frame) => drawKite(layer, 15, 15, 12, KITES[frame], 4)),
};
