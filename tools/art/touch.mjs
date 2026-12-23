// Desenha os controles do celular: botões, direcional e ícones. Uso: node tools/art/touch.mjs
import { Canvas } from './png.mjs';

const OUT = 'public/assets/ui';
const INK = '#0d0a22';
const GOLD = ['#fff3cf', '#ffd98a', '#c98a3c', '#8a5a34'];
const VIOLET = ['#8a7fd0', '#54489c', '#3a2f7a', '#2b2163', '#1e1748'];
const AETHER = ['#ffffff', '#a6f4ee', '#6ef3e0', '#38b6cf'];

/** Disco com aro iluminado por cima. A cor do meio escurece para baixo. */
function disc(canvas, left, size, { rim, fill }) {
  const c = size / 2;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const dx = x + 0.5 - c;
      const dy = y + 0.5 - c;
      const depth = c - Math.hypot(dx, dy);
      if (depth < 0) continue;
      const light = (-dx * 0.5 - dy) / c;
      let color = fill[light > 0.45 ? 0 : light > -0.45 ? 1 : 2];
      if (depth < 3) color = rim[light > 0.35 ? 0 : light > -0.4 ? 1 : 2];
      if (depth < 1) color = INK;
      canvas.set(left + x, y, color);
    }
}

const buttons = new Canvas(64, 32);
disc(buttons, 0, 32, { rim: VIOLET, fill: VIOLET.slice(2) });
disc(buttons, 32, 32, { rim: GOLD, fill: ['#6a55bd', '#4a3596', '#3a2f7a'] });
buttons.save(`${OUT}/touch-button.png`);

const knob = new Canvas(30, 30);
disc(knob, 0, 30, { rim: GOLD, fill: ['#7a5fc8', '#5a45a8', '#43378a'] });
for (const [x, y] of [
  [14, 11],
  [15, 11],
  [14, 18],
  [15, 18],
  [11, 14],
  [11, 15],
  [18, 14],
  [18, 15],
])
  knob.set(x, y, GOLD[1]);
knob.save(`${OUT}/touch-knob.png`);

/** O prato do direcional: um anel com quatro setas. */
const BASE = 72;
const base = new Canvas(BASE, BASE);
for (let y = 0; y < BASE; y++)
  for (let x = 0; x < BASE; x++) {
    const depth = BASE / 2 - Math.hypot(x + 0.5 - BASE / 2, y + 0.5 - BASE / 2);
    if (depth < 0) continue;
    if (depth < 1 || (depth >= 3 && depth < 4)) base.set(x, y, INK);
    else if (depth < 3) base.set(x, y, y < BASE / 2 ? VIOLET[0] : VIOLET[1]);
    else if ((x + y) % 2) base.set(x, y, VIOLET[4]);
  }
for (let i = 0; i < 5; i++)
  for (let j = -i; j <= i + 1; j++) {
    const mid = BASE / 2 - 1 + j;
    for (const [x, y] of [
      [mid, 8 + i],
      [mid, BASE - 9 - i],
      [8 + i, mid],
      [BASE - 9 - i, mid],
    ])
      base.set(x, y, VIOLET[0]);
  }
base.save(`${OUT}/touch-base.png`);

/** Ícones de 20x20 desenhados por fórmula e contornados depois. */
const ICON = 20;
const icons = new Canvas(ICON * 5, ICON);
function icon(index, colorAt) {
  const cells = new Map();
  for (let y = 1; y < ICON - 1; y++)
    for (let x = 1; x < ICON - 1; x++) {
      const color = colorAt(x + 0.5 - ICON / 2, y + 0.5 - ICON / 2);
      if (color) cells.set(`${x},${y}`, color);
    }
  for (const key of cells.keys()) {
    const [x, y] = key.split(',').map(Number);
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      if (!cells.has(`${x + dx},${y + dy}`)) icons.set(index * ICON + x + dx, y + dy, INK);
  }
  for (const [key, color] of cells) {
    const [x, y] = key.split(',').map(Number);
    icons.set(index * ICON + x, y, color);
  }
}

// Rolar: uma seta que dá quase a volta toda.
icon(0, (x, y) => {
  const r = Math.hypot(x, y);
  const angle = Math.atan2(y, x);
  const isHead = x >= 1.5 && y > -4.5 && y < 1.5 && Math.abs(x - 5.5) <= (1.5 - y) * 0.75;
  if (isHead && y > -4) return y < -1 ? AETHER[1] : AETHER[2];
  if (r > 7.6 || r < 4.4 || (angle > -0.6 && angle < 0.9)) return null;
  return y < -3 ? AETHER[1] : y < 3 ? AETHER[2] : AETHER[3];
});

// Habilidade: a faísca de quatro pontas.
icon(1, (x, y) => {
  const star = (dx, dy) => Math.abs(dx) ** 0.62 + Math.abs(dy) ** 0.62;
  if (star(x - 6, y + 6) < 1.9) return GOLD[0];
  const reach = star(x + 1, y - 1);
  if (reach > 3.9) return null;
  return reach < 2 ? '#ffffff' : reach < 2.9 ? GOLD[0] : y < 1 ? GOLD[1] : '#ffc861';
});

// O celular deitado, para o aviso de girar a tela.
icon(2, (x, y) => {
  if (Math.abs(x) > 8.6 || Math.abs(y) > 4.6) return null;
  if (Math.abs(x) > 6.6 || Math.abs(y) > 3.6) return y < 0 ? VIOLET[0] : VIOLET[1];
  return x + y * 1.4 < -2 ? AETHER[1] : AETHER[2];
});

// Golpe pesado: um punho fechado.
icon(3, (x, y) => {
  if (y > 4 && y < 8.5 && Math.abs(x) < 3.6) return y < 5.6 ? VIOLET[0] : VIOLET[1];
  if (Math.abs(x + 0.5) > 6.6 || y < -6.5 || y > 4) return null;
  if (y < -1 && Math.abs((x + 7) % 3.4) < 0.7) return GOLD[3];
  if (y > -1 && y < 1.6 && x > -5) return y < 0.2 ? GOLD[0] : GOLD[1];
  return y < -4 ? '#ffffff' : y < 0 ? GOLD[0] : y < 3 ? GOLD[1] : GOLD[2];
});

// Pulo: uma seta para cima saindo do chão.
icon(4, (x, y) => {
  if (y > 6 && y < 8 && Math.abs(x) < 7) return VIOLET[0];
  if (y < 0 && y > -8 && Math.abs(x) < (y + 8) * 0.86) return y < -4 ? AETHER[1] : AETHER[2];
  if (y >= 0 && y < 4.4 && Math.abs(x) < 2.6) return y < 2 ? AETHER[2] : AETHER[3];
  return null;
});
icons.save(`${OUT}/touch-icons.png`);
