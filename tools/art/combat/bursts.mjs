import { createRandom, dither, fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { SQUASH } from './slashes.mjs';

export const BURST_WIDTH = 176;
export const BURST_HEIGHT = 168;
export const BURST_FRAMES = 9;
/** Raio desenhado, igual ao alcance das habilidades. O centro fica no chão, abaixo do meio do quadro. */
const RADIUS = 80;
const FLOOR = 100;
const TAU = Math.PI * 2;

export const fade = (x, y, amount) => dither(x, y) >= amount;

/** Pontos espalhados pelo círculo, iguais em todos os quadros. */
export function scatter(count, seed, inner = 0) {
  const random = createRandom(seed);
  return Array.from({ length: count }, () => {
    const angle = random() * TAU;
    const distance = Math.sqrt(inner + random() * (1 - inner)) * RADIUS * 0.9;
    return {
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance * SQUASH,
      start: random(),
      spin: random(),
    };
  });
}

/** Anel que se abre até o alcance. */
export const ring =
  (colors, thick = 12) =>
  ({ r, t, x, y }) => {
    const edge = 1 - (1 - t) ** 2.4;
    const depth = (edge - r) * RADIUS;
    const width = thick * (1 - t * 0.7);
    if (depth < 0 || depth > width || !fade(x, y, Math.max(0, t * 1.5 - 0.5))) return null;
    return colors[Math.min(colors.length - 1, Math.floor((depth / width) * colors.length))];
  };

export const layers =
  (...parts) =>
  (pixel) => {
    for (const part of parts) {
      const color = part(pixel);
      if (color) return color;
    }
    return null;
  };

/** Coisas de pé espalhadas pela área. `shape(dx, dy, age, item)` desenha cada uma, com dy negativo para cima. */
export const sprouts =
  (items, spread, shape) =>
  ({ dx, dy, t }) => {
    for (const item of items) {
      const age = (t - item.start * spread) / (1 - spread);
      if (age <= 0 || age >= 1) continue;
      const color = shape(dx - item.x, dy - item.y, age, item);
      if (color) return color;
    }
    return null;
  };

export const BURSTS = {
  // Guerreiro: a lâmina dá duas voltas.
  giro: ({ r, a, t, x, y }) => {
    const head = t * TAU * 2;
    const behind = (((head - a) % TAU) + TAU) % TAU;
    const tail = 1 - behind / 4.4;
    if (tail <= 0 || r > 0.98 || !fade(x, y, Math.max(0, t * 2.4 - 1.4))) return null;
    const depth = (0.98 - r) / (0.3 * tail);
    return depth < 1 ? ['#ffffff', '#dfe9ff', '#8fa8e8', '#5f78c8'][Math.floor(depth * 4)] : null;
  },
  // Mago: círculo de runas e explosão azul.
  arcana: layers(ring(['#ffffff', '#b9d2ff', '#6f9bff', '#3f5fd0'], 18), ({ r, a, t, x, y }) => {
    if (t > 0.8 || !fade(x, y, t * 0.9)) return null;
    if (Math.abs(r - 0.62) < 0.018 || Math.abs(r - 0.4) < 0.018) return '#b9d2ff';
    const star = Math.cos(a * 3 + t * 4);
    return r < 0.4 && Math.abs(star) < 0.09 / (r + 0.1) ? '#6f9bff' : null;
  }),
  // Arqueiro: flechas caem do céu.
  flechas: sprouts(scatter(26, 5), 0.6, (dx, dy, age) => {
    const drop = Math.min(1, age / 0.45);
    const height = (1 - drop) * 90;
    const lean = (dy + height) * 0.18;
    const y = dy + height;
    if (y > -14 && y < 0 && Math.abs(dx + lean) < 0.9)
      return y < -10 ? '#ffd34d' : y > -4 ? '#ffffff' : '#c98f58';
    if (y >= -14 && y < -9 && Math.abs(dx + lean) < 2) return '#e2a23c';
    if (drop < 1 || age > 0.8) return null;
    const splash = Math.hypot(dx, dy / 0.6);
    return Math.abs(splash - age * 9) < 1 ? '#fff0c0' : null;
  }),
  // Assassino: cortes escuros por toda a área.
  sombras: layers(
    sprouts(scatter(15, 9), 0.65, (dx, dy, age, { spin }) => {
      const angle = spin * Math.PI - 0.6;
      const u = dx * Math.cos(angle) + dy * Math.sin(angle);
      const v = dy * Math.cos(angle) - dx * Math.sin(angle);
      const width = 2.6 * (1 - (u / 24) ** 2) * (1 - age);
      if (Math.abs(u) > 24 || Math.abs(v) > width) return null;
      return Math.abs(v) < width * 0.4 ? '#ffffff' : '#ff5f86';
    }),
    ({ r, dx, dy, t, x, y }) =>
      r < 0.95 &&
      fractalNoise(dx / 22 + t * 3 + 9, dy / 18 - t * 3 + 9) > 0.42 + t * 0.4 &&
      fade(x, y, 0.3 + t * 0.6)
        ? r > 0.6
          ? '#453a5c'
          : '#2a2140'
        : null,
  ),
  // Paladino e Clérigo: coluna de luz e brilhos subindo.
  luz: layers(
    sprouts(scatter(22, 13), 0.5, (dx, dy, age) => {
      const y = dy + age * 34;
      const size = 3.4 * Math.sin(age * Math.PI);
      return Math.abs(dx) + Math.abs(y) < size
        ? Math.abs(dx) + Math.abs(y) < size / 2
          ? '#ffffff'
          : '#ffe27a'
        : null;
    }),
    ring(['#ffffff', '#fff0a8', '#f2bd4c'], 11),
    ({ dx, dy, t, x, y }) => {
      const width = 20 * Math.sin(Math.min(1, t * 1.6 + 0.1) * Math.PI) ** 0.7;
      if (
        dy > Math.sqrt(Math.max(0, 1 - (dx / 21) ** 2)) * 9 ||
        Math.abs(dx) > width ||
        Number.isNaN(width)
      )
        return null;
      return fade(x, y, 0.35 + Math.abs(dx) / 60 + Math.max(0, -dy) / 260)
        ? Math.abs(dx) < width * 0.5
          ? '#fffbe0'
          : '#ffe27a'
        : null;
    },
  ),
  // Necromante: almas em espiral para o centro.
  almas: ({ r, a, t, x, y }) => {
    const shrink = 1 - t * 0.75;
    if (r > shrink) return null;
    const arm = ((((a * 5) / TAU + r * 2.2 + t * 2.4) % 1) + 1) % 1;
    const width = 0.3 * (1 - t * 0.4);
    if (arm > width) return r < 0.12 ? '#f0ffd8' : null;
    if (!fade(x, y, t * 0.5)) return null;
    return arm < width * 0.35 ? '#f0ffd8' : arm < width * 0.7 ? '#8df06a' : '#5d2f73';
  },
  // Berserker: labaredas e um anel vermelho.
  furia: layers(
    ring(['#ffffff', '#ffc09a', '#ff5a3c', '#982f3d'], 16),
    sprouts(scatter(24, 21), 0.35, (dx, dy, age, { spin }) => {
      const tall = (14 + spin * 14) * Math.sin(age * Math.PI);
      if (dy > 0 || dy < -tall) return null;
      const width = 4.4 * (1 + dy / tall) + 0.4;
      const sway = Math.sin(dy / 4 + age * 9) * 1.4;
      if (Math.abs(dx + sway) > width) return null;
      return dy > -tall * 0.35 ? '#ffe27a' : dy > -tall * 0.7 ? '#ff8a3d' : '#d94c38';
    }),
  ),
  // Druida: raízes rompem o chão.
  raizes: layers(
    sprouts(scatter(17, 31, 0.05), 0.4, (dx, dy, age, { spin }) => {
      const tall = (18 + spin * 16) * Math.min(1, age * 3.4) * (age > 0.8 ? (1 - age) * 5 : 1);
      if (dy > 1 || dy < -tall) return null;
      const k = -dy / tall;
      const bend = Math.sin(k * 2.6 + spin * 6) * 5 * k;
      const width = 3.4 * (1 - k) + 0.7;
      if (Math.abs(dx - bend) < width)
        return dx < bend - width * 0.2
          ? '#b98552'
          : dx < bend + width * 0.4
            ? '#8b5b3a'
            : '#5a3a30';
      return k > 0.5 && Math.hypot(dx - bend - 3, (dy + tall * 0.7) * 1.4) < 2.6 ? '#8fce52' : null;
    }),
    ring(['#d2f58a', '#8fce52', '#569a41'], 8),
  ),
  // Monge: o chão racha em volta.
  terremoto: layers(
    ring(['#ffffff', '#ffe0a0', '#e88a32'], 13),
    ({ r, a, t, x, y }) => {
      if (r > Math.min(1, t * 3) * 0.95 || !fade(x, y, Math.max(0, t * 1.8 - 0.9))) return null;
      const crack = Math.abs(Math.sin(a * 4.5 + (fractalNoise(r * 7, 3) - 0.5) * 3));
      return crack < (0.1 * (1.1 - r)) / (r + 0.12) ? (t < 0.35 ? '#fff0a8' : '#5a3a30') : null;
    },
    sprouts(scatter(16, 41, 0.3), 0.2, (dx, dy, age, { spin }) => {
      const y = dy + Math.sin(age * Math.PI) * (14 + spin * 18);
      return Math.abs(dx) < 2.2 && Math.abs(y) < 2 ? (dx + y < 0 ? '#e3bb82' : '#835a50') : null;
    }),
  ),
  // Ladino: areia nos olhos.
  poeira: ({ r, t, x, y, dx, dy }) => {
    const cloud =
      fractalNoise(dx / 13 + 20, dy / 10 - t * 2 + 20) + (fractalNoise(dx / 5, dy / 5) - 0.5) * 0.3;
    if (r > 0.35 + t * 0.62 || cloud < 0.4 + t * 0.25 + r * 0.08 || !fade(x, y, t * 0.9))
      return null;
    return cloud > 0.66 ? '#fff0cf' : cloud > 0.54 ? '#e3bb82' : '#aa7a58';
  },
};

export function drawBurst(style) {
  const canvas = new Canvas(BURST_WIDTH * BURST_FRAMES, BURST_HEIGHT);
  for (let frame = 0; frame < BURST_FRAMES; frame++) {
    const t = (frame + 0.6) / BURST_FRAMES;
    for (let y = 0; y < BURST_HEIGHT; y++) {
      for (let x = 0; x < BURST_WIDTH; x++) {
        const dx = x + 0.5 - BURST_WIDTH / 2;
        const dy = y + 0.5 - FLOOR;
        const r = Math.hypot(dx, dy / SQUASH) / RADIUS;
        const color = style({ x, y, dx, dy, r, a: Math.atan2(dy / SQUASH, dx), t });
        if (color) canvas.set(frame * BURST_WIDTH + x, y, color);
      }
    }
  }
  return canvas;
}
