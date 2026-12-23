import { bezier } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { pick, round } from '../roots/props.mjs';
import { INK } from '../world/palette.mjs';
import { block, ScaledLayer } from './scaled.mjs';

const SIZE = { width: 340, height: 262 };
const SCALE = 0.64;
export const GULA_FRAME = {
  width: Math.round(SIZE.width * SCALE),
  height: Math.round(SIZE.height * SCALE),
  frames: 18,
};
const CX = 170;

const PALE = ['#e9dccb', '#c3aaa6', '#94788a', '#64506f', '#413554', '#29213c'];
const COAT = ['#a03a58', '#722444', '#4c1836', '#32102a', '#200b20', '#140818'];
const RAG = ['#e2d6c4', '#b9a59d', '#87727f', '#594a62', '#382f48'];
const HAIR = ['#5c3d5c', '#3c2744', '#251831', '#170f22'];
const TEETH = ['#fff3cf', '#e3c894', '#ac8560', '#6a4a48'];
const MAW = ['#050208', '#17061a', '#380c2a', '#6e1a3c'];
const LIGHT = ['#ffffff', '#c9fff6', '#6ef3e0', '#38b6cf', '#1f6f96'];
const STAIN = '#4c1836';

const REST = { left: [44, 238], right: [296, 238], jaw: 0.1, belly: 0.12, eyes: 'glow', up: 0 };
const breath = (i) => ({ ...REST, up: [0, 2, 4, 2][i], belly: [0.1, 0.14, 0.2, 0.14][i] });
/** Quadros: 0-3 respira, 4-5 joga prato, 6-7 varre, 8-10 suga, 11 morde, 12-13 engasga, 14 cansado, 15-16 oferece, 17 sente gosto. */
const POSES = [
  ...[0, 1, 2, 3].map(breath),
  { ...REST, left: [36, 74], leftFist: true, up: -4, jaw: 0.3 },
  { ...REST, left: [98, 226], up: 6, jaw: 0.45, lean: 5 },
  { ...REST, right: [304, 150], rightFist: true, jaw: 0.3, lean: 6 },
  { ...REST, right: [60, 214], rightFist: true, jaw: 0.5, up: 8, lean: -8 },
  { ...REST, left: [34, 216], right: [306, 216], jaw: 0.72, belly: 0.55, up: -4, eyes: 'wide' },
  { ...REST, left: [30, 212], right: [310, 212], jaw: 0.9, belly: 0.85, up: -6, eyes: 'wide' },
  { ...REST, left: [32, 214], right: [308, 214], jaw: 1, belly: 1, up: -4, eyes: 'wide' },
  { ...REST, left: [70, 240], right: [270, 240], jaw: 0, belly: 0, up: 16, eyes: 'wide' },
  { ...REST, left: [134, 176], right: [206, 178], jaw: 0.5, belly: 0.4, eyes: 'pain', up: 2 },
  { ...REST, left: [132, 170], right: [208, 172], jaw: 0.62, belly: 0.5, eyes: 'pain', up: -4 },
  { ...REST, left: [62, 246], right: [278, 246], jaw: 0, belly: 0.05, eyes: 'tired', up: 24 },
  { ...REST, left: [118, 216], palm: true, jaw: 0.02, belly: 0.3, eyes: 'soft', up: 10, lean: -5 },
  { ...REST, left: [118, 213], palm: true, jaw: 0.02, belly: 0.4, eyes: 'soft', up: 12, lean: -5 },
  { ...REST, left: [140, 214], right: [200, 214], jaw: 0, belly: 0, eyes: 'human', up: 20 },
];

