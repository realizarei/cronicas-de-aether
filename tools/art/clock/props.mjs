import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { finish, pick, round } from '../roots/props.mjs';
import { sheet } from '../sea/creatures.mjs';
import { INK } from '../world/palette.mjs';
import { BRASS, CREAM, DUSK, GLASS, RED, ROOF, WOOD } from './palette.mjs';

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
const wall = (base) => (x, y) =>
  pick(
    CREAM,
    base +
      (y % 10 === 0 || (x + (Math.floor(y / 10) % 2) * 8) % 16 === 0 ? 1.1 : 0) +
      (fractalNoise(x / 8, y / 6) - 0.5) * 1.1,
  );
const wood = (base) => (x, y) =>
  pick(WOOD, base + (x % 9 < 1 ? 1.2 : 0) + (fractalNoise(x / 3, y / 18) - 0.5) * 1.3);
const roof = (mid) => (x, y) =>
  pick(
    ROOF,
    1.1 + (y % 8 < 1 ? 1.3 : 0) + ((x + Math.floor(y / 8) * 5) % 12 < 1 ? 0.9 : 0) + (x - mid) / 60,
  );

function cog(layer, cx, cy, r, teeth, ramp = BRASS) {
  for (let y = Math.floor(cy - r - 4); y <= cy + r + 4; y++)
    for (let x = Math.floor(cx - r - 4); x <= cx + r + 4; x++) {
      const d = Math.hypot(x - cx, y - cy);
      const a = Math.atan2(y - cy, x - cx);
      if (d > r + (Math.sin(a * teeth) > 0 ? 3.4 : 0) || d < r * 0.24) continue;
      layer.set(
        x,
        y,
        pick(ramp, 1.4 + (x - cx + y - cy) / r + (Math.abs(d - r * 0.62) < 1 ? 1.4 : 0)),
      );
    }
}
function face(layer, cx, cy, r) {
  layer.ellipse(cx, cy, r + 4, r + 4, round(BRASS, 2, 0.5));
  layer.ellipse(cx, cy, r, r, (x, y, u, v) =>
    Math.hypot(u, v) > 0.94 ? BRASS[3] : pick(GLASS, 0.4 + Math.hypot(u, v) * 1.1),
  );
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    layer.stroke(
      (t) => [cx + Math.cos(a) * r * (0.74 + t * 0.14), cy + Math.sin(a) * r * (0.74 + t * 0.14)],
      () => (i % 3 ? 0.7 : 1.5),
      BRASS[4],
    );
  }
}
const lit = (layer, x, y, rx, ry) =>
  layer
    .ellipse(x, y, rx + 2, ry + 2, BRASS[3])
    .ellipse(x, y, rx, ry, (_x, _y, u, v) => pick(GLASS, 0.6 + Math.hypot(u, v) * 1.6));

/** A torre. O mostrador fica sem ponteiros: o jogo põe. */
function tower() {
  const layer = new Layer(220, 262);
  layer.ellipse(110, 250, 104, 11, wall(3));
  layer.polygon(
    [
      [38, 254],
      [52, 60],
      [168, 60],
      [182, 254],
    ],
    wall(1.2),
  );
  for (const x of [50, 170])
    rect(layer, x - 9, 66, x + 9, 252, (px, y) =>
      pick(BRASS, 1.3 + (px - x + 9) / 7 + (y % 26 < 3 ? -0.8 : 0)),
    );
  layer.polygon(
    [
      [30, 64],
      [110, 2],
      [190, 64],
    ],
    roof(80),
  );
  layer.ellipse(110, 12, 6, 6, round(BRASS, 1));
  face(layer, 110, 92, 44);
  cog(layer, 78, 166, 17, 12);
  cog(layer, 106, 184, 13, 10);
  cog(layer, 140, 164, 20, 14);
  rect(layer, 92, 208, 128, 254, wood(2));
  layer.ellipse(110, 209, 18, 14, wood(1.4));
  layer.ellipse(121, 232, 2, 2, BRASS[0]);
  return finish(layer);
}

function clockShop() {
  const layer = new Layer(176, 140);
  rect(layer, 20, 62, 156, 134, wall(1.4));
  layer.polygon(
    [
      [6, 68],
      [34, 24],
      [142, 24],
      [170, 68],
    ],
    roof(70),
  );
  face(layer, 88, 40, 17);
  layer
    .stroke(
      (t) => [88, 40 - t * 11],
      () => 1.2,
      INK,
    )
    .stroke(
      (t) => [88 + t * 8, 40],
      () => 1.2,
      INK,
    );
  rect(layer, 74, 88, 102, 134, wood(1.8));
  for (const x of [44, 132]) {
    rect(layer, x - 17, 80, x + 17, 112, BRASS[3]);
    rect(layer, x - 15, 82, x + 15, 110, (px, y) => pick(GLASS, 1 + (px - x + y - 96) / 26));
    for (const dx of [-8, 6])
      layer
        .ellipse(x + dx, 98, 5, 5, CREAM[0])
        .set(x + dx, 97, INK)
        .set(x + dx, 96, INK);
  }
  rect(layer, 14, 74, 162, 80, (x) => pick(RED, x % 14 < 7 ? 0.6 : 1.6));
  return finish(layer);
}

