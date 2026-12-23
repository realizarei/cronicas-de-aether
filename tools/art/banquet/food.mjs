import { bezier, Layer } from '../layer.mjs';
import { box } from '../mine/props.mjs';
import { fractalNoise } from '../noise.mjs';
import { finish, pick, round } from '../roots/props.mjs';
import { CHINA, CHOCO, CREAM, GOLD, LEAF, STEEL, WINE } from './palette.mjs';
import { block, ScaledLayer } from './scaled.mjs';

const dish = (layer, cx, cy, rx) => {
  layer.ellipse(cx, cy + 2, rx, 7, CHINA[3]);
  layer.ellipse(cx, cy, rx, 6, (_x, _y, u, v) =>
    Math.hypot(u, v) > 0.86 ? GOLD[1] : pick(CHINA, 0.7 + u + v),
  );
};

/** Bolo de três andares com cobertura escorrendo e uma vela acesa. */
function cake() {
  const layer = new Layer(108, 128);
  dish(layer, 54, 116, 50);
  for (const [half, top, tall, ramp] of [
    [42, 78, 38, CREAM],
    [30, 48, 32, WINE],
    [19, 26, 24, CREAM],
  ]) {
    for (let y = top; y < top + tall; y++)
      for (let x = Math.ceil(54 - half); x <= 54 + half; x++) {
        const u = (x - 54) / half;
        const drip = 7 + Math.sin(x * 0.55 + half) * 4 + Math.sin(x * 0.21) * 3;
        const curve = Math.sqrt(1 - u * u) * 5;
        if (y > top + tall - 6 + curve) continue;
        layer.set(
          x,
          y,
          y - top < drip
            ? pick(CREAM, 0.4 + u + 0.6)
            : pick(
                ramp === CREAM ? CHOCO : ['#ffd9d2', '#f3a9b6', '#c67391', '#8f4c74'],
                0.8 + u * 1.2 + ((y - top) % 11 < 2 ? -0.8 : 0),
              ),
        );
      }
    layer.ellipse(54, top, half, 5.5, (_x, _y, u, v) => pick(CREAM, 0.6 + u * 0.8 + v * 0.6));
    for (let i = 0; i < 5; i++) {
      const x = 54 + (i - 2) * half * 0.42;
      layer.ellipse(x, top + tall - 3, 3.6, 3.2, round(i % 2 ? WINE : GOLD, i));
    }
  }
  box(layer, 52, 11, 57, 25, (_x, y) => (Math.floor(y / 3) % 2 ? WINE[1] : CREAM[0]));
  layer.ellipse(54.5, 7, 3, 5, (_x, _y, u, v) => GOLD[Math.hypot(u, v) < 0.5 ? 0 : 2]);
  return finish(layer);
}

function candles() {
  const layer = new Layer(64, 104);
  layer.ellipse(32, 97, 17, 5, round(GOLD.slice(1), 1));
  box(layer, 30, 44, 35, 96, (x, y) => pick(GOLD, 1 + (x - 30) * 0.5 + (y % 14 < 3 ? 1 : 0)));
  for (const side of [-1, 1])
    layer.stroke(
      bezier([32, 62], [32 + side * 14, 68], [32 + side * 24, 60], [32 + side * 23, 44]),
      () => 2.4,
      (_t, u) => pick(GOLD, 1.6 + u),
    );
  for (const [x, y] of [
    [9, 42],
    [32, 40],
    [55, 42],
  ]) {
    layer.ellipse(x, y, 6, 2.6, GOLD[2]);
    box(layer, x - 3, y - 23, x + 3, y - 1, (px, py) =>
      pick(CREAM, 0.6 + (px - x + 3) * 0.4 + (py % 9 === 0 ? 0.6 : 0)),
    );
    layer.ellipse(
      x,
      y - 29,
      3.4,
      6,
      (_x, _y, u, v) => GOLD[Math.hypot(u, v + 0.2) < 0.5 ? 0 : Math.hypot(u, v) < 0.8 ? 1 : 2],
    );
  }
  return finish(layer);
}

function pudding() {
  const layer = new Layer(76, 56);
  dish(layer, 38, 46, 34);
  layer.polygon(
    [
      [20, 14],
      [56, 14],
      [64, 46],
      [12, 46],
    ],
    (x, y) =>
      y < 24 + Math.sin(x * 0.5) * 5
        ? pick(CHOCO, 0.6 + (x - 20) / 24)
        : pick(GOLD, 0.8 + (x - 14) / 26 + (x % 9 < 2 ? 0.7 : 0)),
  );
  layer.ellipse(38, 14, 18, 5, (_x, _y, u, v) => pick(CHOCO, 0.7 + u + v));
  layer.ellipse(38, 9, 4.6, 4.6, round(WINE, 2));
  return finish(layer);
}

