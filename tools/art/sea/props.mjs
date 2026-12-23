import { bezier, Layer } from '../layer.mjs';
import { box } from '../mine/props.mjs';
import { fractalNoise } from '../noise.mjs';
import { finish, pick, round } from '../roots/props.mjs';
import { INK } from '../world/palette.mjs';
import { GOLD, IRON, PALM, PINK, RED, ROCK, SAIL, SEA, TEAL, VIOLET, WOOD } from './palette.mjs';

const wood =
  (base = 1) =>
  (x, y) =>
    pick(WOOD, base + (y % 7 === 0 ? 1.3 : 0) + (fractalNoise(x / 9, y / 2) - 0.5) * 1.8);
const glow = (_x, _y, u, v) => GOLD[Math.hypot(u, v) < 0.45 ? 0 : Math.hypot(u, v) < 0.8 ? 1 : 2];

/** Leque de coral. */
const fan = (ramp) => () => {
  const layer = new Layer(62, 54, { top: 10, side: 8 });
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (1.08 + (i / 8) * 0.84);
    const r = 30 + (i % 3) * 7;
    const tip = [31 + Math.cos(a) * r * 0.72, 50 + Math.sin(a) * r];
    layer.stroke(
      bezier([31, 51], [31, 40], [(31 + tip[0]) / 2 + (i % 2 ? 4 : -4), (50 + tip[1]) / 2], tip),
      (t) => 4 - t * 1.6,
      (t, u) => pick(ramp, 1.6 + u * 1.3 - t),
    );
    layer.ellipse(tip[0], tip[1], 3.6, 3.6, ramp[0]);
  }
  return finish(layer);
};

function shells() {
  const layer = new Layer(46, 24);
  for (const [x, y, r, ramp] of [
    [11, 14, 8, PINK],
    [27, 16, 6, SAIL],
    [38, 12, 6, GOLD],
  ])
    layer.ellipse(x, y, r, r * 0.8, (_px, _y, u, v) =>
      pick(ramp, 0.8 + v + (Math.abs(Math.sin(u * 6)) < 0.35 ? 1.4 : 0)),
    );
  return finish(layer);
}
function starfish() {
  const layer = new Layer(30, 28);
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
    layer.stroke(
      (t) => [15 + Math.cos(a) * t * 12, 14 + Math.sin(a) * t * 11],
      (t) => 4.4 - t * 3,
      (t, u) => pick(RED, 0.8 + u + t * 0.5),
    );
  }
  return finish(layer);
}

function palm() {
  const layer = new Layer(96, 112);
  layer.stroke(
    bezier([44, 110], [38, 80], [56, 58], [50, 32]),
    (t) => 5.4 - t * 2,
    (t, u) => pick(WOOD, 1.4 + u * 1.4 + (Math.floor(t * 18) % 2 ? 0.7 : 0)),
  );
  for (let i = 0; i < 10; i++) {
    const a = Math.PI * (0.84 + (i / 9) * 1.32);
    const [c, s] = [Math.cos(a), Math.sin(a)];
    layer.stroke(
      bezier(
        [50, 32],
        [50 + c * 18, 26 + s * 18],
        [50 + c * 36, 32 + s * 12],
        [50 + c * 44, 50 + s * 8],
      ),
      (t) => 5.4 - Math.abs(t - 0.4) * 6.6,
      (_t, u) => pick(PALM, 1.3 + u * 1.2 + (i % 2) * 0.6),
    );
  }
  for (const x of [46, 54]) layer.ellipse(x, 38, 4, 4, round(WOOD, x));
  return finish(layer);
}