function gearHouse() {
  const layer = new Layer(114, 118);
  rect(layer, 18, 52, 96, 112, wall(1.5));
  layer.polygon(
    [
      [6, 58],
      [57, 12],
      [108, 58],
    ],
    roof(44),
  );
  cog(layer, 57, 42, 11, 9);
  rect(layer, 48, 80, 66, 112, wood(2));
  lit(layer, 33, 76, 6, 8);
  lit(layer, 81, 76, 6, 8);
  return finish(layer);
}

function bench() {
  const layer = new Layer(70, 40);
  rect(layer, 6, 8, 64, 14, wood(1));
  rect(layer, 6, 16, 64, 21, wood(1.4));
  rect(layer, 4, 24, 66, 30, wood(0.8));
  for (const x of [10, 60]) rect(layer, x - 2, 10, x + 2, 38, BRASS[3]);
  return finish(layer);
}

function gearLamp() {
  const layer = new Layer(28, 66, { top: 10 });
  layer.stroke(
    (t) => [14, 64 - t * 40],
    (t) => 2.4 - t * 0.6,
    (_t, u) => pick(BRASS, 2.2 + u),
  );
  layer.ellipse(14, 61, 8, 3.4, BRASS[3]);
  lit(layer, 14, 17, 8, 10);
  cog(layer, 14, 5, 4, 6);
  return finish(layer);
}

function sundial() {
  const layer = new Layer(62, 46);
  layer.ellipse(31, 36, 27, 9, wall(3));
  rect(layer, 22, 18, 40, 36, wall(1.6));
  layer.ellipse(31, 17, 24, 8, round(BRASS, 3, 0.4));
  layer.polygon(
    [
      [31, 17],
      [31, 1],
      [44, 17],
    ],
    BRASS[1],
  );
  return finish(layer);
}

function cart() {
  const layer = new Layer(84, 60, { top: 10 });
  rect(layer, 10, 22, 72, 42, wood(1.4));
  for (const [x, y, r] of [
    [24, 17, 8],
    [42, 14, 10],
    [59, 18, 7],
  ])
    face(layer, x, y, r);
  for (const x of [22, 60]) cog(layer, x, 46, 10, 10, WOOD);
  return finish(layer);
}

function crates() {
  const layer = new Layer(88, 62);
  for (const [x, y] of [
    [6, 28],
    [46, 28],
    [26, 2],
  ]) {
    rect(layer, x, y, x + 34, y + 32, wood(1.4));
    rect(layer, x, y, x + 34, y + 4, wood(0.6));
    layer.stroke(
      (t) => [x + 3 + t * 28, y + 5 + t * 24],
      () => 1.8,
      WOOD[3],
    );
  }
  return finish(layer);
}

function standClock() {
  const layer = new Layer(34, 82);
  rect(layer, 5, 6, 29, 78, wood(2));
  layer.polygon(
    [
      [3, 9],
      [17, 0],
      [31, 9],
    ],
    wood(1),
  );
  face(layer, 17, 20, 8);
  rect(layer, 11, 36, 23, 68, DUSK[4]);
  layer.stroke(
    (t) => [17, 38 + t * 18],
    () => 0.8,
    BRASS[1],
  );
  layer.ellipse(17, 59, 4, 4, BRASS[0]);
  return finish(layer);
}

/** Engrenagem que o jogador arma no chão. */
const pedestal = (isOn) => () => {
  const layer = new Layer(48, 40);
  layer.ellipse(24, 28, 21, 10, wall(3));
  layer.ellipse(24, 23, 18, 8, isOn ? BRASS[1] : BRASS[4]);
  cog(layer, 24, 18, 11, 9, isOn ? GLASS : BRASS);
  return finish(layer);
};