function fruit() {
  const layer = new Layer(84, 68);
  for (const [x, y, r, ramp] of [
    [24, 36, 12, WINE],
    [58, 36, 13, GOLD],
    [41, 28, 12, ['#ffb59a', '#f2695f', '#bf3f58', '#842d52']],
    [40, 42, 11, LEAF],
  ]) {
    layer.ellipse(x, y, r, r, round(ramp, x));
    layer.stroke(
      bezier([x, y - r + 2], [x, y - r - 2], [x + 2, y - r - 3], [x + 3, y - r - 5]),
      () => 1,
      CHOCO[2],
    );
  }
  for (let i = 0; i < 9; i++)
    layer.ellipse(
      68 + (i % 3) * 5 - Math.floor(i / 3) * 2,
      38 + Math.floor(i / 3) * 6,
      4,
      4,
      round(['#f1d2ff', '#c08cec', '#8a58c0', '#5e3a95'], i),
    );
  layer.polygon(
    [
      [8, 46],
      [76, 46],
      [64, 62],
      [20, 62],
    ],
    (x, y) => pick(GOLD, 1 + (x - 10) / 26 + (y > 58 ? 1 : 0)),
  );
  layer.ellipse(42, 46, 34, 4, GOLD[1]);
  return finish(layer);
}

function roast() {
  const layer = new Layer(118, 78);
  dish(layer, 59, 64, 54);
  for (const [x, s] of [
    [24, 1],
    [94, -1],
  ])
    for (let i = 0; i < 4; i++)
      layer.ellipse(x + s * i * 4, 60 - (i % 2) * 4, 7, 4, round(LEAF, i));
  layer.ellipse(59, 40, 36, 24, (x, y, u, v) =>
    pick(
      ['#ffd08a', '#f0a052', '#c96f3c', '#944a38', '#643240'],
      0.9 + u * 0.9 + v * 1.4 + (fractalNoise(x / 4, y / 4) - 0.5) * 1.6,
    ),
  );
  for (const side of [-1, 1]) {
    layer.ellipse(
      59 + side * 30,
      48,
      14,
      11,
      round(['#ffd08a', '#f0a052', '#c96f3c', '#944a38'], 3),
    );
    layer.stroke(
      (t) => [59 + side * (40 + t * 13), 50 + t * 7],
      () => 3,
      CREAM[1],
    );
    layer.ellipse(59 + side * 53, 58, 4, 4, CREAM[0]);
  }
  layer.stroke(bezier([36, 27], [44, 18], [66, 16], [80, 25]), () => 1.8, '#fff3cf');
  return finish(layer);
}

function plate() {
  const layer = new Layer(38, 38);
  layer.ellipse(19, 19, 17, 17, (_x, _y, u, v) => {
    const d = Math.hypot(u, v);
    if (d > 0.88) return GOLD[u + v < 0 ? 1 : 3];
    if (Math.abs(d - 0.74) < 0.06) return WINE[1];
    return pick(CHINA, 0.6 + u * 0.8 + v * 0.8 + (Math.abs(d - 0.56) < 0.06 ? 1.2 : 0));
  });
  // Um pedaço faltando, para o giro aparecer.
  for (let a = -0.3; a < 0.3; a += 0.02)
    for (let r = 12; r < 18; r++)
      layer.cells.delete(Math.round(19 + Math.sin(a) * r) * 38 + Math.round(19 + Math.cos(a) * r));
  return finish(layer);
}

/** O garfo de varrer: do tamanho da mesa, deitado, com os dentes para a frente. */
function rake() {
  const layer = new Layer(96, 172);
  layer.polygon(
    [
      [0, 78],
      [44, 74],
      [44, 96],
      [0, 92],
    ],
    (_x, y) => pick(STEEL, 0.8 + (y - 74) / 8),
  );
  layer.polygon(
    [
      [40, 8],
      [58, 4],
      [62, 166],
      [40, 162],
    ],
    (x, y) => pick(STEEL, 0.6 + (x - 40) / 7 + (fractalNoise(x / 5, y / 9) > 0.62 ? 1.4 : 0)),
  );
  for (let i = 0; i < 6; i++) {
    const y = 14 + i * 28.6;
    layer.polygon(
      [
        [56, y - 6],
        [94, y],
        [56, y + 6],
      ],
      (x, py) => (x > 84 ? WINE[2] : pick(STEEL, 1 + (py - y) / 4)),
    );
  }
  return finish(layer);
}

/** A pimenta do bazar da Zuri. Ele não aguenta. */
function pepper() {
  const layer = new Layer(30, 34);
  layer.stroke(
    (t) => [9 + t * 12 + Math.sin(t * 3) * 3, 10 + t * 20],
    (t) => 7.5 - t * 6,
    (t, u) =>
      pick(['#ffe07a', '#ff7a3c', '#e2382e', '#9c1f38', '#5e1634'], 1.6 + u * 1.3 + t * 0.4),
  );
  layer.ellipse(9, 8, 6, 3.4, LEAF[2]).ellipse(10, 4, 1.6, 4, LEAF[1]);
  return finish(layer);
}