/** Mão de dedos longos demais. */
function hand(layer, [x, y], side, { isFist, isPalm }) {
  if (isPalm) {
    layer.ellipse(x, y + 4, 25, 11, round(PALE, 3, 0.9));
    for (let i = 0; i < 4; i++)
      layer.stroke(
        bezier(
          [x + side * (4 - i * 9), y + 4],
          [x + side * (10 - i * 11), y + 16],
          [x + side * (12 - i * 12), y + 14],
          [x + side * (12 - i * 13), y + 5],
        ),
        (t) => 5 - t * 2,
        (_t, u) => pick(PALE, 1 + u),
      );
    return;
  }
  layer.ellipse(x, y, 21, 15, round(PALE, 3, 1.1));
  for (let i = 0; i < 4; i++) {
    const fx = x + (i - 1.5) * 11;
    if (isFist) {
      layer.ellipse(fx, y + 7, 6.6, 8, (_x, _y, u, v) => pick(PALE, 1.7 + u + v));
      continue;
    }
    layer.stroke(
      bezier([fx, y + 2], [fx + side, y + 10], [fx + side * 3, y + 16], [fx + side * 2, y + 24]),
      (t) => 5.6 - t * 2.6,
      (t, u) => (t > 0.86 ? '#2b1a2c' : pick(PALE, 1.5 + u + (Math.abs(t - 0.45) < 0.07 ? 1 : 0))),
    );
  }
  layer.ellipse(x - side * 20, y + 4, 8, 6, round(PALE, 5, 1.1));
}

function arm(layer, from, to) {
  const out = to[0] < from[0] ? -1 : 1;
  const mid = [(from[0] + to[0]) / 2 + out * 32, (from[1] + to[1]) / 2 - 16];
  layer.stroke(
    bezier(from, mid, mid, to),
    (t) => 34 - t * 15,
    (t, u) => pick(COAT, 1.7 + u * 1.5 + (Math.sin(t * 24) > 0.75 ? 0.8 : 0)),
  );
  layer.ellipse(to[0], to[1] - 3, 20, 13, (x, _y, u, v) =>
    pick(RAG, 1.4 + u + v + (Math.floor(x / 4) % 2 ? 0.5 : 0)),
  );
}

/** Dentes desiguais numa curva. `down` é o tanto que ela afunda no meio. */
function teeth(layer, cx, y, half, down, count, size, flip) {
  for (let i = 0; i < count; i++) {
    const k = (i + 0.5) / count;
    const x = cx - half + k * half * 2;
    const top = y + Math.sin(k * Math.PI) * down;
    const long = size * (0.72 + ((i * 7) % 5) * 0.13) * (0.55 + Math.sin(k * Math.PI) * 0.6);
    const wide = (half / count) * 0.9;
    layer.polygon(
      [
        [x - wide, top],
        [x + wide, top],
        [x + wide * 0.35, top + long * flip],
        [x - wide * 0.4, top + long * flip],
      ],
      (px) => pick(TEETH, 0.4 + (px - x) / wide + (i % 4 === 2 ? 1.2 : 0)),
    );
  }
}

/** A barriga costurada. Aberta, mostra a luz de todo mundo que ele já engoliu. */
function belly(layer, y, open, frame) {
  const half = 66;
  const tall = 4 + open * 42;
  layer.ellipse(CX, y, half + 5, tall + 7, COAT[4]);
  layer.ellipse(CX, y, half, tall, (px, py, u, v) => {
    const d = Math.hypot(u * 0.8, v);
    const swirl = fractalNoise(px / 11 + frame * 2, py / 9);
    return open < 0.08 ? MAW[1] : pick(LIGHT, d * 3.6 + swirl * 1.8 - 0.4);
  });
  // Rostos flutuando lá dentro.
  if (open > 0.35)
    for (const [dx, dy, r] of [
      [-32, 2, 9],
      [2, -6, 11],
      [34, 4, 9],
    ]) {
      const [fx, fy] = [CX + dx, y + dy * open];
      layer.ellipse(fx, fy, r, r * 1.15, LIGHT[1]);
      for (const e of [-1, 1]) layer.ellipse(fx + e * r * 0.4, fy - 2, 1.7, 2.6, LIGHT[4]);
      layer.ellipse(fx, fy + r * 0.55, 2.2, 3, LIGHT[4]);
    }
  if (open > 0.3) {
    teeth(layer, CX, y - tall * 0.92, half * 0.86, -3, 11, 9 + open * 9, 1);
    teeth(layer, CX, y + tall * 0.92, half * 0.86, 3, 11, 8 + open * 8, -1);
  } else
    for (let i = -5; i <= 5; i++)
      layer.stroke(
        (t) => [CX + i * 11 + (t - 0.5) * 5, y - 10 + t * 20],
        () => 1.7,
        TEETH[2],
      );
}

