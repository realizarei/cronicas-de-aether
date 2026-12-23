// Queima a Vila de Aurora em public/assets/ashes, a partir dos desenhos da própria vila.
// Uso: node tools/art/ashes.mjs [pasta das prévias]. Rode depois de tools/art/village.mjs.
import { mkdirSync } from 'node:fs';
import { AURORA, BUILDINGS, PARTY, PROPS } from '../../src/content/maps/aurora.ts';
import { Layer } from './layer.mjs';
import { createRandom, fractalNoise } from './noise.mjs';
import { Canvas } from './png.mjs';
import { readPng } from './readPng.mjs';
import { finish, pick } from './roots/props.mjs';
import { sheet } from './sea/creatures.mjs';
import { composeMap } from './world/compose.mjs';
import { INK } from './world/palette.mjs';

const FROM = 'public/assets/village';
const OUT = 'public/assets/ashes';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const EMBER = ['#fff0a8', '#ffb040', '#f0603a', '#a82a3c'];
const COAL = [
  [214, 200, 198],
  [150, 136, 146],
  [96, 84, 104],
  [60, 50, 72],
  [36, 28, 48],
  [20, 15, 30],
];

/** Troca a cor por carvão, guardando um pouco do que ela era. */
function char(canvas, at, amount, lift) {
  const [r, g, b] = canvas.data.subarray(at, at + 3);
  const light = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
  const tone = Math.max(0, Math.min(COAL.length - 1, (1 - light) * 4.2 + lift));
  const coal = COAL[Math.round(tone)];
  [r, g, b].forEach((value, i) => {
    canvas.data[at + i] = Math.round(value * (1 - amount) * 0.62 + coal[i] * amount);
  });
}

/** Uma coisa queimada: o alto some em dentes, a borda fica em brasa. */
function burnt(name, seed, gone) {
  const image = readPng(`${FROM}/${name}.png`);
  const { width, height } = image;
  const out = new Canvas(width, height);
  const cut = (x) => height * gone * (0.35 + fractalNoise(x / 13, seed) * 1.35);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4;
      const hole = fractalNoise(x / 11 + seed, y / 10) > 0.72 && y < height * 0.72;
      const over = y - cut(x);
      if (!image.data[at + 3] || over < 0) continue;
      if (hole && gone) {
        out.set(x, y, fractalNoise(x / 4, y / 4) > 0.66 ? EMBER[3] : '#120a18');
        continue;
      }
      image.data.copy(out.data, at, at, at + 4);
      char(out, at, 0.8, fractalNoise(x / 9, y / 8 + seed) * 1.6);
      if (gone && over < 2.4) out.set(x, y, over < 1.2 ? INK : EMBER[(x + seed) % 5 ? 2 : 1]);
    }
  return out;
}

function burntGround() {
  const ground = readPng(`${FROM}/ground.png`);
  const { width, height } = ground;
  const random = createRandom(66);
  const { plaza } = AURORA;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4;
      const near = Math.hypot((x - plaza.x) / 560, (y - plaza.y) / 470);
      const patch = fractalNoise(x / 58, y / 44);
      const amount = Math.max(0.42, Math.min(0.9, 1.15 - near * 0.5 + (patch - 0.5) * 0.9));
      char(ground, at, amount, patch * 1.7 - 0.2);
      const vein = Math.abs(fractalNoise(x / 26 + 5, y / 20) - 0.5);
      if (vein < 0.006 && patch > 0.5) ground.set(x, y, EMBER[vein < 0.002 ? 1 : 2]);
    }
  for (let i = 0; i < 1500; i++)
    ground.set(
      Math.floor(random() * width),
      Math.floor(random() * height),
      i % 4 ? '#8f8494' : EMBER[2],
    );
  return ground;
}

function blaze(layer, frame) {
  const t0 = frame * 1.05;
  for (const [dx, tall, wide, tone] of [
    [-13, 40, 9, 3],
    [12, 46, 9, 3],
    [0, 62, 13, 2],
    [-7, 40, 8, 1],
    [8, 36, 8, 1],
    [0, 28, 8, 0],
  ])
    layer.stroke(
      (t) => [
        28 + dx + Math.sin(t * 4.2 + t0 + dx) * 6 * t,
        74 - t * (tall + Math.sin(t0 * 2 + dx) * 7),
      ],
      (t) => wide * (1 - t) ** 0.7,
      EMBER[tone],
    );
}