/** A Meia-Noite: um relógio de pêndulo com corpo de gente e a lua por dentro. 0-1 parada, 2 ergue, 3 tonta. */
function giant(layer, frame) {
  const sway = frame === 1 ? 2 : 0;
  const up = frame === 2;
  // Manto de noite.
  layer.polygon(
    [
      [70, 92 + sway],
      [150, 92 + sway],
      [186, 170],
      [206, 236],
      [176, 226],
      [156, 240],
      [128, 228],
      [104, 240],
      [80, 227],
      [52, 240],
      [36, 226],
      [14, 236],
      [34, 170],
    ],
    (x, y) => {
      const star = fractalNoise(x * 1.7, y * 1.7) > 0.8;
      return star
        ? '#fff4c0'
        : pick(DUSK, 2 + (y - 90) / 60 + (fractalNoise(x / 9, y / 26) - 0.5) * 2);
    },
  );
  for (const side of [-1, 1]) {
    const hand = up ? [110 + side * 88, 30] : [110 + side * 82, 168 + sway];
    layer.stroke(
      bezier(
        [110 + side * 36, 104 + sway],
        [110 + side * 76, 100],
        [hand[0] + side * 6, hand[1] + (up ? 40 : -34)],
        hand,
      ),
      (t) => 13 - t * 4,
      (t, u) => pick(DUSK, 1.6 + u + t),
    );
    // Os dedos são ponteiros.
    for (const lean of [-0.5, 0, 0.5]) {
      const a = (up ? -Math.PI / 2 : Math.PI / 2) + lean;
      layer.stroke(
        (t) => [hand[0] + Math.cos(a) * t * 28, hand[1] + Math.sin(a) * t * 28],
        (t) => 3 * (1 - t) + 0.6,
        BRASS[1],
      );
    }
  }
  // Caixa do pêndulo, no peito.
  rect(layer, 84, 104 + sway, 136, 190, wood(2.4));
  rect(layer, 90, 110 + sway, 130, 184, DUSK[5]);
  const swing = [-9, 9, 0, 14][frame];
  layer.stroke(
    (t) => [110 + swing * t, 112 + sway + t * 50],
    () => 1.4,
    BRASS[1],
  );
  layer.ellipse(110 + swing, 164 + sway, 9, 9, round(BRASS, 5, 0.4));
  // A cara é o mostrador.
  layer.ellipse(110, 58 + sway, 47, 47, round(BRASS, 2, 0.5));
  layer.ellipse(110, 58 + sway, 40, 40, (x, y, u, v) =>
    pick(
      ['#ffffff', '#f4ecff', '#d4c8f0', '#a89cd8'],
      Math.hypot(u, v) * 1.8 + fractalNoise(x / 9, y / 9) - 0.4,
    ),
  );
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    layer.stroke(
      (t) => [110 + Math.cos(a) * (32 + t * 5), 58 + sway + Math.sin(a) * (32 + t * 5)],
      () => (i % 3 ? 0.8 : 1.8),
      DUSK[4],
    );
  }
  // Vidro rachado, órbitas vazias e uma boca de engrenagem.
  for (const [x0, y0, x1, y1] of [
    [128, 24, 112, 48],
    [112, 48, 122, 66],
    [112, 48, 92, 40],
    [92, 40, 76, 50],
    [122, 66, 140, 74],
  ])
    layer.stroke(
      (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sway],
      () => 0.8,
      DUSK[4],
    );
  for (const side of [-1, 1]) {
    const x = 110 + side * 17;
    const lid = frame === 3 ? 6 : 0;
    layer.polygon(
      [
        [x - side * 13, 57 + sway],
        [x + side * 13, 40 + lid + sway],
        [x + side * 11, 62 + sway],
        [x - side * 4, 68 - lid + sway],
      ],
      '#07060e',
    );
    if (frame !== 3) {
      layer.ellipse(x + side * 2, 57 + sway, up ? 4 : 2.4, up ? 4 : 2.4, up ? RED[1] : BRASS[2]);
      layer.ellipse(x + side * 2, 57 + sway, 1.2, 1.2, '#ffffff');
    }
  }
  const gape = up ? 11 : frame === 3 ? 3 : 6;
  layer.ellipse(110, 81 + sway, 23, gape, '#07060e');
  for (let i = -4; i <= 4; i++)
    for (const side of [-1, 1])
      layer.polygon(
        [
          [110 + i * 5 - 2.4, 81 + sway + side * gape * Math.sqrt(1 - (i / 5) ** 2)],
          [110 + i * 5 + 2.4, 81 + sway + side * gape * Math.sqrt(1 - (i / 5) ** 2)],
          [110 + i * 5, 81 + sway + side * gape * 0.2],
        ],
        BRASS[1],
      );
  for (const [dx, tall] of [
    [-30, 12],
    [-16, 15],
    [0, 17],
    [16, 15],
    [30, 12],
  ])
    layer.polygon(
      [
        [110 + dx - 7, 17 + sway + Math.abs(dx) * 0.2],
        [110 + dx + 7, 17 + sway + Math.abs(dx) * 0.2],
        [110 + dx, 17 + sway - tall + Math.abs(dx) * 0.2],
      ],
      BRASS[1],
    );
}

function oldMap() {
  const layer = new Layer(58, 44);
  layer.polygon(
    [
      [3, 6],
      [52, 2],
      [55, 38],
      [6, 42],
    ],
    (x, y) => pick(['#fff0d0', '#ecd6a8', '#c8a878'], fractalNoise(x / 7, y / 6) * 2.2),
  );
  layer.stroke(bezier([12, 14], [22, 30], [32, 8], [44, 22]), () => 0.9, '#a85a4c');
  layer.ellipse(43, 31, 5, 2.6, '#4d9fcf');
  layer.polygon(
    [
      [38, 31],
      [34, 28],
      [34, 34],
    ],
    '#4d9fcf',
  );
  layer.set(45, 30, INK);
  return finish(layer);
}

export const CLOCK_ART = {
  tower,
  'clock-shop': clockShop,
  'gear-house': gearHouse,
  bench,
  'gear-lamp': gearLamp,
  sundial,
  cart,
  crates,
  'stand-clock': standClock,
  cog: pedestal(false),
  'cog-on': pedestal(true),
  giant: () => sheet(220, 244, 4, giant),
  'old-map': oldMap,
};