function face(layer, cx, hy, pose) {
  const { jaw, eyes } = pose;
  const drop = jaw * 34;
  // Papada em dobras, e a cabeça em pera.
  for (const [dy, rx] of [
    [64, 74],
    [50, 70],
  ])
    layer.ellipse(cx, hy + dy + drop * 0.6, rx, 22, round(PALE, dy, 1.6));
  layer.ellipse(cx, hy + 24 + drop * 0.5, 68, 40 + drop * 0.55, (x, y, u, v) =>
    pick(PALE, 1.5 + u * 1.2 + v * 0.9 + (fractalNoise(x / 9, y / 9) - 0.5) * 1.1),
  );
  layer.ellipse(cx, hy - 8, 54, 42, (x, y, u, v) =>
    pick(PALE, 1.5 + u * 1.2 + v * 0.5 + (fractalNoise(x / 9, y / 9) - 0.5) * 0.9),
  );
  for (const side of [-1, 1]) {
    layer.ellipse(cx + side * 56, hy + 4, 9, 15, round(PALE, 2, 1.6));
    layer.ellipse(cx + side * 52, hy - 15, 8, 14, round(HAIR, 1));
  }
  // Sombra do chapéu em cima dos olhos.
  if (eyes !== 'human')
    layer.ellipse(cx, hy - 20, 51, 21, (_x, _y, u, v) =>
      v > 0.45 + Math.cos(u * 9) * 0.12 ? null : pick(PALE, 4 + Math.abs(u) * 0.9),
    );
  for (const side of [-1, 1]) {
    const [x, y] = [cx + side * 22, hy - 12];
    if (eyes === 'human') {
      layer.ellipse(x, y, 9, 8, '#ffffff').ellipse(x, y + 1, 5, 5, '#5a3a4c');
      layer.dot(x - 2, y - 1, '#ffffff').dot(x - 1, y - 1, '#ffffff');
      layer.ellipse(x + side * 4, y + 12, 2.6, 4, LIGHT[1]);
      continue;
    }
    layer.ellipse(x, y, 14, eyes === 'tired' ? 8 : 12, MAW[0]);
    if (eyes === 'pain') {
      for (let i = -6; i <= 6; i++)
        for (const w of [0, 1])
          layer.dot(x + i + w, y + i * 0.7, LIGHT[2]).dot(x + i + w, y - i * 0.7, LIGHT[2]);
      continue;
    }
    const size = { glow: 3.6, wide: 5.6, soft: 7.4, tired: 2.8 }[eyes];
    layer.ellipse(x, y + 1, size + 2.4, size + 2, LIGHT[4]);
    layer.ellipse(x, y + 1, size, size * (eyes === 'tired' ? 0.6 : 1), LIGHT[2]);
    layer.ellipse(x, y + 1, size * 0.5, size * 0.5, LIGHT[0]);
  }
  mouth(layer, cx, hy + 24, pose);
  // Nariz caído e bigode ensebado, com pontas em gancho.
  layer.ellipse(cx, hy + 6, 14, 12, round(['#d8a79c', '#b07a80', '#80566c', '#553c56'], 4, 0.6));
  for (const side of [-1, 1])
    layer.stroke(
      bezier(
        [cx + side * 3, hy + 16],
        [cx + side * 30, hy + 8],
        [cx + side * 58, hy + 34],
        [cx + side * 74, hy + 8],
      ),
      (t) => 6 - t * 4.6,
      (_t, u) => pick(HAIR, 0.8 + u),
    );
}