/** Agulha de pedra com limo e cracas. */
function spire() {
  const layer = new Layer(66, 104);
  layer.polygon(
    [
      [6, 98],
      [12, 52],
      [24, 16],
      [34, 3],
      [46, 24],
      [54, 60],
      [60, 98],
    ],
    (x, y) => pick(ROCK, 0.8 + (x - 8) / 15 + (fractalNoise(x / 7, y / 6) - 0.5) * 2.4),
  );
  layer.polygon(
    [
      [6, 98],
      [9, 74],
      [24, 80],
      [40, 72],
      [57, 80],
      [60, 98],
    ],
    (x, y) => pick(['#8fbf62', '#5b8f5a', '#3c6656'], fractalNoise(x / 5, y / 5) * 3),
  );
  for (const [x, y] of [
    [20, 62],
    [44, 56],
    [30, 44],
  ])
    layer.ellipse(x, y, 4, 3.4, round(SAIL, x)).set(x, y, INK);
  return finish(layer);
}

/** O barco de Naya, partido ao meio na praia. */
function wreck() {
  const layer = new Layer(188, 118);
  layer.stroke(
    bezier([96, 96], [104, 62], [118, 36], [142, 14]),
    () => 3.4,
    (_t, u) => pick(WOOD, 1 + u),
  );
  layer.polygon(
    [
      [112, 48],
      [142, 14],
      [168, 52],
      [150, 64],
    ],
    (x, y) => pick(Math.floor((x + y) / 12) % 2 ? SAIL : GOLD, 1 + (x - 112) / 34),
  );
  const hull = (from, to, tilt) => {
    for (let x = from; x < to; x++) {
      const u = (x - from) / (to - from);
      const top = 72 + tilt * (u - 0.5) + Math.sin(u * 9) * 2.4;
      for (let y = Math.round(top); y < 112 - Math.abs(u - 0.5) * 12; y++)
        layer.set(
          x,
          y,
          y < top + 3 ? WOOD[0] : y < top + 14 ? pick(TEAL, 1.2 + u) : wood(1.4 + u * 0.6)(x, y),
        );
    }
  };
  // O vão entre as duas metades, na sombra.
  box(layer, 82, 82, 107, 110, (_x, y) => WOOD[y > 98 ? 5 : 4]);
  hull(10, 84, 20);
  hull(104, 178, -26);
  for (const [x, y] of [
    [84, 84],
    [88, 96],
    [100, 88],
    [98, 104],
  ])
    layer.polygon(
      [
        [x, y],
        [x + 11, y - 5],
        [x + 5, y + 3],
      ],
      WOOD[1],
    );
  layer.ellipse(92, 112, 84, 5, (x, y) =>
    pick(['#ffeec2', '#f8d596', '#e2b078'], fractalNoise(x / 6, y / 3) * 3),
  );
  return finish(layer);
}

function lantern() {
  const layer = new Layer(28, 66, { top: 10 });
  box(layer, 12, 16, 16, 64, wood(1));
  box(layer, 6, 14, 22, 17, WOOD[1]);
  layer.ellipse(14, 9, 7, 8, glow);
  for (const x of [7, 14, 20]) box(layer, x, 2, x + 1, 16, IRON[3]);
  layer.ellipse(14, 63, 8, 2.6, round(ROCK, 2));
  return finish(layer);
}

/** Cabine de navio virada casa. */
const cabin = (paint) => () => {
  const layer = new Layer(104, 104);
  box(layer, 12, 40, 92, 98, wood(0.6));
  for (let y = 12; y < 44; y++) {
    const half = 34 + (y - 12) * 0.46;
    for (let x = Math.ceil(52 - half); x <= 52 + half; x++)
      layer.set(
        x,
        y,
        pick(
          paint,
          0.8 +
            ((y - 12) % 8 < 2 ? 1.2 : 0) +
            ((x + (Math.floor(y / 8) % 2) * 6) % 12 === 0 ? 0.8 : 0) +
            (x - 52) / 50,
        ),
      );
  }
  box(layer, 4, 42, 100, 47, WOOD[0]);
  box(layer, 42, 60, 62, 98, wood(2.2));
  layer.ellipse(52, 60, 10, 9, (_x, y) => (y < 61 ? WOOD[2] : null));
  layer.set(58, 80, GOLD[0]).set(58, 81, GOLD[2]);
  for (const x of [26, 78]) {
    layer.ellipse(x, 68, 10, 10, IRON[2]);
    layer.ellipse(x, 68, 7.4, 7.4, glow);
    box(layer, x - 7, 67, x + 8, 69, IRON[3]);
  }
  box(layer, 70, 2, 78, 20, IRON[3]);
  layer.ellipse(24, 44, 8, 8, (_x, _y, u, v) =>
    Math.hypot(u, v) > 0.55
      ? Math.floor(Math.atan2(v, u) * 2.6 + 9) % 2
        ? RED[1]
        : SAIL[0]
      : null,
  );
  return finish(layer);
};

