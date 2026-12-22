import { bezier, Layer } from '../layer.mjs';
import { box } from '../mine/props.mjs';
import { fractalNoise } from '../noise.mjs';
import { finish, pick, round } from '../roots/props.mjs';
import { INK } from '../world/palette.mjs';
import { GOLD, PAINTS, RED, SAIL, SALT, TEAL, WOOD } from './palette.mjs';

const planks =
  (ramp, base = 1) =>
  (x, y) =>
    pick(
      ramp,
      base +
        (Math.floor(y / 5) % 2) * 0.5 +
        (y % 5 === 0 ? 1.4 : 0) +
        (fractalNoise(x / 11, y) - 0.5) * 1.8,
    );

/** Casco de lado, encalhado, com faixa pintada e crosta de sal embaixo. */
function hull(layer, cx, top, base, half, paint, rise = 10) {
  for (let x = Math.ceil(cx - half); x <= cx + half; x++) {
    const u = (x - cx) / half;
    const edge = top - Math.abs(u) ** 2.4 * rise;
    const bottom = top + (base - top) * (1 - Math.abs(u) ** 3.2) ** 0.55;
    for (let y = Math.round(edge); y <= bottom; y++) {
      const k = (y - edge) / Math.max(1, base - edge);
      const crust = y > base - 5 - fractalNoise(x / 4, 3) * 7;
      layer.set(
        x,
        y,
        k < 0.09
          ? WOOD[0]
          : crust
            ? pick(SALT, 0.8 + u + (fractalNoise(x / 2, y / 2) - 0.5) * 2)
            : k < 0.36
              ? pick(paint, 1.3 + u * 0.9 + k * 2)
              : planks(WOOD, 1.2 + u * 0.8 + k)(x, y),
      );
    }
  }
}

const glass = (layer, x, y, r) => {
  layer.ellipse(x, y, r + 1.6, r + 1.6, GOLD[3]);
  layer.ellipse(x, y, r, r, (_x, _y, u, v) => GOLD[u + v < -0.4 ? 0 : u + v < 0.5 ? 1 : 2]);
};

/** Barco que virou casa: cabine com telhado, chaminé e varal. */
const house = (paint, seed) => () => {
  const layer = new Layer(132, 112);
  const lean = seed % 2 ? 1 : -1;
  const wall = [38, 92];
  box(layer, wall[0], 38, wall[1], 80, planks(SAIL, 1 + seed * 0.1));
  box(layer, 66 + lean * 30, 14, 74 + lean * 30, 36, (x) => pick(WOOD, 2 + (x % 7) / 4));
  layer.polygon(
    [
      [28, 42],
      [40, 20],
      [90, 20],
      [102, 42],
    ],
    (x, y) =>
      pick(
        PAINTS[paint],
        1 +
          ((x + (Math.floor(y / 5) % 2) * 4) % 8 === 0 ? 1.2 : 0) +
          (y % 5 === 0 ? 1 : 0) +
          (x - 60) / 45,
      ),
  );
  for (let x = 28; x < 102; x++) layer.set(x, 42, WOOD[1]).set(x, 43, WOOD[3]);
  // Porta e escotilhas.
  box(layer, 58, 54, 74, 82, planks(WOOD, 2));
  layer.ellipse(66, 54, 8, 7, (_x, y) => (y < 55 ? WOOD[2] : null));
  layer.set(70, 68, GOLD[0]).set(71, 68, GOLD[2]);
  glass(layer, 47, 58, 5);
  glass(layer, 84, 58, 5);
  hull(layer, 65, 78, 108, 62, PAINTS[paint], 13);
  glass(layer, 34, 90, 3.4);
  glass(layer, 98, 90, 3.4);
  // Bandeirinhas.
  layer.stroke(bezier([4, 62], [16, 44], [28, 40], [38, 34]), () => 0.8, WOOD[3]);
  for (const [i, t] of [0.2, 0.45, 0.7, 0.92].entries()) {
    const [x, y] = bezier([4, 62], [16, 44], [28, 40], [38, 34])(t);
    layer.polygon(
      [
        [x - 3, y],
        [x + 4, y],
        [x, y + 7],
      ],
      [RED[1], GOLD[1], TEAL[1], SAIL[0]][i],
    );
  }
  return finish(layer);
};

