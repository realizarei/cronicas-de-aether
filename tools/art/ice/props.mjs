import { bezier, Layer } from '../layer.mjs';
import { createRandom, fractalNoise } from '../noise.mjs';
import { finish, pick, round } from '../roots/props.mjs';
import { sheet } from '../sea/creatures.mjs';
import { INK } from '../world/palette.mjs';
import { DEEP, FLAME, FUR, ICE, PINE, SNOW, STEEL, STONE, TIMBER } from './palette.mjs';

const poly = (layer, points, color) => layer.polygon(points, color);
const rect = (layer, x0, y0, x1, y1, color) =>
  poly(
    layer,
    [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    color,
  );
const timber = (base) => (x, y) =>
  pick(TIMBER, base + (x % 9 < 1 ? 1.2 : 0) + (fractalNoise(x / 3, y / 18) - 0.5) * 1.4);
const block = (base) => (x, y) =>
  pick(
    ICE,
    base +
      (y % 12 === 0 || (x + (Math.floor(y / 12) % 2) * 9) % 18 === 0 ? 1.1 : 0) +
      (fractalNoise(x / 9, y / 8) - 0.5) * 1.6,
  );
const snowCap = (layer, points) =>
  poly(layer, points, (x, y) => pick(SNOW, 0.4 + (fractalNoise(x / 7, y / 4) - 0.4) * 2));
const lit = (layer, x, y, rx, ry) =>
  layer
    .ellipse(x, y, rx + 2, ry + 2, TIMBER[3])
    .ellipse(
      x,
      y,
      rx,
      ry,
      (_x, _y, u, v) => FLAME[Math.min(3, Math.floor(Math.hypot(u, v) * 2.8))],
    );

/** O salão da Jarl: quilha de navio virada, coberta de neve. */
function jarlHall() {
  const layer = new Layer(268, 184);
  rect(layer, 34, 104, 234, 178, block(1.7));
  poly(
    layer,
    [
      [10, 114],
      [54, 44],
      [134, 16],
      [214, 44],
      [258, 114],
    ],
    (x, y) =>
      pick(
        TIMBER,
        1 + (y % 10 < 1 ? 1.4 : 0) + (x - 10) / 130 + (fractalNoise(x / 11, y / 3) - 0.5),
      ),
  );
  snowCap(layer, [
    [10, 112],
    [54, 42],
    [134, 14],
    [214, 42],
    [226, 62],
    [188, 48],
    [134, 34],
    [76, 56],
    [40, 92],
  ]);
  for (const side of [-1, 1])
    layer.stroke(
      bezier(
        [134 + side * 100, 66],
        [134 + side * 128, 44],
        [134 + side * 132, 20],
        [134 + side * 112, 8],
      ),
      (t) => 6 - t * 3.4,
      (t, u) => pick(TIMBER, 1 + u + t),
    );
  rect(layer, 112, 116, 156, 178, timber(1.8));
  layer.ellipse(134, 117, 22, 16, timber(1.2));
  for (const y of [126, 146, 164]) rect(layer, 112, y, 156, y + 3, STEEL[2]);
  for (const x of [72, 196]) {
    lit(layer, x, 136, 9, 12);
    rect(layer, x - 13, 154, x + 13, 159, FUR[1]);
  }
  for (const [x, long] of [
    [48, 14],
    [92, 19],
    [178, 16],
    [222, 12],
  ])
    poly(
      layer,
      [
        [x - 3, 104],
        [x + 3, 104],
        [x, 104 + long],
      ],
      ICE[0],
    );
  return finish(layer);
}

function iceHouse() {
  const layer = new Layer(112, 104);
  layer.ellipse(56, 66, 48, 44, (x, y, u, v) =>
    y > 98
      ? null
      : pick(
          ICE,
          1.4 + u * 1.1 + v * 0.8 + (y % 13 < 1 || (x + Math.floor(y / 13) * 11) % 24 < 1 ? 1 : 0),
        ),
  );
  layer.ellipse(54, 38, 38, 18, (x, y, u, v) =>
    v > 0.4 + fractalNoise(x / 6, 1) * 0.5 ? null : pick(SNOW, 0.6 + u + v),
  );
  layer.ellipse(56, 84, 17, 20, (_x, y, u, v) =>
    y > 98
      ? null
      : Math.hypot(u, v) > 0.8
        ? ICE[4]
        : pick(['#ffd9a0', '#f0a068', '#b86450'], 1 + v),
  );
  rect(layer, 78, 14, 86, 34, block(2.4));
  return finish(layer);
}

/** A primeira Jarl. Não é estátua. */
function statue() {
  const layer = new Layer(92, 96);
  layer.ellipse(46, 88, 32, 7, (x, y) => pick(SNOW, 1 + (fractalNoise(x / 5, y / 3) - 0.4) * 2));
  const ice =
    (base) =>
    (x, y, u = 0, v = 0) =>
      pick(ICE, base + u * 0.9 + v * 0.7 + (fractalNoise((x + y) / 6, (x - y) / 9) - 0.5) * 2.2);
  // O manto aberto pelo vento daquela noite.
  poly(
    layer,
    [
      [34, 40],
      [58, 40],
      [72, 88],
      [20, 88],
    ],
    ice(2),
  );
  for (const side of [-1, 1]) {
    layer.stroke(
      bezier([46 + side * 9, 43], [46 + side * 22, 41], [46 + side * 30, 40], [46 + side * 39, 35]),
      (t) => 5.4 - t * 2,
      (t, u) => ice(1.6)(46 + t * 30, 40, u),
    );
    layer.ellipse(46 + side * 40, 34, 3.6, 3.6, ICE[0]);
  }
  layer.ellipse(46, 24, 13, 14, ice(1.3));
  layer.ellipse(46, 17, 14.5, 10, ice(2.4));
  for (const side of [-1, 1])
    layer.stroke(
      bezier(
        [46 + side * 11, 18],
        [46 + side * 17, 30],
        [46 + side * 13, 40],
        [46 + side * 15, 52],
      ),
      (t) => 4 - t * 2,
      ICE[3],
    );
  rect(layer, 33, 14, 59, 17, ICE[0]);
  // Olhos fechados, com neve nos cílios.
  for (const side of [-1, 1])
    layer.stroke(
      (t) => [46 + side * 5 - 3 + t * 6, 25 + Math.sin(t * Math.PI) * 1.8],
      () => 0.8,
      DEEP[2],
    );
  rect(layer, 44, 31, 48, 32, DEEP[2]);
  for (const [x, y] of [
    [46, 5],
    [6, 30],
    [86, 30],
    [30, 41],
    [62, 41],
  ])
    layer.ellipse(x, y, 5, 2.6, SNOW[0]);
  return finish(layer);
}

const gate = (isOpen) => () => {
  const layer = new Layer(176, 124);
  for (const x of [20, 156]) {
    rect(layer, x - 16, 26, x + 16, 118, block(1.6));
    snowCap(layer, [
      [x - 19, 28],
      [x - 14, 14],
      [x + 14, 14],
      [x + 19, 28],
    ]);
  }
  if (isOpen) {
    for (const [x0, x1] of [
      [36, 50],
      [126, 140],
    ])
      rect(layer, x0, 30, x1, 118, timber(2.2));
    return finish(layer);
  }
  rect(layer, 36, 28, 140, 118, timber(1.6));
  for (const y of [42, 74, 104])
    rect(layer, 36, y, 140, y + 5, (x) => pick(STEEL, 1.4 + (x % 13 < 2 ? -1 : 0)));
  rect(layer, 86, 28, 90, 118, STEEL[3]);
  layer.ellipse(88, 78, 15, 15, round(STEEL, 1, 0.4)).ellipse(88, 78, 7, 7, ICE[2]);
  for (let i = 0; i < 9; i++)
    poly(
      layer,
      [
        [38 + i * 12, 28],
        [46 + i * 12, 28],
        [42 + i * 12, 38 + ((i * 7) % 11)],
      ],
      ICE[1],
    );
  return finish(layer);
};

function blueFire() {
  const layer = new Layer(38, 62);
  rect(layer, 16, 34, 22, 58, timber(2));
  layer.ellipse(19, 36, 14, 6, round(STONE, 2));
  for (const [x, tall, wide, tone] of [
    [11, 17, 5, 3],
    [27, 15, 5, 3],
    [19, 27, 8, 2],
    [18, 17, 5, 1],
    [19, 9, 3, 0],
  ])
    layer.stroke(
      (t) => [x + Math.sin(t * 4 + x) * 2.4 * t, 34 - t * tall],
      (t) => wide * (1 - t) ** 0.6,
      FLAME[tone],
    );
  return finish(layer);
}

function crystal() {
  const layer = new Layer(64, 74, { top: 10, side: 8 });
  for (const [x, tall, wide, lean, tone] of [
    [16, 40, 9, -8, 2.4],
    [48, 34, 8, 8, 2.6],
    [32, 64, 13, 2, 1.4],
  ]) {
    poly(
      layer,
      [
        [x - wide, 70],
        [x - wide + lean, 70 - tall * 0.8],
        [x + lean, 70 - tall],
        [x + wide + lean, 70 - tall * 0.72],
        [x + wide, 70],
      ],
      (px) => pick(ICE, tone + (px > x + lean * 0.5 ? 1.5 : 0)),
    );
  }
  return finish(layer);
}

function snowPine() {
  const layer = new Layer(62, 96, { top: 10 });
  rect(layer, 27, 78, 35, 94, timber(2));
  for (const [y, w] of [
    [82, 28],
    [62, 23],
    [42, 17],
    [24, 10],
  ]) {
    poly(
      layer,
      [
        [31 - w, y],
        [31, y - 28],
        [31 + w, y],
      ],
      (x, py) => pick(PINE, 1.4 + (x - 31 + w) / w / 1.4 + (fractalNoise(x / 3, py / 4) - 0.5) * 2),
    );
    poly(
      layer,
      [
        [31 - w * 0.62, y - 11],
        [31, y - 29],
        [31 + w * 0.5, y - 13],
        [31 + w * 0.16, y - 16],
        [31 - w * 0.2, y - 10],
      ],
      (x) => pick(SNOW, 0.4 + (x - 31 + w) / w),
    );
  }
  return finish(layer);
}

function hatch() {
  const layer = new Layer(96, 58);
  layer.ellipse(48, 32, 44, 23, (x, y) => pick(ICE, 0.8 + (fractalNoise(x / 6, y / 4) - 0.4) * 2));
  layer.ellipse(48, 32, 34, 16, DEEP[4]);
  for (let i = 0; i < 4; i++)
    rect(layer, 26 + i * 2, 24 + i * 6, 70 - i * 2, 27 + i * 6, pick(ICE, 2 + i));
  return finish(layer);
}

/** Bloco com alguém dentro. A sombra muda. */
const frozen = (kind) => () => {
  const layer = new Layer(48, 74);
  poly(
    layer,
    [
      [6, 70],
      [4, 22],
      [18, 4],
      [36, 8],
      [44, 28],
      [42, 70],
    ],
    (x, y) => pick(ICE, 1.2 + (x - 6) / 26 + (fractalNoise((x + y) / 8, (x - y) / 10) - 0.5) * 1.8),
  );
  const dark = DEEP[1 + (kind % 2)];
  layer.ellipse(24, 30, 7.5, 8, dark);
  poly(
    layer,
    [
      [16, 38],
      [32, 38],
      [kind ? 35 : 31, 64],
      [kind ? 13 : 17, 64],
    ],
    dark,
  );
  if (kind === 1)
    poly(
      layer,
      [
        [14, 27],
        [24, 12],
        [34, 27],
      ],
      dark,
    );
  if (kind === 2)
    layer.stroke(
      (t) => [32 + t * 5, 42 - t * 14],
      () => 2.4,
      dark,
    );
  layer.stroke(
    (t) => [12 + t * 4, 16 + t * 26],
    () => 1.2,
    '#ffffff',
  );
  return finish(layer);
};

/** A parede inteira cheia de peixinhos, um para cada dia. */
function fishWall() {
  const layer = new Layer(300, 76);
  const random = createRandom(8);
  for (let i = 0; i < 74; i++) {
    const x = 12 + (i % 18) * 16 + random() * 5;
    const y = 10 + Math.floor(i / 18) * 15 + random() * 5;
    const way = random() > 0.5 ? 1 : -1;
    const tone = ['#eaf8ff', '#c8e8f8', '#a4d0ec'][i % 3];
    layer.stroke(
      (t) => [x - 4 + t * 8, y - Math.sin(t * Math.PI) * 2.4],
      () => 0.7,
      tone,
    );
    layer.stroke(
      (t) => [x - 4 + t * 8, y + Math.sin(t * Math.PI) * 2.4],
      () => 0.7,
      tone,
    );
    for (const s of [-1, 1])
      layer.stroke(
        (t) => [x - way * (4 + t * 3), y + s * t * 2.6],
        () => 0.6,
        tone,
      );
    layer.set(Math.round(x + way * 2), Math.round(y - 1), tone);
  }
  return layer;
}

const doorway = (isOpen) => () => {
  const layer = new Layer(112, 96);
  poly(
    layer,
    [
      [4, 92],
      [4, 26],
      [30, 4],
      [82, 4],
      [108, 26],
      [108, 92],
    ],
    block(1.5),
  );
  rect(layer, 22, 24, 90, 92, isOpen ? DEEP[5] : (x) => pick(STEEL, 2.6 + (x % 14 < 5 ? -1 : 0.6)));
  if (!isOpen) for (const y of [38, 66]) rect(layer, 22, y, 90, y + 5, STEEL[3]);
  return finish(layer);
};

/** Téo, dentro de uma armadura grande demais. Linhas: rachaduras do elmo. Colunas: parado 2, ergue, corta, estoca, ajoelha. */
function guardian(layer, frame) {
  const [row, pose] = [Math.floor(frame / 6), frame % 6];
  const bob = pose === 1 ? 1 : pose === 5 ? 15 : 0;
  const steel =
    (base) =>
    (x, y, u = 0, v = 0) => {
      const rime = fractalNoise(x / 9 + 3, y / 8) > 0.6 - row * -0.04;
      return rime
        ? pick(ICE, 0.8 + u + v)
        : pick(STEEL, base + u * 1.2 + v * 1 + (fractalNoise(x / 6, y / 7) - 0.5) * 1.4);
    };
  const cx = 64;
  // Capa rasgada e congelada.
  poly(
    layer,
    [
      [cx - 24, 46 + bob],
      [cx + 24, 46 + bob],
      [cx + 32, 112],
      [cx + 18, 104],
      [cx + 4, 114],
      [cx - 14, 104],
      [cx - 32, 113],
    ],
    (x, y) =>
      pick(
        ['#7a5a9a', '#553c78', '#382858', '#241a3c'],
        0.8 + (y - 46) / 34 + (x % 9 < 2 ? 0.8 : 0),
      ),
  );
  for (const side of [-1, 1])
    layer.stroke(
      (t) => [cx + side * (12 + t * 3), 78 + bob * 0.7 + t * (34 - bob * 0.7)],
      (t) => 9 - t,
      (t, u) => steel(1.8)(t * 30 + side * 40, u * 9, u, 0),
    );
  layer.ellipse(cx, 66 + bob, 27, 25, steel(1.5));
  poly(
    layer,
    [
      [cx - 7, 52 + bob],
      [cx + 7, 52 + bob],
      [cx, 82 + bob],
    ],
    '#ffd66a',
  );
  for (const side of [-1, 1]) layer.ellipse(cx + side * 28, 50 + bob, 15, 13, steel(1.2));
  // Braço do escudo e braço da espada.
  layer.ellipse(cx - 36, 78 + bob, 16, 21, steel(2));
  layer.ellipse(cx - 36, 78 + bob, 7, 9, '#ffd66a');
  const hand = [
    [cx + 38, 80 + bob],
    [cx + 38, 81 + bob],
    [cx + 34, 26],
    [cx + 42, 92],
    [cx + 52, 68],
    [cx + 34, 100],
  ][pose];
  const tip = [
    [cx + 56, 20 + bob],
    [cx + 56, 21 + bob],
    [cx + 2, 2],
    [cx + 60, 116],
    [cx + 63, 66],
    [cx + 36, 60],
  ][pose];
  layer.stroke(
    bezier([cx + 28, 54 + bob], [cx + 44, 58 + bob], [hand[0] + 4, hand[1] - 8], hand),
    () => 7,
    (t, u) => steel(1.8)(t * 30, u * 9, u, 0),
  );
  layer.stroke(
    (t) => [hand[0] + (tip[0] - hand[0]) * t, hand[1] + (tip[1] - hand[1]) * t],
    (t) => 5 * (1 - t * 0.7),
    (t, u) => (Math.abs(u) < 0.25 ? '#ffffff' : ICE[u < 0 ? 1 : 2]),
  );
  layer.ellipse(hand[0], hand[1], 6, 6, steel(1.4));
  // O elmo.
  layer.ellipse(cx, 32 + bob, 19, 21, steel(1.2));
  poly(
    layer,
    [
      [cx - 4, 14 + bob],
      [cx + 4, 14 + bob],
      [cx + 8, 3 + bob],
      [cx - 8, 3 + bob],
    ],
    '#b84a6c',
  );
  rect(layer, cx - 14, 31 + bob, cx + 14, 36 + bob, INK);
  rect(layer, cx - 2, 36 + bob, cx + 2, 48 + bob, INK);
  const eye = pose === 5 ? null : ['#74e4f8', '#74e4f8', '#a8d8c0', '#ffd9a0'][row];
  if (eye) for (const side of [-1, 1]) layer.ellipse(cx + side * 7, 33.5 + bob, 2.8, 1.8, eye);
  // A cada fase, o gelo do elmo abre mais. No fim, dá para ver o rosto de um menino.
  const cracks = [
    [cx + 6, 14, cx + 14, 30],
    [cx + 14, 24, cx + 6, 44],
    [cx - 12, 18, cx - 4, 30],
  ];
  for (const [x0, y0, x1, y1] of cracks.slice(0, row))
    layer.stroke(
      (t) => [x0 + (x1 - x0) * t + (t > 0.5 ? 2 : 0), y0 + (y1 - y0) * t + bob],
      () => 1,
      '#ffffff',
    );
  if (row === 3) {
    poly(
      layer,
      [
        [cx + 2, 24 + bob],
        [cx + 16, 26 + bob],
        [cx + 13, 44 + bob],
        [cx + 3, 47 + bob],
      ],
      (_x, y) => (y < 30 + bob ? '#6c4030' : '#e8b088'),
    );
    layer.ellipse(cx + 8, 35 + bob, 1.6, 2, INK);
  }
}

export const ICE_ART = {
  'jarl-hall': jarlHall,
  'ice-house': iceHouse,
  statue,
  gate: gate(false),
  'gate-open': gate(true),
  'blue-fire': blueFire,
  crystal,
  'snow-pine': snowPine,
  hatch,
  'frozen-a': frozen(0),
  'frozen-b': frozen(1),
  'frozen-c': frozen(2),
  door: doorway(false),
  'door-open': doorway(true),
  guardian: () => sheet(128, 120, 24, guardian),
};
export { fishWall };