function mast() {
  const layer = new Layer(120, 176);
  box(layer, 57, 6, 63, 174, wood(0.8));
  box(layer, 14, 26, 106, 30, WOOD[1]);
  for (let y = 31; y < 104; y++) {
    const k = (y - 31) / 73;
    const half = 42 + Math.sin(k * Math.PI) * 6;
    for (let x = Math.ceil(60 - half); x <= 60 + half; x++) {
      const u = (x - 60) / half;
      if (y > 98 + Math.cos(u * 8) * 4) continue;
      layer.set(
        x,
        y,
        pick(
          Math.floor((y - 31) / 15) % 2 ? TEAL : SAIL,
          0.8 + u * 0.8 + Math.sin(u * 7) * 0.5 + k * 0.4,
        ),
      );
    }
  }
  layer.ellipse(60, 66, 13, 12, (_x, _y, u, v) =>
    pick(PINK, 0.8 + v + (Math.abs(Math.sin(u * 6)) < 0.3 ? 1.5 : 0)),
  );
  layer.polygon(
    [
      [63, 4],
      [84, 9],
      [63, 15],
    ],
    RED[1],
  );
  box(layer, 48, 44, 72, 47, null);
  return finish(layer);
}

/** Trono de âncoras. */
function throne() {
  const layer = new Layer(124, 124, { top: 10 });
  const anchor = (cx, cy, s, lean) => {
    const at = (x, y) => [
      cx + (x * Math.cos(lean) - y * Math.sin(lean)) * s,
      cy + (x * Math.sin(lean) + y * Math.cos(lean)) * s,
    ];
    layer.stroke(
      (t) => at(0, -30 + t * 62),
      () => 3.4 * s,
      (_t, u) => pick(IRON, 1.4 + u * 1.4),
    );
    layer.stroke(
      (t) => at(-13 + t * 26, -20),
      () => 2.6 * s,
      (_t, u) => pick(IRON, 1 + u),
    );
    layer.stroke(
      bezier(at(-24, 14), at(-18, 34), at(18, 34), at(24, 14)),
      () => 4 * s,
      (_t, u) => pick(IRON, 1.6 + u * 1.4),
    );
    for (const x of [-25, 25]) layer.polygon([at(x - 6, 16), at(x + 6, 16), at(x, 5)], IRON[1]);
    layer.ellipse(...at(0, -35), 6 * s, 6 * s, (_x, _y, u, v) =>
      Math.hypot(u, v) > 0.5 ? IRON[1] : INK,
    );
  };
  anchor(34, 46, 1.05, -0.34);
  anchor(90, 46, 1.05, 0.34);
  anchor(62, 42, 1.2, 0);
  box(layer, 32, 76, 92, 90, (x) => pick(RED, 1 + (x - 32) / 30));
  box(layer, 28, 88, 96, 118, wood(1));
  for (const x of [22, 90]) box(layer, x, 66, x + 12, 118, wood(0.4));
  layer.ellipse(62, 74, 30, 9, (_x, _y, u, v) => pick(RED, 0.6 + u * 0.8 + v));
  for (const x of [28, 96]) layer.ellipse(x, 64, 8, 7, round(GOLD, x));
  return finish(layer);
}