/** Metade de um pão comum, queimado de um lado. */
function bread() {
  const layer = new Layer(26, 20);
  layer.ellipse(13, 11, 11, 7, (x, _y, u, v) =>
    x > 17 ? '#2f1c28' : x > 14 ? '#6b3d38' : pick(['#ffe3b0', '#e6b072', '#b87848'], 1 + u + v),
  );
  return finish(layer);
}

function donut() {
  const layer = new ScaledLayer(70, 70, 0.66);
  layer.ellipse(35, 35, 32, 32, (x, y, u, v) => {
    const d = Math.hypot(u, v);
    if (d < 0.3) return null;
    const wave = Math.sin(Math.atan2(v, u) * 7) * 0.06;
    if (d > 0.84 + wave) return pick(GOLD, 2 + u + v);
    const sprinkle = fractalNoise(x / 1.7, y / 1.7) > 0.74;
    return sprinkle
      ? [GOLD[1], '#6fe3d3', '#ffffff', LEAF[1]][(x * 3 + y) % 4]
      : pick(CREAM, 2.2 + u * 0.9 + v * 0.9 - (d > 0.5 && d < 0.6 ? 0.9 : 0));
  });
  return finish(layer);
}

/** Doce dourado: cura quem come, e Gula também. */
function treat() {
  const layer = new Layer(32, 36);
  layer.polygon(
    [
      [7, 20],
      [25, 20],
      [22, 34],
      [10, 34],
    ],
    (x) => (x % 4 < 2 ? GOLD[3] : GOLD[2]),
  );
  for (const [y, r] of [
    [19, 12],
    [13, 9],
    [7, 5.5],
  ])
    layer.ellipse(16, y, r, r * 0.55, round(GOLD, y, 0.4));
  layer.ellipse(16, 4, 3, 3, '#a6f4ee');
  return finish(layer);
}

/** Convidado de costas, comendo sem parar. */
const guest = (cloth, hair, size, look) => () => {
  const layer = new Layer(78, 100);
  const top = 100 - 70 * size;
  layer.ellipse(39, 100, 34 * size, 46 * size, (_x, _y, u, v) => pick(cloth, 1.2 + u + v * 0.5));
  layer.ellipse(39, top + 10, 18 * size, 19 * size, (x, y, u, v) =>
    pick(hair, 1.2 + u + v * 0.7 + Math.sin(x * 0.7 + y * 0.2) * 0.3),
  );
  if (look === 'bun') layer.ellipse(39, top - 10 * size, 9 * size, 8 * size, round(hair, 4));
  if (look === 'turban')
    for (let i = 0; i < 3; i++)
      layer.ellipse(39, top + 6 - i * 6, (20 - i * 3) * size, 7 * size, round(GOLD, i));
  if (look === 'tail')
    layer.stroke(
      bezier([39, top + 20], [30, top + 36], [48, top + 48], [40, top + 62]),
      (t) => 6 - t * 3,
      (_t, u) => pick(hair, 1.3 + u),
    );
  return finish(layer);
};

/** Porta do banquete, que só existe no espelho do Oásis. */
function door() {
  const layer = new Layer(76, 104);
  layer.ellipse(38, 40, 34, 38, (_x, y, u, v) =>
    y > 40 ? null : Math.hypot(u, v) > 0.82 ? pick(GOLD, 1.2 + u + v) : null,
  );
  for (const x of [4, 64]) box(layer, x, 40, x + 8, 102, (px) => pick(GOLD, 1 + (px - x) * 0.3));
  layer.ellipse(38, 40, 27, 31, (_x, y, u, v) =>
    y > 41 ? null : pick(['#ffffff', '#fff3cf', '#ffdf94', '#ffb45e'], Math.hypot(u, v) * 2.4),
  );
  box(layer, 12, 40, 64, 102, (x, y) =>
    pick(['#ffffff', '#fff3cf', '#ffdf94', '#ffb45e'], Math.abs(x - 38) / 13 + (y > 90 ? 0.6 : 0)),
  );
  // Um garfo e uma faca cruzados em cima.
  for (const s of [-1, 1])
    layer.stroke(
      (t) => [38 + s * (t * 20 - 10), 4 + t * 14],
      () => 1.3,
      STEEL[1],
    );
  layer.ellipse(38, 11, 3, 3, WINE[1]);
  return finish(layer);
}

export const FOOD_ART = {
  cake,
  candles,
  pudding,
  fruit,
  roast,
  plate,
  donut,
  treat,
  rake,
  pepper,
  bread,
  door,
  'guest-a': guest(['#6fe3d3', '#2fb0b3', '#247b91', '#234f70'], CHOCO.slice(2), 1, 'bun'),
  'guest-b': guest(WINE, ['#fff4d8', '#fbdcae', '#e9b987', '#c98f6e'], 1.06, 'turban'),
  'guest-c': guest(['#c08cec', '#8a58c0', '#5e3a95', '#3f2869'], CHOCO, 1.1),
  'guest-kid': guest(
    ['#ffe07a', '#f6b13f', '#c4742f', '#874536'],
    ['#f59a4e', '#d96f33', '#a84a2a', '#752f28'],
    0.74,
    'tail',
  ),
};
