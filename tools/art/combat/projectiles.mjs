import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { TURNS } from './slashes.mjs';

const SIZE = 28;
const FRAMES = 3;
const INK = '#1a1033';

const orb = (radius, colors, tail) => (u, v, frame) => {
  const r = Math.hypot(u, v);
  const pulse = radius + (frame === 1 ? 0.6 : 0);
  if (r < pulse) return colors[r < pulse * 0.45 ? 0 : r < pulse * 0.78 ? 1 : 2];
  const wave = Math.sin(-u * 0.8 + frame * 2.1) * 1.1;
  const width = (radius * (tail + u)) / tail;
  if (u < 0 && u > -tail && Math.abs(v + wave * (-u / tail)) < width * 0.62)
    return colors[u > -tail * 0.45 ? 2 : 3];
  return null;
};

/** Cada desenho recebe a posição ao longo do voo (u) e atravessada (v). `upright` não gira. */
export const PROJECTILES = {
  arcano: { ink: true, at: orb(4.4, ['#ffffff', '#b9d2ff', '#6f9bff', '#3f5fd0'], 11) },
  sagrado: {
    ink: true,
    at: (u, v, frame) => {
      const long = frame === 1 ? 8 : 7;
      if (Math.abs(u) ** 0.6 + Math.abs(v) ** 0.6 < long ** 0.6)
        return Math.hypot(u, v) < 2.4 ? '#ffffff' : Math.hypot(u, v) < 4 ? '#fff0a8' : '#f2bd4c';
      return u < -3 && u > -11 && Math.abs(v) < 1 + (u + 11) * 0.12 ? '#c08038' : null;
    },
  },
  espirito: { ink: true, at: orb(3.6, ['#ffffff', '#ffc4ea', '#ff9bd8', '#6ef3e0'], 10) },
  flecha: {
    ink: true,
    at: (u, v) => {
      if (u > 5 && u < 10 && Math.abs(v) < (10 - u) * 0.55) return v < 0 ? '#ffffff' : '#a3aed2';
      if (u > -8 && u <= 5 && Math.abs(v) < 0.8) return '#c98f58';
      if (u >= -11 && u < -5 && Math.abs(v) < 2.4 && Math.abs(v) > (-5 - u) * 0.2 - 0.6)
        return v < 0 ? '#ffd34d' : '#e2a23c';
      return null;
    },
  },
  espinho: {
    ink: true,
    at: (u, v) => {
      if (u < -7 || u > 8) return null;
      const width = (8 - u) * 0.27;
      if (Math.abs(v) > width) return null;
      return u > 3 ? '#ffe27a' : v < 0 ? '#d9a578' : '#855650';
    },
  },
  areia: { ink: true, at: orb(4.6, ['#fff3c4', '#f8c66e', '#c97a4a', '#985449'], 9) },
  brasa: {
    ink: true,
    at: (u, v, frame) => {
      const curl = Math.sin(u * 0.4 + frame) * 1;
      const width = 4 * Math.sqrt(Math.max(0, 1 - (u / 8) ** 2));
      if (Math.abs(v - curl) > width) return null;
      if (Math.abs(v - curl) < 0.7) return '#ffe9a0';
      return v < curl ? '#f0703c' : '#b93a44';
    },
  },
  agulha: {
    ink: true,
    at: (u, v, frame) => {
      if (u > -4 && u < 11 && Math.abs(v) < Math.min(1.8, (11 - u) * 0.4))
        return v < 0 ? '#ffffff' : '#c0b8d6';
      // A linha vem atrás, ondulando.
      const wave = Math.sin(u * 0.7 + frame * 2.1) * 1.6;
      return u <= -4 && u > -13 && Math.abs(v - wave) < 0.9 ? '#e2557c' : null;
    },
  },
  folha: {
    ink: true,
    at: (u, v, frame) => {
      const curl = Math.sin(u * 0.35 + frame) * 0.8;
      const width = 3.6 * Math.sqrt(Math.max(0, 1 - (u / 7.5) ** 2));
      if (Math.abs(v - curl) > width) return null;
      if (Math.abs(v - curl) < 0.6) return '#e8ffb0';
      return v < curl ? '#a6d066' : '#569a41';
    },
  },
  runa: {
    ink: false,
    at: (u, v, frame) => {
      const r = Math.hypot(u + 6, v * 0.82);
      if (r > 13 || r < 13 - 5 * Math.sqrt(Math.max(0, 1 - (v / 11.5) ** 2))) return null;
      if (u < -3) return null;
      return r > 11.6 ? '#ffffff' : r > 10 ? '#a6f4ee' : frame === 1 ? '#8f8df0' : '#6d6bc8';
    },
  },
  caveira: {
    ink: true,
    upright: true,
    at: (x, y, frame) => {
      const jaw = frame === 1 ? 1 : 0;
      if (Math.hypot(x / 5.4, (y + 1.5) / 4.8) < 1) {
        if (Math.hypot(Math.abs(x) - 2.1, y + 0.8) < 1.5) return '#6fdc5a';
        if (Math.abs(x) < 0.6 && y > 1 && y < 2.4) return '#3c9a55';
        return x + y < -3 ? '#fffbe8' : x + y < 2 ? '#e8dfc4' : '#b3a68f';
      }
      if (Math.abs(x) < 3 && y > 3 && y < 5.6 + jaw)
        return Math.floor(x + 9) % 2 ? '#e8dfc4' : '#7d7068';
      const flame = fractalNoise(x / 3 + frame * 7, y / 3 + frame * 3);
      return Math.hypot(x / 7.6, (y + 2) / 8) < 0.72 + flame * 0.42 && y < 5
        ? flame > 0.5
          ? '#b6ff8a'
          : '#3c9a55'
        : null;
    },
  },
  nota: {
    ink: true,
    upright: true,
    at: (x, y, frame) => {
      const lift = frame === 1 ? -1 : 0;
      const py = y - lift;
      for (const side of [-4, 4]) {
        if (Math.hypot((x - side + 1) / 2.6, (py - 5) / 2) < 1)
          return x < side - 1 ? '#ffc4ea' : '#ee86c6';
        if (x > side + 0.4 && x < side + 1.8 && py > -6 && py < 5) return '#ffffff';
      }
      return x > -3.6 && x < 5.8 && py > -8 && py < -4.6
        ? py < -6.6
          ? '#ffffff'
          : '#6ef3e0'
        : null;
    },
  },
  estrela: {
    ink: true,
    at: (u, v, frame) => {
      const tip = Math.abs(u - 3) ** 0.62 + Math.abs(v) ** 0.62;
      if (tip < 9 ** 0.62) return Math.hypot(u - 3, v) < 3.4 ? '#ffffff' : '#a6f4ee';
      const tail = 1 + (u + 13) * 0.24;
      return u < 0 && u > -13 + frame && Math.abs(v) < tail
        ? Math.abs(v) < tail * 0.4
          ? '#ffffff'
          : '#38b6cf'
        : null;
    },
  },
  adaga: {
    ink: true,
    at: (u, v) => {
      if (u > -2 && u < 10 && Math.abs(v) < Math.min(2.4, (10 - u) * 0.6))
        return v < 0 ? '#ffffff' : '#9fb0e0';
      if (u > -4 && u <= -2 && Math.abs(v) < 4) return '#ffd166';
      return u > -9 && u <= -4 && Math.abs(v) < 1.3 ? '#8b4a5a' : null;
    },
  },
  gosma: { ink: true, at: orb(4, ['#e4fbff', '#8fdcff', '#4aa6e8', '#2f6fc0'], 9) },
};

/** Uma linha por direção e uma coluna por quadro, como nos golpes. */
export function drawProjectile({ at, ink, upright }) {
  const canvas = new Canvas(SIZE * FRAMES, SIZE * TURNS);
  for (let turn = 0; turn < TURNS; turn++) {
    const angle = upright ? 0 : (turn / TURNS) * Math.PI * 2;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    for (let frame = 0; frame < FRAMES; frame++) {
      const cells = new Map();
      for (let y = 1; y < SIZE - 1; y++) {
        for (let x = 1; x < SIZE - 1; x++) {
          const dx = x + 0.5 - SIZE / 2;
          const dy = y + 0.5 - SIZE / 2;
          const color = at(dx * cos + dy * sin, dy * cos - dx * sin, frame);
          if (color) cells.set(y * SIZE + x, color);
        }
      }
      const put = (index, color) =>
        canvas.set(frame * SIZE + (index % SIZE), turn * SIZE + Math.floor(index / SIZE), color);
      if (ink)
        for (const index of cells.keys())
          for (const step of [-1, 1, -SIZE, SIZE])
            if (!cells.has(index + step)) put(index + step, INK);
      for (const [index, color] of cells) put(index, color);
    }
  }
  return canvas;
}