function mouth(layer, cx, y, { jaw, eyes }) {
  if (eyes === 'tired' || eyes === 'human') {
    const bend = eyes === 'human' ? -9 : 9;
    layer.stroke(
      bezier(
        [cx - 30, y + 12 + bend],
        [cx - 12, y + 12],
        [cx + 12, y + 12],
        [cx + 30, y + 12 + bend],
      ),
      () => 2.4,
      INK,
    );
    return;
  }
  const half = 52 - jaw * 8;
  const tall = 7 + jaw * 40;
  // De orelha a orelha.
  layer.ellipse(cx, y + 6 + tall * 0.7, half, tall, (_x, _y, u, v) =>
    v < -0.7 + Math.abs(u) * 0.1 ? null : pick(MAW, Math.hypot(u, v) * 3),
  );
  if (jaw > 0.6) layer.ellipse(cx, y + 6 + tall * 1.25, 24, 11, '#8f2848');
  teeth(layer, cx, y + 4, half * 0.93, 3 + jaw * 4, 13, 12 + jaw * 9, 1);
  teeth(
    layer,
    cx,
    y + 4 + tall * (0.9 + jaw * 0.35),
    half * 0.82,
    7 + jaw * 6,
    12,
    9 + jaw * 8,
    -1,
  );
  // Luz escorrendo dos cantos.
  for (const [side, long] of [
    [-1, 26],
    [1, 17],
  ])
    layer.stroke(
      (t) => [cx + side * (half - 5) + Math.sin(t * 5), y + 14 + t * long],
      (t) => 1.3 + t * 1.7,
      (t) => LIGHT[t > 0.7 ? 1 : 2],
    );
}

function hat(layer, cx, hy, isFlat) {
  const k = isFlat ? 0.66 : 1;
  for (const [dx, dy, r] of [
    [-34, -66, 25],
    [30, -72, 27],
    [4, -88, 32],
    [-16, -58, 24],
    [20, -56, 23],
  ])
    layer.ellipse(cx + dx + 6, hy + dy * k, r, r * 0.86 * k, (x, y, u, v) =>
      fractalNoise(x / 13, y / 13) > 0.66 ? STAIN : pick(RAG, 1 + u * 1.1 + v * 1.2),
    );
  block(layer, cx - 45, Math.round(hy - 48), cx + 45, Math.round(hy - 27), (x) =>
    pick(RAG, 1.3 + (x - cx + 45) / 36 + (x % 9 === 0 ? 1 : 0)),
  );
  block(layer, cx - 45, Math.round(hy - 31), cx + 45, Math.round(hy - 26), COAT[2]);
}

function gula(layer, frame) {
  const pose = POSES[frame];
  const { up, lean = 0, left, right } = pose;
  const swell = pose.belly * 9;
  // Costas de montanha.
  layer.ellipse(CX, 216 + up, 138 + swell, 118 + swell, (x, y, u, v) =>
    pick(COAT, 2 + u * 1.5 + v * 0.7 + (fractalNoise(x / 15, y / 26) - 0.5) * 1.6),
  );
  // Avental sujo.
  layer.ellipse(CX, 236 + up, 90 + swell, 96 + swell, (x, y, u, v) => {
    const stain = fractalNoise(x / 17 + 7, y / 13);
    if (stain > 0.64) return stain > 0.7 ? COAT[2] : COAT[1];
    return pick(RAG, 1.1 + u * 1.4 + v * 0.6 + (fractalNoise(x / 6, y / 30) - 0.5));
  });
  belly(layer, 218 + up * 0.7, pose.belly, frame);
  arm(layer, [CX - 104, 156 + up], left);
  arm(layer, [CX + 104, 156 + up], right);
  const [cx, hy] = [CX + lean, 104 + up];
  face(layer, cx, hy, pose);
  hat(layer, cx, hy, pose.eyes === 'tired' || pose.eyes === 'human');
  hand(layer, left, -1, { isFist: pose.leftFist, isPalm: pose.palm });
  hand(layer, right, 1, { isFist: pose.rightFist });
}

/** O rosto da caixa de conversa. */
function portrait() {
  const size = 56;
  const layer = new ScaledLayer(size / 0.42, size / 0.42, 0.42);
  layer.ellipse(66, 150, 92, 52, (_x, _y, u, v) => pick(COAT, 2 + u * 1.5 + v));
  const pose = { ...REST, jaw: 0.16 };
  face(layer, 66, 60, pose);
  hat(layer, 66, 60, true);
  const canvas = new Canvas(size, size);
  layer.outline(INK).drawTo(canvas, 0);
  return canvas;
}

export const GULA_ART = {
  'gula-face': portrait,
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
