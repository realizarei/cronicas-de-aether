import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { finish, pick, round } from '../roots/props.mjs';
import { INK } from '../world/palette.mjs';
import { COPPER, EMBER, IRON, ROCK, TIMBER } from './palette.mjs';

export const box = (layer, x0, y0, x1, y1, color) => {
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++)
      layer.set(x, y, typeof color === 'function' ? color(x, y) : color);
};
/** Tábua ou viga em pé, com luz da esquerda. */
const plank = (x0, x1) => (x, y) =>
  pick(TIMBER, 0.6 + ((x - x0) / (x1 - x0)) * 2 + (fractalNoise(x * 0.9, y / 9) - 0.5) * 1.6);
const beam = (y0, y1) => (x, y) =>
  pick(TIMBER, 0.4 + ((y - y0) / (y1 - y0)) * 2.4 + (fractalNoise(x / 9, y * 0.9) - 0.5) * 1.6);

function lift() {
  const layer = new Layer(92, 104);
  box(layer, 12, 14, 20, 102, plank(12, 20));
  box(layer, 72, 14, 80, 102, plank(72, 80));
  // Poço escuro atrás da gaiola.
  box(layer, 20, 24, 72, 96, (_x, y) => (y < 60 ? '#120d1f' : '#1d1530'));
  for (const x of [40, 52])
    box(layer, x, 12, x + 2, 50, (_x, y) => ((y >> 1) % 2 ? '#c9a27c' : '#8b6350'));
  box(layer, 26, 48, 66, 53, beam(48, 53));
  for (const x of [28, 40, 52, 63]) box(layer, x, 53, x + 2, 88, (px) => IRON[px === x ? 1 : 3]);
  box(layer, 24, 88, 68, 98, beam(88, 98));
  box(layer, 26, 94, 66, 95, TIMBER[4]);
  box(layer, 4, 8, 88, 18, beam(8, 18));
  layer.ellipse(46, 12, 10, 10, (_x, _y, u, v) =>
    Math.hypot(u, v) < 0.28
      ? INK
      : Math.hypot(u, v) > 0.76
        ? IRON[u < 0 ? 0 : 2]
        : pick(COPPER, 1 + u + v),
  );
  for (const x of [14, 74]) layer.ellipse(x + 2, 13, 1.6, 1.6, IRON[0]);
  return finish(layer);
}

/** Entrada da mina na cidade: um pórtico de pedra e madeira descendo para o escuro. */
function gate() {
  const layer = new Layer(108, 88);
  layer.ellipse(54, 52, 50, 46, (x, y, u, v) =>
    y > 84
      ? null
      : pick(
          ['#ffe0b0', '#eeb67c', '#cf8a5c', '#a4634e', '#774650'],
          1.4 + u * 1.2 + v + (fractalNoise(x / 8, y / 6) - 0.5) * 3,
        ),
  );
  layer.ellipse(54, 58, 30, 34, (_x, y) =>
    y > 84 ? null : y < 44 ? '#120d1f' : y < 66 ? '#1d1530' : '#2d2040',
  );
  for (const [y, tone] of [
    [72, 3],
    [77, 2],
    [82, 1],
  ])
    box(layer, 30 - (y - 72) / 2, y, 79 + (y - 72) / 2, y + 4, (x) =>
      pick(TIMBER, tone + (x > 60 ? 0.6 : 0)),
    );
  box(layer, 22, 28, 31, 86, plank(22, 31));
  box(layer, 78, 28, 87, 86, plank(78, 87));
  box(layer, 14, 20, 95, 31, beam(20, 31));
  for (const x of [26, 82]) layer.ellipse(x, 25, 2, 2, IRON[1]);
  // Emblema: picareta sobre um coração de brasa.
  layer.ellipse(50, 13, 5, 5, EMBER[3]).ellipse(58, 13, 5, 5, EMBER[4]);
  layer.polygon(
    [
      [45, 14],
      [63, 14],
      [54, 24],
    ],
    (x) => EMBER[x < 54 ? 3 : 4],
  );
  layer.ellipse(49, 12, 1.6, 1.4, EMBER[1]);
  return finish(layer);
}
function gateShut() {
  const layer = new Layer(108, 88);
  for (const [x, y, r, seed] of [
    [38, 72, 15, 1],
    [68, 70, 17, 2],
    [54, 56, 15, 3],
    [44, 46, 9, 4],
    [66, 47, 9, 5],
  ])
    layer.ellipse(
      x,
      y,
      r,
      r * 0.86,
      round(['#ffe0b0', '#eeb67c', '#cf8a5c', '#a4634e', '#774650'], seed, 1.4),
    );
  return finish(layer);
}

function lamp() {
  const layer = new Layer(26, 56);
  box(layer, 5, 6, 8, 54, plank(5, 8));
  box(layer, 5, 6, 20, 9, beam(6, 9));
  box(layer, 16, 9, 18, 13, IRON[2]);
  layer.ellipse(17, 20, 6.5, 8, (_x, _y, u, v) => pick(EMBER, 0.4 + Math.hypot(u, v) * 3));
  box(layer, 11, 12, 24, 14, IRON[2]);
  box(layer, 12, 27, 23, 29, IRON[3]);
  for (let y = 14; y < 27; y++) layer.set(12, y, IRON[1]).set(22, y, IRON[3]);
  box(layer, 2, 51, 12, 54, TIMBER[3]);
  return finish(layer);
}