/** A concha de Maresia: 0 fechada, 1 aberta com luz dentro. */
const shell = (isOpen) => () => {
  const layer = new Layer(156, 124);
  const lid = (cy, ry, flip) =>
    layer.ellipse(78, cy, 70, ry, (_x, _y, u, v) => {
      if (flip ? v > 0.34 : v < -0.12) return null;
      const rib = Math.abs(Math.sin(u * 8.4));
      return pick(
        PINK,
        0.7 + Math.abs(u) * 1.3 + (flip ? v + 0.6 : v) * 0.9 + (rib < 0.24 ? 1.2 : 0),
      );
    });
  if (isOpen) {
    lid(62, 58, true);
    layer.ellipse(78, 76, 58, 20, (_x, _y, u, v) =>
      pick(['#ffffff', '#fff0f6', '#ffd4e4', '#ff9fbe'], Math.hypot(u, v) * 3),
    );
    layer.ellipse(78, 66, 17, 17, (_x, _y, u, v) =>
      pick(['#ffffff', '#eafffb', '#b9f4ee', '#7fd0dc'], 0.8 + u + v),
    );
    layer.ellipse(72, 60, 4, 4, '#ffffff');
  } else lid(76, 50, true);
  lid(84, 34, false);
  layer.ellipse(78, 112, 66, 7, (x, y) =>
    pick(['#fff6dc', '#d9cfae', '#7da69e'], fractalNoise(x / 6, y / 3) * 3),
  );
  return finish(layer);
};

const stall = (goods) => () => {
  const layer = new Layer(98, 82);
  for (const x of [10, 84]) box(layer, x, 20, x + 4, 80, wood(1));
  for (let y = 4; y < 28; y++)
    for (let x = 4; x < 95; x++)
      if (y < 22 + (Math.floor((x - 4) / 13) % 2 ? 4 : 0))
        layer.set(x, y, pick(Math.floor((x - 4) / 13) % 2 ? TEAL : SAIL, 0.8 + y / 14));
  box(layer, 6, 54, 93, 80, wood(1.2));
  box(layer, 6, 52, 93, 56, WOOD[0]);
  goods(layer);
  return finish(layer);
};
const fishes = (layer) => {
  for (const [x, ramp] of [
    [22, TEAL],
    [48, PINK],
    [74, GOLD],
  ])
    layer
      .ellipse(x, 47, 11, 5, round(ramp, x))
      .polygon(
        [
          [x + 9, 47],
          [x + 16, 42],
          [x + 16, 52],
        ],
        ramp[2],
      )
      .set(x - 7, 46, INK);
};
const maps = (layer) => {
  for (const [x, tone] of [
    [14, 0],
    [40, 1],
    [66, 0],
  ]) {
    box(layer, x, 34, x + 20, 53, (px, py) =>
      pick(
        ['#fff6d8', '#f0d9a8', '#c9a276'],
        tone * 0.4 + (px - x) / 16 + ((py + px) % 9 === 0 ? 1 : 0),
      ),
    );
    layer.stroke(bezier([x + 3, 48], [x + 8, 38], [x + 12, 50], [x + 17, 40]), () => 0.8, RED[2]);
  }
};

export const SEA_ART = {
  'fan-pink': fan(PINK),
  'fan-gold': fan(GOLD),
  'fan-violet': fan(VIOLET),
  shells,
  starfish,
  palm,
  spire,
  wreck,
  lantern,
  'cabin-red': cabin(RED),
  'cabin-teal': cabin(TEAL),
  'cabin-gold': cabin(GOLD),
  mast,
  throne,
  shell: shell(false),
  'shell-open': shell(true),
  'fish-stall': stall(fishes),
  'map-stall': stall(maps),
};
export { SEA };