/** A Esperança, o barco da capitã, com a vela remendada. */
function ship() {
  const layer = new Layer(236, 208);
  box(layer, 114, 6, 121, 150, planks(WOOD, 1));
  layer.stroke(
    (t) => [56 + t * 124, 24 - Math.sin(t * Math.PI) * 5],
    () => 2.6,
    (_t, u) => pick(WOOD, 1 + u),
  );
  // Vela.
  for (let y = 27; y < 122; y++) {
    const k = (y - 27) / 95;
    const half = 56 + Math.sin(k * Math.PI) * 9;
    for (let x = Math.round(118 - half); x <= 118 + half; x++) {
      const u = (x - 118) / half;
      const scallop = y > 112 + Math.cos(u * 9) * 5;
      if (scallop) continue;
      const fold = Math.sin(u * 8 + k * 2) * 0.6;
      const stripe = Math.floor((u + 1) * 3.5) % 2;
      layer.set(
        x,
        y,
        pick(
          stripe ? SAIL : ['#ffd8cf', '#f7a9a2', '#d97b8c', '#a3587c'],
          0.8 + fold + u * 0.6 + k * 0.6,
        ),
      );
    }
  }
  // Remendos e o desenho de uma gota.
  for (const [x, y, ramp] of [
    [76, 50, TEAL],
    [152, 88, GOLD],
  ])
    box(layer, x, y, x + 15, y + 13, (px, py) =>
      px === x || px === x + 14 || py === y || py === y + 12
        ? (px + py) % 3
          ? ramp[3]
          : ramp[0]
        : ramp[1],
    );
  layer.polygon(
    [
      [118, 46],
      [133, 76],
      [118, 76],
      [103, 76],
    ],
    (x) => TEAL[x < 118 ? 1 : 2],
  );
  layer.ellipse(118, 78, 15, 13, (_x, _y, u, v) => pick(TEAL, 1.3 + u + v * 0.8));
  layer.ellipse(112, 75, 3, 4, TEAL[0]);
  // Cabrestos.
  for (const side of [-1, 1])
    layer.stroke(
      (t) => [118 + side * (60 + t * 38), 28 + t * 116],
      () => 0.8,
      WOOD[3],
    );
  // Castelo da popa e casco.
  box(layer, 168, 116, 214, 152, planks(SAIL, 1.4));
  layer.polygon(
    [
      [162, 118],
      [170, 104],
      [214, 104],
      [222, 118],
    ],
    (x, y) => pick(RED, 1 + (y % 5 === 0 ? 1 : 0) + (x - 168) / 40),
  );
  glass(layer, 181, 133, 5.4);
  glass(layer, 201, 133, 5.4);
  hull(layer, 118, 152, 204, 114, TEAL, 22);
  for (const x of [52, 84, 118, 152, 184]) glass(layer, x, 180, 4);
  box(layer, 20, 140, 216, 143, (x) => (x % 12 < 3 ? null : WOOD[1]));
  for (let x = 24; x < 214; x += 12) box(layer, x, 140, x + 3, 154, WOOD[2]);
  // Carranca: uma gaivota de madeira.
  layer.ellipse(12, 128, 8, 6, round(SAIL, 1));
  layer.polygon(
    [
      [6, 127],
      [-1, 131],
      [6, 132],
    ],
    GOLD[2],
  );
  layer.set(9, 126, INK).set(10, 126, INK);
  return finish(layer);
}

function rowboat() {
  const layer = new Layer(76, 38);
  layer.ellipse(38, 14, 34, 9, (_x, _y, u, v) =>
    Math.hypot(u, v) > 0.82 ? WOOD[0] : pick(WOOD, 3 + v),
  );
  for (const x of [22, 46]) box(layer, x, 9, x + 7, 20, planks(WOOD, 0.8));
  for (let x = 4; x < 73; x++) {
    const u = (x - 38) / 34;
    const lip = 14 + Math.sqrt(Math.max(0, 1 - u * u)) * 9;
    for (let y = Math.round(lip); y < 14 + (1 - u ** 4) * 21; y++)
      layer.set(x, y, y < lip + 4 ? pick(RED, 1.4 + u) : planks(WOOD, 1.4 + u)(x, y));
  }
  layer.stroke(
    (t) => [12 + t * 58, 5 + t * 14],
    () => 1.3,
    WOOD[1],
  );
  return finish(layer);
}

