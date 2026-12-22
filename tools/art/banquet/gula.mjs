import { bezier } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { pick, round } from '../roots/props.mjs';
import { INK } from '../world/palette.mjs';
import { CREAM, GOLD, SKIN, WINE } from './palette.mjs';
import { block, ScaledLayer } from './scaled.mjs';

const SIZE = { width: 288, height: 232 };
const SCALE = 0.66;
export const GULA_FRAME = {
  width: Math.round(SIZE.width * SCALE),
  height: Math.round(SIZE.height * SCALE),
  frames: 10,
};
const CX = 144;
/** Quadros: 0-1 rindo, 2 jogando prato, 3 garfo no alto, 4-5 sugando, 6 mordida, 7-8 engasgado, 9 cansado. */

const HAIR = ['#8a5a78', '#643c60', '#452848', '#2e1b36'];
const LIGHT = ['#ffffff', '#c9fff6', '#6ef3e0', '#38b6cf'];

function hand(layer, x, y, side, isFist) {
  layer.ellipse(x, y, 21, 15, round(SKIN, 3, 0.4));
  for (let i = 0; i < 4; i++) {
    const fx = x + (i - 1.5) * 10;
    if (isFist) layer.ellipse(fx, y + 7, 6, 7, (_x, _y, u, v) => pick(SKIN, 1.4 + u + v));
    else
      layer.stroke(
        (t) => [fx + side * 0, y + 4 + t * 15],
        () => 5.4,
        (_t, u) => pick(SKIN, 1.2 + u),
      );
  }
  layer.ellipse(x - side * 21, y + 3, 7, 6, round(SKIN, 5, 0.4));
}

function sleeve(layer, from, to) {
  const mid = [(from[0] + to[0]) / 2 + (to[0] < CX ? -26 : 26), (from[1] + to[1]) / 2 - 6];
  layer.stroke(
    bezier(from, mid, mid, to),
    (t) => 26 - t * 8,
    (t, u) => pick(WINE, 1.6 + u * 1.3 + (t > 0.9 ? 1 : 0)),
  );
  layer.ellipse(to[0], to[1], 19, 13, (_x, _y, u, v) => pick(CREAM, 0.8 + u + v));
}

