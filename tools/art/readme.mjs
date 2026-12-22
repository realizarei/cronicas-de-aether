// Monta as imagens do README com a arte do jogo. Uso: node tools/art/readme.mjs
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { Canvas } from './png.mjs';

const OUT = 'docs/imagens/readme';
const PANEL = ['#1b1545', '#241b5a', '#2e2370'];

/** Lê um PNG salvo por Canvas.save, que nunca usa filtros. */
function load(name) {
  const file = readFileSync(`public/assets/${name}.png`);
  const image = new Canvas(file.readUInt32BE(16), file.readUInt32BE(20));
  const parts = [];
  for (let at = 8; at < file.length; at += file.readUInt32BE(at) + 12)
    if (file.toString('latin1', at + 4, at + 8) === 'IDAT')
      parts.push(file.subarray(at + 8, at + 8 + file.readUInt32BE(at)));
  const raw = inflateSync(Buffer.concat(parts));
  const stride = image.width * 4;
  for (let y = 0; y < image.height; y++)
    raw.copy(image.data, y * stride, y * (stride + 1) + 1, (y + 1) * (stride + 1));
  return image;
}

/** Cola um pedaço de imagem, misturando o que for transparente. */
function paste(canvas, image, left, top, area = {}) {
  const { x: sx = 0, y: sy = 0, width = image.width, height = image.height } = area;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const [X, Y] = [left + x, top + y];
      if (X < 0 || Y < 0 || X >= canvas.width || Y >= canvas.height) continue;
      const from = ((sy + y) * image.width + sx + x) * 4;
      const to = (Y * canvas.width + X) * 4;
      const alpha = image.data[from + 3] / 255;
      if (!alpha) continue;
      for (let c = 0; c < 3; c++)
        canvas.data[to + c] = image.data[from + c] * alpha + canvas.data[to + c] * (1 - alpha);
      canvas.data[to + 3] = Math.max(canvas.data[to + 3], image.data[from + 3]);
    }
}

/** Fundo roxo com chão, para as fileiras de personagens. */
function panel(width, height, floor) {
  const canvas = new Canvas(width, height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const star = (x * 7919 + y * 104729) % 977 === 0 && y < floor - 8;
      const tone = y >= floor ? 2 : (x + y) % 2 && y > floor * 0.55 ? 1 : 0;
      canvas.set(x, y, star ? '#8f7ae0' : y === floor ? '#f2bd4c' : PANEL[tone]);
    }
  return canvas;
}

const statues = load('characters/statues');
const guides = load('characters/guides');
const hero = (canvas, race, job, x, feet) =>
  paste(canvas, statues, x - 20, feet - 38, {
    x: (job + 1) * 40,
    y: race * 40,
    width: 40,
    height: 40,
  });
const guide = (canvas, row, x, feet, frame = 0) =>
  paste(canvas, guides, x - 16, feet - 31, { x: frame * 32, y: row * 32, width: 32, height: 32 });

// Capa: a tela inicial com um grupo de heróis na beira do penhasco.
const cover = new Canvas(480, 250);
paste(cover, load('title/sky'), 0, 0);
const shards = load('title/star-shards');
for (let i = 0; i < 10; i++)
  paste(cover, shards, 344 - 56, 84 - 56, { x: i * 112, width: 112, height: 112 });
paste(cover, load('title/mountains'), 0, -8);
paste(cover, load('title/foreground'), 0, -4);
paste(cover, load('title/logo'), 34, 58);
for (let y = 214; y < 250; y++)
  for (let x = 0; x < 480; x++)
    cover.set(
      x,
      y,
      y === 214
        ? '#6fe6cf'
        : y < 217
          ? '#36b3ae'
          : (x * 3 + y * 5) % 11 === 0
            ? '#241b5a'
            : '#120e2b',
    );
const party = [
  [9, 0],
  [1, 1],
  [0, 2],
  [5, 3],
  [10, 8],
  [2, 6],
  [6, 4],
  [4, 5],
  [1, 9],
  [3, 10],
];
party.forEach(([race, job], i) => {
  hero(cover, race, job, 42 + i * 44, 224 + (i % 2) * 5);
});
guide(cover, 1, 64, 234);
guide(cover, 3, 328, 236);
guide(cover, 0, 196, 206, 3);
guide(cover, 2, 416, 204, 2);
cover.scaled(3).save(`${OUT}/capa.png`);

// As 14 classes, com raças variadas.
const classes = panel(14 * 40 + 16, 64, 50);
for (let job = 0; job < 14; job++) hero(classes, (job * 4) % 11, job, 28 + job * 40, 54);
classes.scaled(2).save(`${OUT}/classes.png`);

// Os quatro guias.
const pets = panel(200, 52, 41);
for (let row = 0; row < 4; row++) guide(pets, row, 28 + row * 48, 44 - (row % 2 ? 0 : 5));
pets.scaled(4).save(`${OUT}/guias.png`);

// Os três chefes, cada um no próprio quadro.
const boss = (name, paint) => {
  const canvas = panel(180, 132, 116);
  paint(canvas);
  canvas.scaled(3).save(`${OUT}/${name}.png`);
};
boss('rei-gosma', (canvas) => {
  paste(canvas, load('king/king'), 18, 14, { width: 144, height: 112 });
  paste(canvas, load('king/crown'), 66, 18);
});
boss('titereiro', (canvas) =>
  paste(canvas, load('roots/titereiro'), 42, 12, { x: 192, width: 96, height: 112 }),
);
boss('arvore-mae', (canvas) =>
  paste(canvas, load('heartwood/tree-rage'), 0, 0, { x: 140, y: 140, width: 180, height: 132 }),
);