function crystal(w, h, spikes) {
  const layer = new Layer(w, h);
  for (const [x, base, tall, half, lean] of spikes) {
    const top = base - tall;
    layer.polygon(
      [
        [x - half, base],
        [x - half + lean * 0.7, top + half * 1.6],
        [x + lean, top],
        [x + half + lean * 0.7, top + half * 1.8],
        [x + half, base],
      ],
      (px, py) => {
        const mid = x + lean * (1 - (py - top) / tall);
        const k = (py - top) / tall;
        return px < mid - half * 0.35
          ? EMBER[k < 0.35 ? 0 : 1]
          : px < mid + half * 0.3
            ? EMBER[k < 0.5 ? 2 : 3]
            : EMBER[k < 0.6 ? 3 : 4];
      },
    );
  }
  layer.ellipse(w / 2, h - 5, w * 0.4, 4, round(ROCK, 2));
  return finish(layer);
}

function crates() {
  const layer = new Layer(58, 48);
  const crate = (x, y, size) => {
    box(layer, x, y, x + size, y + size, (px, py) => {
      const edge = px < x + 3 || px >= x + size - 3 || py < y + 3 || py >= y + size - 3;
      const cross = Math.abs(px - x - (py - y)) < 2;
      return pick(TIMBER, (edge ? 0.4 : cross ? 0.9 : 2) + (px - x) / size);
    });
  };
  crate(28, 20, 26);
  crate(4, 24, 22);
  crate(16, 4, 21);
  return finish(layer);
}

function tools() {
  const layer = new Layer(44, 40);
  layer.ellipse(22, 34, 19, 5, round(ROCK, 5));
  for (const [x, y, r] of [
    [10, 31, 5],
    [32, 31, 6],
  ])
    layer.ellipse(x, y, r, r * 0.8, round(EMBER.slice(1), 1));
  layer.stroke(
    bezier([24, 36], [22, 26], [20, 16], [18, 8]),
    () => 1.8,
    (_t, u) => pick(TIMBER, 1 + u),
  );
  layer.stroke(
    bezier([4, 15], [10, 5], [24, 4], [33, 11]),
    (t) => 1.2 + Math.sin(t * Math.PI) * 1.8,
    (_t, u) => pick(IRON, 1.4 + u * 1.3),
  );
  return finish(layer);
}

function gear(layer, cx, cy, r, ramp) {
  layer.ellipse(cx, cy, r + 3, r + 3, (_x, _y, u, v) => {
    const d = Math.hypot(u, v) * (r + 3);
    if (d > r && Math.cos(Math.atan2(v, u) * 9) < 0.1) return null;
    if (d < r * 0.28) return INK;
    return pick(ramp, 1.4 + u + v + (d < r * 0.68 ? 0.8 : 0));
  });
}
function gears() {
  const layer = new Layer(54, 44);
  gear(layer, 20, 24, 14, COPPER);
  gear(layer, 40, 30, 9, IRON);
  layer.ellipse(26, 40, 22, 3.6, round(ROCK, 8));
  return finish(layer);
}

/** O carrinho em duas peças: a de trás e a borda da frente, para o herói ficar dentro. */
const cart = (isFront) => () => {
  const layer = new Layer(48, 36);
  if (!isFront) {
    layer.ellipse(24, 11, 20, 6, IRON[5]);
    layer.ellipse(24, 10, 20, 6, (_x, _y, u, v) =>
      Math.hypot(u, v) > 0.8 ? IRON[u < 0 ? 0 : 2] : v < 0.5 ? IRON[5] : null,
    );
    return finish(layer);
  }
  layer.polygon(
    [
      [4, 11],
      [44, 11],
      [39, 28],
      [9, 28],
    ],
    (x, y) => {
      const curve = 11 + Math.sqrt(Math.max(0, 1 - ((x - 24) / 20) ** 2)) * 5;
      if (y < curve) return null;
      if (y < curve + 3) return COPPER[x < 20 ? 0 : x < 34 ? 1 : 2];
      return pick(IRON, 1.2 + ((x - 4) / 40) * 2.4 + (x % 11 === 2 ? 1 : 0));
    },
  );
  for (const x of [13, 35])
    layer.ellipse(x, 29, 5.5, 5.5, (_x, _y, u, v) =>
      Math.hypot(u, v) < 0.3
        ? COPPER[1]
        : Math.hypot(u, v) > 0.72
          ? IRON[u + v < 0 ? 1 : 3]
          : IRON[4],
    );
  return finish(layer);
};

