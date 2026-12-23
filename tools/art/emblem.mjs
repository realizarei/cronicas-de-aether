// Desenha o símbolo do jogo: o A dourado diante da Estrela Mãe partida. Cabe num círculo, para
// servir de ícone de servidor, de perfil e da aba do navegador. Uso: node tools/art/emblem.mjs
import { mkdirSync } from 'node:fs';
import { insidePolygon, rampColor } from './noise.mjs';
import { Canvas } from './png.mjs';

const SIZE = 64;
const CENTER = 32;
const OUT = 'docs/imagens/logo';
const INK = '#120d30';
const SKY = ['#4fd3cf', '#2f93b8', '#2c5a9c', '#2f3a86', '#2a2468', '#1c1648', '#120d30'];
const ICE = ['#ffffff', '#a6f4ee', '#6ef3e0', '#38b6cf'];
const GOLD = ['#ffffff', '#fff3cf', '#ffdf94', '#ffc861', '#e39a4a', '#b5663f'];

const canvas = new Canvas(SIZE, SIZE);
for (let y = 0; y < SIZE; y++)
  for (let x = 0; x < SIZE; x++) {
    const far = Math.hypot(x + 0.5 - CENTER, y + 0.5 - CENTER) / 32;
    canvas.set(x, y, rampColor(SKY, Math.min(6, Math.max(0, far * 7.4 - 1.6)), x, y));
  }
for (const [x, y] of [
  [9, 17],
  [15, 9],
  [53, 14],
  [47, 7],
  [8, 44],
  [56, 45],
  [14, 53],
  [50, 55],
]) {
  canvas.set(x, y, '#ffffff');
  if ((x + y) % 3 === 0)
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      canvas.set(x + dx, y + dy, '#8f9be0');
}

/** Pinta uma forma com contorno; `colorAt` recebe também se o ponto está na borda de cima ou de baixo. */
function paint(isInside, border, colorAt) {
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      if (isInside(x, y)) continue;
      for (const [reach, color] of border) if (near(isInside, x, y, reach)) canvas.set(x, y, color);
    }
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) if (isInside(x, y)) canvas.set(x, y, colorAt(x, y));
}
function near(isInside, x, y, reach) {
  for (let dy = -reach; dy <= reach; dy++)
    for (let dx = -reach; dx <= reach; dx++)
      if (Math.abs(dx) + Math.abs(dy) <= reach && isInside(x + dx, y + dy)) return true;
  return false;
}

// Estrela: quatro pontas grandes e quatro pequenas, com rachaduras atravessando.
const isStar = (x, y) => {
  const [dx, dy] = [x + 0.5 - CENTER, y + 0.5 - CENTER];
  const [ax, ay] = [Math.abs(dx), Math.abs(dy)];
  const long = Math.min(ax, ay) * 3.1 + Math.max(ax, ay) < 31.5;
  const [p, q] = [Math.abs(dx + dy) / Math.SQRT2, Math.abs(dx - dy) / Math.SQRT2];
  const short = Math.min(p, q) * 2 + Math.max(p, q) < 25;
  const crack = Math.abs(Math.hypot(dx, dy) - 20.5 + dx * 0.1 + dy * 0.05) < 0.8;
  // O vão do A fica escuro, para o fragmento aparecer.
  const gap = Math.abs(x - 30) < 9 && y > 36 && y < 52;
  return (long || short) && !crack && !gap;
};
paint(isStar, [[1, '#1c2c6c']], (x, y) => {
  const [dx, dy] = [x + 0.5 - CENTER, y + 0.5 - CENTER];
  const lit = Math.abs(dx) < Math.abs(dy) ? dx < 0 : dy < 0;
  return lit ? ICE[Math.hypot(dx, dy) > 20 ? 0 : 1] : ICE[dx + dy > 6 ? 3 : 2];
});

// O A do título, maior e mais grosso para continuar legível em tamanho pequeno.
const [LEFT, TOP, HEIGHT] = [12, 16, 35];
const parts = [
  [
    [17, 0],
    [22, 8],
    [9, 35],
    [3, 35],
  ],
  [
    [14, 0],
    [23, 0],
    [37, 35],
    [26, 35],
  ],
  [
    [2, 31],
    [10, 31],
    [14, 35],
    [-1, 35],
  ],
  [
    [25, 31],
    [36, 31],
    [41, 35],
    [21, 35],
  ],
];
const isLetter = (x, y) => parts.some((part) => insidePolygon(part, x - LEFT + 0.5, y - TOP + 0.5));
paint(
  isLetter,
  [
    [2, INK],
    [1, '#4a2f78'],
  ],
  (x, y) => {
    if (!isLetter(x, y - 1) || !isLetter(x - 1, y)) return '#ffffff';
    if (!isLetter(x, y + 1) || !isLetter(x + 1, y)) return '#9a4f3c';
    return rampColor(GOLD, ((y - TOP) / HEIGHT) * 5.2, x, y);
  },
);

// Fragmento no lugar da barra.
const isGem = (x, y) => Math.abs(x - 30) / 6 + Math.abs(y - 41) / 8.5 <= 1;
paint(isGem, [[1, INK]], (x, y) =>
  x < 30 ? (y < 41 ? '#ffffff' : '#a6f4ee') : y < 41 ? '#6ef3e0' : '#38b6cf',
);

mkdirSync(OUT, { recursive: true });
canvas.save('public/icone.png');
canvas.scaled(8).save('public/icone-app.png');
canvas.scaled(16).save(`${OUT}/simbolo.png`);