/** Barco de areia: quilhas largas e vela triangular. */
function sandBoat() {
  const layer = new Layer(128, 122);
  box(layer, 58, 4, 62, 92, planks(WOOD, 1));
  layer.polygon(
    [
      [64, 8],
      [116, 78],
      [64, 84],
    ],
    (x, y) =>
      pick(
        Math.floor((y + x * 0.3) / 14) % 2 ? GOLD : SAIL,
        0.9 + Math.sin(x / 9) * 0.5 + (x - 64) / 50,
      ),
  );
  layer.polygon(
    [
      [56, 20],
      [56, 80],
      [22, 76],
    ],
    (x) => pick(SAIL, 1.2 + (56 - x) / 24),
  );
  hull(layer, 62, 88, 112, 50, GOLD, 9);
  layer.stroke(
    bezier([4, 112], [30, 121], [90, 121], [124, 108]),
    () => 2.6,
    (_t, u) => pick(WOOD, 1.4 + u),
  );
  layer.polygon(
    [
      [60, 2],
      [60, 10],
      [44, 6],
    ],
    RED[1],
  );
  return finish(layer);
}

function pole() {
  const layer = new Layer(30, 66);
  box(layer, 13, 8, 17, 64, planks(WOOD, 1));
  box(layer, 6, 8, 24, 11, WOOD[1]);
  for (const [x, ramp] of [
    [7, RED],
    [22, TEAL],
  ]) {
    layer.set(x, 11, INK).set(x, 12, INK);
    layer.ellipse(x + 0.5, 18, 5, 6, (_x, _y, u, v) =>
      Math.abs(v) > 0.8
        ? ramp[3]
        : pick([GOLD[0], ramp[0], ramp[1], ramp[2]], Math.hypot(u, v) * 3),
    );
  }
  layer.ellipse(15, 62, 9, 3, round(SALT, 3));
  return finish(layer);
}

function net() {
  const layer = new Layer(66, 44);
  for (const x of [5, 58]) box(layer, x, 4, x + 4, 42, planks(WOOD, 1));
  for (let y = 7; y < 35; y++)
    for (let x = 9; x < 58; x++) {
      const drop = y - Math.sin(((x - 9) / 49) * Math.PI) * 7;
      if (
        drop > 1 &&
        drop < 24 &&
        ((x + Math.round(drop)) % 7 === 0 || (x - Math.round(drop) + 70) % 7 === 0)
      )
        layer.set(x, y, SAIL[3]);
    }
  for (const [x, y] of [
    [20, 26],
    [40, 22],
  ])
    layer.ellipse(x, y, 5, 2.6, round(TEAL, x)).polygon(
      [
        [x + 4, y],
        [x + 9, y - 3],
        [x + 9, y + 3],
      ],
      TEAL[2],
    );
  return finish(layer);
}

function barrels() {
  const layer = new Layer(48, 42);
  for (const [x, y] of [
    [32, 24],
    [13, 27],
  ]) {
    layer.ellipse(x, y, 11, 14, (px, py, u) =>
      Math.abs(py - y) === 7 ? GOLD[3] : pick(WOOD, 1.3 + u * 1.4 + (px % 5 === 0 ? 0.8 : 0)),
    );
    layer.ellipse(x, y - 11, 8.5, 3.4, TEAL[2]);
  }
  return finish(layer);
}