const lever = (isOn) => () => {
  const layer = new Layer(40, 44);
  box(layer, 7, 34, 33, 42, (x, y) => pick(IRON, 1 + (x - 7) / 11 + (y > 39 ? 1 : 0)));
  gear(layer, 20, 33, 8, COPPER);
  const tip = isOn ? [32, 9] : [8, 9];
  layer.stroke(
    (t) => [20 + (tip[0] - 20) * t, 32 + (tip[1] - 32) * t],
    () => 1.8,
    (_t, u) => pick(IRON, 1.2 + u),
  );
  layer.ellipse(tip[0], tip[1], 5, 5, (_x, _y, u, v) =>
    pick(isOn ? ['#f0fffb', '#a6fff0', '#4fe3dc', '#2aa3b8'] : EMBER.slice(1), 1 + u + v),
  );
  return finish(layer);
};

function vent() {
  const layer = new Layer(34, 20);
  layer.ellipse(17, 10, 15, 8, (x, y, u, v) =>
    pick(ROCK, 0.8 + u * 0.8 + v * 0.8 + (fractalNoise(x / 3, y / 3) - 0.5) * 2),
  );
  layer.ellipse(17, 10, 10, 5, ROCK[5]);
  layer.ellipse(17, 11, 8, 3.4, EMBER[5]);
  return finish(layer);
}

/** Labareda de quatro quadros. */
function flame() {
  const sheet = new Layer(30 * 4, 58);
  for (let frame = 0; frame < 4; frame++) {
    const cx = 15 + frame * 30;
    for (let y = 2; y < 56; y++)
      for (let x = -14; x < 15; x++) {
        const k = (y - 2) / 54;
        const sway = Math.sin(k * 7 + frame * 1.6) * 3 * (1 - k);
        const half =
          2 +
          Math.sin(Math.min(1, k * 1.15) * Math.PI * 0.62) * 9.5 +
          (fractalNoise(x / 3 + frame * 7, y / 4 + frame * 11) - 0.5) * 9;
        const d = Math.abs(x - sway) / Math.max(1, half);
        if (d < 1) sheet.set(cx + x, y, pick(EMBER, d * 3.6 + (1 - k) * 1.8 - 0.4));
      }
  }
  return finish(sheet);
}

/** Uma parede de pedra que é, na verdade, o peito de alguém. */
function heart() {
  const layer = new Layer(236, 150);
  layer.ellipse(118, 104, 114, 100, (x, y, u, v) => {
    if (y > 146) return null;
    const plate =
      Math.floor((x + fractalNoise(x / 20, y / 20) * 34) / 24) +
      Math.floor((y + fractalNoise(x / 16, y / 22) * 26) / 19) * 5;
    const tone =
      0.5 +
      Math.abs(u) * 1.8 +
      (v + 1) * 0.7 +
      ((plate * 7) % 5) * 0.28 +
      (fractalNoise(x / 4, y / 4) - 0.5) * 1.6;
    return pick(['#f0b98a', '#cf8a68', '#a5645a', '#7c4653', '#573348', '#3c253c'], tone);
  });
  // Costelas de pedra se abrindo para os lados.
  for (const side of [-1, 1])
    for (const [y, reach, drop] of [
      [38, 74, 18],
      [62, 92, 22],
      [88, 98, 26],
      [114, 92, 24],
    ])
      layer.stroke(
        bezier(
          [118 + side * 24, y],
          [118 + side * 48, y - 14],
          [118 + side * reach * 0.86, y - 6],
          [118 + side * reach, y + drop],
        ),
        (t) => 6.4 - t * 2.6,
        (_t, u) =>
          pick(['#ffdcae', '#e6a47a', '#b97462', '#875058', '#5c364a'], 1.5 + u * side * 1.7),
      );
  layer.ellipse(118, 84, 34, 38, (x, y, u, v) => {
    const d = Math.hypot(u, v);
    const crack = Math.abs(fractalNoise(x / 11, y / 11) - 0.5) * 12;
    if (d > 0.86) return '#3c253c';
    return pick(EMBER, d * 3.4 + (crack < 0.8 ? -1 : 0.9));
  });
  return finish(layer);
}
function piece() {
  const layer = new Layer(26, 36);
  layer.polygon(
    [
      [13, 1],
      [24, 15],
      [15, 34],
      [3, 19],
    ],
    (x, y) => ['#ffffff', '#a6f4ee', '#6ef3e0', '#38b6cf'][(x > 13 ? 2 : 0) + (y > 17 ? 1 : 0)],
  );
  return finish(layer);
}

export const MINE_ART = {
  lift,
  gate,
  'gate-shut': gateShut,
  lamp,
  'crystal-big': () =>
    crystal(44, 54, [
      [12, 48, 26, 6, -5],
      [32, 48, 30, 7, 5],
      [22, 50, 46, 8, -1],
    ]),
  'crystal-small': () =>
    crystal(26, 24, [
      [8, 20, 12, 4, -3],
      [16, 21, 18, 4, 2],
    ]),
  crates,
  tools,
  gears,
  'cart-back': cart(false),
  'cart-front': cart(true),
  lever: lever(false),
  'lever-on': lever(true),
  vent,
  flame,
  heart,
  piece,
};
