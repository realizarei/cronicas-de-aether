import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { finish, pick, round } from '../roots/props.mjs';
import { INK } from '../world/palette.mjs';
import { EYE, LEAF, SHADE, SPLINTER, STONE, WATER } from './palette.mjs';

/** Lasca da Estrela, escura de tanto tempo cravada. */
const splinter = (isBroken) => () => {
  const layer = new Layer(78, 112);
  layer.ellipse(39, 100, 34, 9, (x, y, u, v) =>
    pick(
      ['#ffb45e', '#c4543f', '#7a2f44'],
      Math.hypot(u, v) * 2.4 + fractalNoise(x / 4, y / 3) - 0.4,
    ),
  );
  if (isBroken) {
    for (const [x, tall] of [
      [24, 13],
      [38, 18],
      [53, 11],
    ])
      layer.polygon(
        [
          [x - 7, 102],
          [x - 3, 102 - tall],
          [x + 4, 100 - tall * 0.7],
          [x + 7, 102],
        ],
        (px) => (px < x ? SPLINTER[1] : SPLINTER[3]),
      );
    return finish(layer);
  }
  for (const [x, base, tall, half, lean] of [
    [18, 100, 44, 9, -9],
    [60, 100, 50, 9, 10],
    [39, 104, 98, 15, 3],
  ]) {
    const top = base - tall;
    layer.polygon(
      [
        [x - half * 0.7, base],
        [x - half + lean * 0.5, top + tall * 0.42],
        [x + lean, top],
        [x + half + lean * 0.5, top + tall * 0.36],
        [x + half * 0.7, base],
      ],
      (px, py) => {
        const k = (py - top) / tall;
        const mid = x + lean * (1 - k);
        return px < mid - half * 0.3
          ? SPLINTER[k < 0.3 ? 0 : 1]
          : px < mid + half * 0.25
            ? SPLINTER[2]
            : SPLINTER[k < 0.55 ? 3 : 4];
      },
    );
  }
  return finish(layer);
};

function boulder() {
  const layer = new Layer(48, 48);
  layer.ellipse(24, 24, 21, 21, (x, y, u, v) => {
    const chip = Math.abs(fractalNoise(x / 8, y / 8) - 0.5);
    return chip < 0.03
      ? STONE[6]
      : pick(STONE, 2 + u * 1.3 + v * 1.4 + (fractalNoise(x / 5, y / 5) - 0.5) * 2);
  });
  return finish(layer);
}

function outcrop() {
  const layer = new Layer(66, 72);
  layer.polygon(
    [
      [6, 66],
      [10, 34],
      [20, 12],
      [34, 4],
      [50, 18],
      [58, 42],
      [62, 66],
    ],
    (x, y) => pick(STONE, 0.6 + (x - 8) / 15 + Math.sin((y + x * 0.4) / 4) * 0.5),
  );
  layer.ellipse(34, 66, 30, 5, round(STONE.slice(2), 2));
  return finish(layer);
}

function pool() {
  const layer = new Layer(116, 50);
  layer.ellipse(58, 26, 56, 22, (x, y, u, v) =>
    pick(STONE, 2.4 + u + v + (fractalNoise(x / 5, y / 4) - 0.5)),
  );
  layer.ellipse(58, 25, 47, 16, (x, y, u, v) =>
    pick(WATER, 1.6 + v * 1.2 + Math.sin((x + y * 3) / 6) * 0.6 + u * 0.4),
  );
  layer.ellipse(44, 20, 10, 2, WATER[0]).ellipse(74, 29, 7, 1.6, WATER[0]);
  return finish(layer);
}

function palm() {
  const layer = new Layer(72, 84);
  layer.stroke(
    bezier([34, 82], [30, 60], [40, 44], [36, 24]),
    (t) => 4.4 - t * 1.6,
    (t, u) => pick(STONE, 3 + u * 1.4 + (Math.floor(t * 16) % 2 ? 0.8 : 0)),
  );
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.86 + (i / 8) * 1.28);
    const [c, s] = [Math.cos(a), Math.sin(a)];
    layer.stroke(
      bezier(
        [36, 24],
        [36 + c * 14, 20 + s * 13],
        [36 + c * 28, 24 + s * 9],
        [36 + c * 33, 36 + s * 6],
      ),
      (t) => 4.4 - Math.abs(t - 0.4) * 5.4,
      (_t, u) => pick(LEAF, 1.4 + u * 1.2 + (i % 2) * 0.5),
    );
  }
  return finish(layer);
}