function saltPile() {
  const layer = new Layer(64, 42);
  for (const [x, r, h] of [
    [18, 16, 22],
    [46, 15, 18],
    [32, 20, 34],
  ])
    layer.polygon(
      [
        [x - r, 40],
        [x - r * 0.3, 40 - h * 0.8],
        [x + 1, 40 - h],
        [x + r * 0.4, 40 - h * 0.7],
        [x + r, 40],
      ],
      (px, py) => pick(SALT, 1.7 + ((px - x) / r) * 1.8 + (fractalNoise(px / 4, py / 3) - 0.5) * 2),
    );
  box(layer, 44, 8, 46, 38, WOOD[2]);
  layer.ellipse(45, 9, 4, 5, SAIL[3]);
  return finish(layer);
}

/** Ossada de um peixe enorme, para lembrar quanta água havia aqui. */
function whale() {
  const layer = new Layer(150, 66);
  const spine = bezier([10, 46], [46, 30], [100, 34], [142, 52]);
  for (let i = 1; i < 11; i++) {
    const [x, y] = spine(i / 13);
    const tall = 32 * Math.sin((i / 12) * Math.PI) + 6;
    layer.stroke(
      bezier([x, y], [x - 8, y - tall * 0.7], [x + 2, y - tall], [x + 11, y - tall * 0.72]),
      (t) => 2.6 - t * 1.5,
      (_t, u) => pick(SAIL, 0.8 + u),
    );
  }
  layer.stroke(
    spine,
    (t) => 4 - t * 2,
    (t, u) => pick(SAIL, 0.9 + u + (Math.floor(t * 26) % 2 ? 0.7 : 0)),
  );
  layer.ellipse(20, 46, 18, 13, round(SAIL, 2));
  layer.ellipse(17, 42, 4, 4, INK);
  layer.stroke(bezier([4, 51], [12, 56], [22, 56], [34, 52]), () => 1, INK);
  layer.ellipse(74, 61, 62, 4, round(SALT, 5));
  return finish(layer);
}

const TREASURE_ART = {
  sino: () => {
    const layer = new Layer(34, 38);
    layer.ellipse(17, 5, 4, 4, (_x, _y, u, v) => (Math.hypot(u, v) > 0.5 ? GOLD[2] : null));
    layer.polygon(
      [
        [12, 8],
        [22, 8],
        [26, 24],
        [31, 31],
        [3, 31],
        [8, 24],
      ],
      (x, y) => pick(GOLD, 1 + (x - 12) / 9 + (y > 27 ? 0.8 : 0)),
    );
    layer.ellipse(17, 33, 3.6, 3.6, GOLD[3]);
    return finish(layer);
  },
  lanterna: () => {
    const layer = new Layer(30, 42);
    layer.stroke(bezier([8, 11], [8, 1], [22, 1], [22, 11]), () => 1.2, WOOD[2]);
    box(layer, 6, 10, 24, 14, WOOD[1]);
    layer.ellipse(15, 24, 8.5, 11, (_x, _y, u, v) => pick(GOLD, Math.hypot(u, v) * 2.4));
    for (const x of [6, 14, 22]) box(layer, x, 14, x + 2, 34, WOOD[2]);
    box(layer, 5, 33, 25, 38, WOOD[2]);
    return finish(layer);
  },
  leme: () => {
    const layer = new Layer(42, 42);
    for (let i = 0; i < 8; i++) {
      const [c, s] = [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)];
      layer.stroke(
        (t) => [21 + c * t * 18, 21 + s * t * 18],
        () => 1.5,
        (t) => (t > 0.76 ? WOOD[0] : WOOD[2]),
      );
    }
    layer.ellipse(21, 21, 14, 14, (_x, _y, u, v) =>
      Math.hypot(u, v) > 0.72 ? pick(WOOD, 1 + u + v) : null,
    );
    layer.ellipse(21, 21, 4, 4, (_x, _y, u, v) => pick(GOLD, 1.4 + u + v));
    return finish(layer);
  },
};

export const OASIS_ART = {
  ship,
  'house-red': house('red', 1),
  'house-teal': house('teal', 2),
  'house-gold': house('gold', 3),
  'house-violet': house('violet', 4),
  rowboat,
  'sand-boat': sandBoat,
  pole,
  net,
  barrels,
  'salt-pile': saltPile,
  whale,
  ...TREASURE_ART,
};