/** Gente feita de sombra, que veio junto com ele. 0-3 andando, 4 armando, 5 batendo, 6-7 sumindo. */
function shade(layer, frame) {
  const dark = ['#4a4268', '#2c2644', '#17122a', '#0a0716'];
  const melt = frame >= 6 ? (frame - 5) * 12 : 0;
  const swing = Math.sin((frame / 4) * Math.PI * 2) * 3;
  const reach = frame === 4 ? -10 : frame === 5 ? 13 : 0;
  for (let i = 0; i < 6; i++)
    layer.stroke(
      (t) => [15 + i * 4 + Math.sin(t * 3 + i + frame) * 2, 34 + melt * 0.6 + t * 19],
      (t) => 3 - t * 2.4,
      dark[2 + (i % 2)],
    );
  layer.ellipse(26, 31 + melt, 11 + melt * 0.2, 15 - melt * 0.4, (x, y, u, v) =>
    pick(dark, 1.4 + u + v + (fractalNoise(x / 5, y / 5) - 0.5)),
  );
  for (const side of [-1, 1])
    layer.stroke(
      (t) => [
        26 + side * (9 + t * 8) + (side > 0 ? reach * t : swing * t),
        26 + melt + t * (side > 0 && reach ? 6 : 17),
      ],
      (t) => 3.4 - t * 1.6,
      (t) => dark[t > 0.8 ? 0 : 2],
    );
  layer.ellipse(26, 13 + melt * 1.2, 7.5, 8, (_x, _y, u, v) => pick(dark, 1.6 + u + v));
  layer.ellipse(26, 14 + melt * 1.2, 3.6, 4.6, '#040208');
  if (frame < 6)
    layer
      .set(26, 14, '#ffd27a')
      .set(27, 14, '#ffd27a')
      .set(26, 30, '#ffb040')
      .set(27, 30, '#ffb040')
      .set(26, 31, '#ffb040');
}

/** A viga atravessada na porta da forja. */
function beam() {
  const layer = new Layer(96, 46);
  for (const [x0, y0, x1, y1] of [
    [6, 38, 88, 12],
    [12, 10, 86, 36],
  ])
    layer.stroke(
      (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t],
      () => 6,
      (t, u) =>
        fractalNoise(t * 14, u * 2 + x0) > 0.66
          ? EMBER[2]
          : pick(['#6d5560', '#46354a', '#2c2036', '#1a1226'], 1 + u + fractalNoise(t * 9, 2)),
    );
  return finish(layer);
}

/** O telhado da barraca no chão. */
function heap() {
  const layer = new Layer(140, 74);
  const random = createRandom(12);
  for (let i = 0; i < 34; i++) {
    const k = random();
    const [x, y, s] = [14 + k * 112, 64 - random() * 34 * Math.sin(k * Math.PI), 6 + random() * 11];
    const turn = random() * 3;
    layer.polygon(
      [0, 1, 2, 3].map((n) => [
        x + Math.cos(turn + n * 1.57) * s,
        y + Math.sin(turn + n * 1.57) * s * 0.5,
      ]),
      (px, py) =>
        pick(
          i % 5
            ? ['#7a6672', '#54424f', '#36293a', '#21182a']
            : ['#c98a94', '#8f4a62', '#5a2c48', '#34193a'],
          1 + (px - x + py - y) / s,
        ),
    );
  }
  return finish(layer);
}

/** A espada pequena, com um nome. */
function sword() {
  const layer = new Layer(40, 18);
  layer.polygon(
    [
      [12, 6],
      [36, 7],
      [39, 9],
      [36, 11],
      [12, 12],
    ],
    (_x, y) => (y < 9 ? '#eef2fb' : '#9ba6ce'),
  );
  layer.polygon(
    [
      [9, 2],
      [13, 2],
      [13, 16],
      [9, 16],
    ],
    '#f6b13f',
  );
  layer.polygon(
    [
      [1, 7],
      [9, 7],
      [9, 11],
      [1, 11],
    ],
    '#875a4a',
  );
  return finish(layer);
}

function whistle() {
  const layer = new Layer(22, 18);
  layer.ellipse(8, 11, 6, 5, (_x, _y, u, v) =>
    pick(['#fff0b8', '#f6c453', '#b87832', '#6d4530'], 1 + u + v),
  );
  layer.polygon(
    [
      [9, 6],
      [20, 6],
      [20, 11],
      [10, 11],
    ],
    (_x, y) => (y < 8 ? '#fff0b8' : '#d89a3c'),
  );
  layer.ellipse(8, 11, 2, 1.8, '#3a2430');
  return finish(layer);
}

function note() {
  const layer = new Layer(26, 24);
  layer.polygon(
    [
      [3, 4],
      [22, 2],
      [23, 20],
      [5, 22],
    ],
    '#fdf6e6',
  );
  for (const y of [8, 12, 16]) for (let x = 7; x < 20 - (y % 5); x++) layer.set(x, y, '#5a64a8');
  return finish(layer);
}

const images = {};
const keep = (name, canvas) => {
  images[name] = canvas;
  canvas.save(`${OUT}/${name}.png`);
};
const kinds = new Set([...BUILDINGS, ...PROPS, ...PARTY].map(({ kind }) => kind));
[...kinds].forEach((kind, i) => {
  const gone = kind.startsWith('house')
    ? 0.42
    : ['stall', 'laundry', 'hay-cart', 'gate', 'stage'].includes(kind)
      ? 0.36
      : ['fountain', 'well', 'anvil', 'rock'].includes(kind)
        ? 0
        : 0.2;
  keep(kind, burnt(kind, i * 3.7 + 2, gone));
});
keep('ground', burntGround());
keep('blaze', sheet(56, 78, 6, blaze));
keep('shade', sheet(52, 58, 8, shade));
for (const [name, draw] of Object.entries({ beam, heap, sword, whistle, note })) keep(name, draw());

if (preview) {
  composeMap(images.ground, [...BUILDINGS, ...PROPS, ...PARTY], images).save(
    `${preview}/cinzas.png`,
  );
}