function ruin() {
  const layer = new Layer(58, 70);
  for (const [x, top] of [
    [10, 22],
    [38, 34],
  ])
    for (let y = top; y < 66; y++)
      for (let i = 0; i < 12; i++)
        layer.set(
          x + i,
          y,
          pick(
            ['#fff4d8', '#fbdcae', '#e9b987', '#c98f6e', '#99665f'],
            0.6 + i / 4 + (y % 12 === 0 ? 1.2 : 0),
          ),
        );
  for (let x = 4; x < 54; x++)
    for (let y = 14; y < 22; y++)
      if (x < 30 || y > 14 + (x - 30) * 0.4)
        layer.set(
          x,
          (y + Math.max(0, x - 30) * 0.3) | 0,
          pick(['#fff4d8', '#fbdcae', '#e9b987', '#c98f6e'], (y - 14) / 3),
        );
  layer.ellipse(29, 66, 27, 4, round(STONE.slice(1), 4));
  return finish(layer);
}

/** Mão que desce do céu, com a palma para baixo. */
function hand() {
  const layer = new Layer(196, 168);
  const skin = (seed) => (x, y, u, v) =>
    Math.abs(fractalNoise(x / 20 + seed, y / 18) - 0.5) < 0.013
      ? STONE[6]
      : pick(STONE, 1.7 + u * 1.1 + v * 1.2 + (fractalNoise(x / 9 + seed, y / 8) - 0.5) * 1.7);
  for (const [x, y, tall] of [
    [38, 92, 46],
    [76, 104, 58],
    [116, 104, 56],
    [152, 92, 44],
  ]) {
    layer.stroke(
      bezier([x, y - 34], [x - 1, y], [x, y + tall * 0.6], [x, y + tall - 14]),
      (t) => 19 - t * 4,
      (t, u) =>
        pick(
          STONE,
          1.8 + u * 1.5 + (Math.abs(t - 0.45) < 0.03 || Math.abs(t - 0.78) < 0.03 ? 1.4 : 0),
        ),
    );
    layer.ellipse(x, y + tall - 12, 9, 7, (_x, _y, u, v) => pick(STONE, 0.4 + u + v));
  }
  layer.stroke(
    bezier([164, 50], [190, 66], [190, 92], [176, 108]),
    (t) => 17 - t * 4,
    (_t, u) => pick(STONE, 2 + u * 1.4),
  );
  layer.ellipse(98, 54, 82, 48, skin(3));
  // Punho que some na nuvem de areia.
  layer.stroke(
    (t) => [98, 34 - t * 40],
    () => 48,
    (_t, u) => pick(STONE, 2.2 + u * 1.5),
  );
  return finish(layer);
}

/** Olho: 0 fechado, 1 entreaberto, 2 aberto, 3 calmo. */
function eye() {
  const [W, H] = [176, 96];
  const canvas = new Canvas(W * 4, H);
  for (let frame = 0; frame < 4; frame++) {
    const layer = new Layer(W, H);
    const open = [0, 12, 30, 20][frame];
    layer.ellipse(88, 50, 74, 38, (x, y, u, v) =>
      pick(STONE, 2.2 + u * 0.8 + v * 1.2 + (fractalNoise(x / 9, y / 8) - 0.5) * 1.5),
    );
    if (open) {
      const glow = frame === 3 ? ['#ffffff', '#e8fff6', '#a6f0dc', '#5fc6b8', '#3a8f98'] : EYE;
      layer.ellipse(88, 52, 60, open, (_x, _y, u, v) => pick(glow, Math.hypot(u, v) * 3.6));
      layer.ellipse(88, 52, frame === 3 ? 17 : 8, open * 0.86, SHADE[5]);
      layer.ellipse(82, 52 - open * 0.4, 4, 3, '#ffffff');
    }
    layer.stroke(
      bezier([28, 52], [58, 54 - open * 1.3], [118, 54 - open * 1.3], [148, 52]),
      () => 3,
      INK,
    );
    layer.stroke(
      bezier([28, 52], [58, 56 + (open || 10) * 1.2], [118, 56 + (open || 10) * 1.2], [148, 52]),
      () => 2.6,
      SHADE[5],
    );
    layer.drawTo(canvas, frame * W);
  }
  return canvas;
}

/** Areia despencando numa cortina que fecha o caminho. */
function curtain() {
  const layer = new Layer(150, 92);
  for (let y = 0; y < 90; y++)
    for (let x = 4; x < 146; x++) {
      const strand = fractalNoise(x / 3, y / 46);
      if (strand > 0.36 + Math.abs(x - 75) / 560)
        layer.set(
          x,
          y,
          pick(
            ['#fff6d8', '#ffe2a0', '#f8c66e', '#e8a254', '#c97a4a'],
            (strand - 0.2) * 6 + Math.sin(y / 5) * 0.3,
          ),
        );
    }
  layer.ellipse(75, 84, 72, 8, (x, y) =>
    pick(['#fff6d8', '#ffe2a0', '#f8c66e', '#e8a254'], 1 + fractalNoise(x / 4, y / 3) * 2),
  );
  const canvas = new Canvas(150, 92);
  layer.drawTo(canvas);
  return canvas;
}

export const AZHAR_ART = {
  splinter: splinter(false),
  'splinter-broken': splinter(true),
  boulder,
  outcrop,
  pool,
  palm,
  ruin,
  hand,
  eye,
  curtain,
};