function gula(layer, frame) {
  const suck = frame === 4 || frame === 5;
  const choke = frame === 7 || frame === 8;
  const tired = frame === 9;
  const bob = frame === 1 ? 3 : frame === 8 ? 2 : frame === 6 ? 8 : tired ? 12 : 0;
  const swell = suck ? 5 + (frame - 4) * 2 : choke ? -3 : 0;
  // Corpo atrás da mesa.
  layer.ellipse(CX, 206 + bob, 108 + swell, 104 + swell, (x, y, u, v) =>
    pick(
      WINE,
      1.5 +
        u * 1.4 +
        v * 0.8 +
        (fractalNoise(x / 16, y / 16) - 0.5) * 0.9 +
        (Math.abs(Math.abs(u) - 0.78) < 0.02 ? 1 : 0),
    ),
  );
  // Avental com o brilho da luz engolida.
  layer.ellipse(CX, 216 + bob, 74 + swell, 82 + swell, (_x, _y, u, v) => {
    const d = Math.hypot(u, v + 0.16);
    if (d < 0.2) return LIGHT[0];
    if (d < 0.34) return LIGHT[1];
    if (d < 0.5 && !tired) return ['#d9fff8', '#e6fff0'][Math.floor(d * 40) % 2];
    return pick(CREAM, 0.7 + u * 1.2 + v * 0.5);
  });
  layer.polygon(
    [
      [CX, 178 + bob],
      [CX + 9, 196 + bob],
      [CX, 214 + bob],
      [CX - 9, 196 + bob],
    ],
    (x, y) => LIGHT[(x > CX ? 1 : 0) + (y > 196 + bob ? 2 : 1)],
  );
  for (const side of [-1, 1])
    for (const y of [150, 172]) layer.ellipse(CX + side * 78, y + bob, 4.5, 4.5, round(GOLD, y));

  // Braços.
  const left =
    frame === 2
      ? [34, 78]
      : choke
        ? [92, 150 + bob]
        : tired
          ? [58, 204]
          : suck
            ? [22, 196]
            : [36, 206];
  const right =
    frame === 3
      ? [250, 66]
      : choke
        ? [196, 150 + bob]
        : tired
          ? [230, 204]
          : suck
            ? [266, 196]
            : [252, 206];
  sleeve(layer, [CX - 78, 142 + bob], left);
  sleeve(layer, [CX + 78, 142 + bob], right);

  // Lenço, papada e cabeça.
  const hy = 92 + bob - (suck ? 4 : 0);
  layer.ellipse(CX, hy + 42, 56, 20, round(SKIN, 7, 0.5));
  layer.polygon(
    [
      [CX - 48, hy + 44],
      [CX + 48, hy + 44],
      [CX + 24, hy + 62],
      [CX, hy + 78],
      [CX - 24, hy + 62],
    ],
    (x, y) => ((Math.floor(x / 7) + Math.floor(y / 7)) % 2 ? '#ffffff' : WINE[1]),
  );
  layer.ellipse(CX, hy, 61, 50, (x, y, u, v) =>
    pick(SKIN, 1 + u * 1.1 + v * 0.9 + (fractalNoise(x / 12, y / 12) - 0.5) * 0.5),
  );
  for (const side of [-1, 1]) {
    layer.ellipse(CX + side * 60, hy + 4, 10, 13, round(SKIN, 2, 0.4));
    layer.ellipse(CX + side * 37, hy + 12, 14, 10, choke ? '#c08cec' : '#ff9f9a');
    // Costeletas.
    layer.ellipse(CX + side * 55, hy - 14, 8, 14, round(HAIR, 1));
  }
  // Chapéu de cozinheiro.
  const puff = tired ? 0.72 : 1;
  for (const [x, y, r] of [
    [-30, -66, 24],
    [30, -66, 24],
    [0, -76, 29],
    [-14, -54, 22],
    [16, -54, 22],
  ])
    layer.ellipse(CX + x, hy + y * puff, r, r * 0.82 * puff, (_x, _y, u, v) =>
      pick(CREAM, 0.6 + u * 0.8 + v * 0.8),
    );
  block(layer, CX - 42, Math.round(hy - 50), CX + 42, Math.round(hy - 32), (x) =>
    pick(CREAM, 0.8 + (x - CX + 42) / 42 + (x % 9 === 0 ? 0.8 : 0)),
  );
  block(layer, CX - 42, Math.round(hy - 36), CX + 42, Math.round(hy - 32), GOLD[2]);

  // Olhos.
  for (const side of [-1, 1]) {
    const x = CX + side * 23;
    const y = hy - 12;
    if (choke)
      for (let i = -6; i <= 6; i++)
        for (const w of [0, 1])
          layer.dot(x + i + w, Math.round(y + i), INK).dot(x + i + w, Math.round(y - i), INK);
    else if (frame < 2 || frame === 6)
      layer.stroke(
        bezier([x - 9, y + 3], [x - 5, y - 6], [x + 5, y - 6], [x + 9, y + 3]),
        () => 2,
        INK,
      );
    else {
      layer.ellipse(x, y, 9, tired ? 5 : 9, '#ffffff');
      layer.ellipse(x + (tired ? 0 : -side * 1), y + 1, suck ? 3 : 4.6, suck ? 3 : 4.6, INK);
      layer.dot(Math.round(x - 2), Math.round(y - 1), '#ffffff');
    }
    layer.stroke(
      bezier(
        [x - 11, y - 12 - (tired ? side * 3 : side * -2)],
        [x - 4, y - 17],
        [x + 4, y - 17],
        [x + 11, y - 12 + (tired ? side * 3 : side * 2)],
      ),
      () => 2.6,
      HAIR[1],
    );
  }
  // Boca.
  const my = hy + 21;
  if (suck) {
    layer.ellipse(CX, my + 6, 27 + (frame - 4) * 5, 25 + (frame - 4) * 4, (_x, _y, u, v) =>
      Math.hypot(u, v) > 0.86
        ? WINE[1]
        : pick(['#1a0a1c', '#3a1030', '#6a1c40'], Math.hypot(u, v) * 2.4),
    );
    layer.ellipse(CX, my + 22, 15, 8, WINE[0]);
    for (const x of [-13, -4, 5]) block(layer, CX + x, my - 15, CX + x + 8, my - 7, '#ffffff');
  } else if (frame === 6) {
    layer.ellipse(CX, my + 4, 34, 13, CREAM[1]);
    for (let x = -30; x <= 30; x += 9) block(layer, CX + x, my - 6, CX + x + 1, my + 15, SKIN[4]);
    layer.stroke(
      bezier([CX - 34, my + 4], [CX - 12, my + 6], [CX + 12, my + 6], [CX + 34, my + 4]),
      () => 1.4,
      INK,
    );
  } else if (choke) {
    layer.ellipse(CX, my + 5, 15, 12, '#3a1030');
    layer.ellipse(CX + 3, my + 14, 9, 10, WINE[0]);
  } else if (tired)
    layer.stroke(
      bezier([CX - 17, my + 12], [CX - 8, my + 4], [CX + 8, my + 4], [CX + 17, my + 12]),
      () => 1.8,
      INK,
    );
  else {
    layer.ellipse(CX, my + 1, 29, 19, (_x, y, _u, v) =>
      y < my - 1 ? null : v > 0.5 ? WINE[0] : '#3a1030',
    );
    block(layer, CX - 20, my, CX + 20, my + 6, '#ffffff');
  }
  // Bigode enrolado e nariz.
  for (const side of [-1, 1]) {
    layer.stroke(
      bezier(
        [CX + side * 3, my - 6],
        [CX + side * 20, my - 16],
        [CX + side * 34, my + 4],
        [CX + side * 46, my - 9],
      ),
      (t) => 5.6 - t * 3.6,
      (_t, u) => pick(HAIR, 1.2 + u),
    );
    layer.ellipse(CX + side * 45, my - 12, 4, 4, round(HAIR, 1));
  }
  layer.ellipse(CX, my - 13, 12, 9, round(['#ffc6a8', '#f49a8c', '#d06c78', '#8f4a66'], 4, 0.4));

  hand(layer, left[0], left[1] + 6, -1, frame === 2 || choke);
  hand(layer, right[0], right[1] + 6, 1, frame === 3 || choke);
}

export const GULA_ART = {
  gula: () => {
    const { width, height, frames } = GULA_FRAME;
    const canvas = new Canvas(width * frames, height);
    for (let frame = 0; frame < frames; frame++) {
      const layer = new ScaledLayer(SIZE.width, SIZE.height, SCALE);
      gula(layer, frame);
      layer.outline(INK).drawTo(canvas, frame * width);
    }
    return canvas;
  },
};
