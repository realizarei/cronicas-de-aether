import { fractalNoise } from '../noise.mjs';
import { fade, layers, ring, scatter, sprouts } from './bursts.mjs';

const TAU = Math.PI * 2;
const mod = (value, size) => ((value % size) + size) % size;
/** Marca um ponto dentro de uma cápsula inclinada, com o quanto ele está do centro (0) à borda (1). */
const bar = (dx, dy, angle, length, width) => {
  const u = dx * Math.cos(angle) + dy * Math.sin(angle);
  const v = dy * Math.cos(angle) - dx * Math.sin(angle);
  return Math.abs(u) > length ? 2 : Math.abs(v) / (width * Math.sqrt(1 - (u / length) ** 2) + 0.01);
};

/** Habilidades aprendidas com o pedaço da Estrela. */
export const STAR_BURSTS = {
  // Guerreiro: espadas gigantes caem do céu.
  espadas: layers(
    sprouts(scatter(9, 101), 0.55, (dx, dy, age) => {
      const y = dy + (1 - Math.min(1, age / 0.35)) * 100;
      if (age > 0.8 && !fade(dx + 99, dy + 200, (age - 0.8) * 5)) return null;
      if (y > 0 || y < -40) return null;
      if (y < -33) return Math.abs(dx) < 1.6 ? '#8b5a40' : null;
      if (y < -29) return Math.abs(dx) < 7 ? (y < -31 ? '#fff3b0' : '#dd9a45') : null;
      const width = y > -7 ? (-y / 7) * 4 : 4;
      if (Math.abs(dx) > width) return null;
      return dx < -1 ? '#ffffff' : dx < 1 ? '#b9d2ff' : '#7f93d6';
    }),
    ring(['#ffffff', '#b9d2ff', '#6f9bff'], 9),
  ),
  // Mago: chuva de meteoros.
  meteoros: sprouts(scatter(13, 103), 0.62, (dx, dy, age, { spin }) => {
    if (age < 0.42) {
      const left = (1 - age / 0.42) * 100;
      const [x, y] = [dx - left * 0.5, dy + left + 4];
      if (Math.hypot(x, y) < 5.5) return x + y < -2 ? '#ffe27a' : x + y < 4 ? '#c05a3a' : '#5a2a3a';
      const trail = -y;
      return trail > 0 && trail < 26 && Math.abs(x - trail * 0.5) < 4.5 * (1 - trail / 26)
        ? trail < 10
          ? '#ffe27a'
          : '#ff8a3d'
        : null;
    }
    const grow = (age - 0.42) / 0.58;
    const r = Math.hypot(dx, dy / 0.72) / (9 + 13 * grow ** 0.5);
    if (r > 1 || r < grow || fractalNoise(dx / 4 + spin * 40, dy / 4) < grow * 0.6) return null;
    return r < 0.4 ? '#fffbe0' : r < 0.65 ? '#ffe27a' : r < 0.85 ? '#ff8a3d' : '#d94c38';
  }),
  // Assassino: um golpe em X que rasga o ar.
  vazio: ({ dx, dy, t, x, y }) => {
    for (const [i, angle] of [0.62, -0.62, 0.2, -0.2, 1.4].entries()) {
      const age = (t - i * 0.12) / 0.5;
      if (age <= 0 || age >= 1) continue;
      const d = bar(dx, dy + 8, angle, 84 * Math.min(1, age * 5), 9 * (1 - age));
      if (d < 1) return d < 0.4 ? '#ffffff' : d < 0.7 ? '#c79bff' : '#7a3fd0';
      if (d < 1.9 && fade(x, y, 0.4 + age * 0.5)) return '#2a1650';
    }
    return null;
  },
  // Paladino: martelo de luz.
  martelo: layers(
    ({ dx, dy, t }) => {
      const height = Math.max(0, 1 - t / 0.3) ** 2 * 70;
      const y = dy + height;
      if (t > 0.72 || y > 2) return null;
      if (y > -24 && Math.abs(dx) < 20)
        return y > -4 ? '#dd9a45' : dx < -10 ? '#ffffff' : dx < 8 ? '#fff0a8' : '#f2bd4c';
      return y <= -24 && y > -62 && Math.abs(dx) < 3 ? (dx < 0 ? '#fff0a8' : '#c08038') : null;
    },
    ({ r, a, t, x, y }) => {
      const age = (t - 0.28) / 0.72;
      if (age < 0 || r > Math.min(1, age * 3) || !fade(x, y, age)) return null;
      return Math.cos(a * 12) > 0.55 ? (r < 0.6 ? '#ffffff' : '#ffe27a') : null;
    },
    ({ t, ...rest }) =>
      t > 0.28
        ? ring(['#ffffff', '#fff0a8', '#f2bd4c'], 14)({ ...rest, t: (t - 0.28) / 0.72 })
        : null,
  ),
  // Necromante: mãos saem do chão.
  maos: layers(
    sprouts(scatter(13, 109, 0.05), 0.4, (dx, dy, age) => {
      const tall = 26 * Math.min(1, age * 4) * (age > 0.78 ? (1 - age) * 4.5 : 1);
      const y = dy + tall;
      if (dy > 0 || y < -1) return null;
      const tone = dx < -1 ? '#e6ffc4' : dx < 1.6 ? '#8df06a' : '#3c9a55';
      if (y < 9) {
        const close = age > 0.35 ? 0.62 : 1;
        for (const f of [-1.5, -0.5, 0.5, 1.5])
          if (Math.abs(dx - f * 3.6 * (y < 5 ? close : 1)) < 1.1 && y > Math.abs(f)) return tone;
        return null;
      }
      return Math.abs(dx) < (y < 15 ? 5.4 : 2.8) ? tone : null;
    }),
    ring(['#e6ffc4', '#8df06a', '#5d2f73'], 9),
  ),
  // Berserker: redemoinho de sangue.
  sangue: ({ r, a, t, x, y }) => {
    if (r > 0.98 || !fade(x, y, Math.max(0, t * 2.2 - 1.2))) return null;
    const arm = mod((a * 3) / TAU - r * 1.1 - t * 2.6, 1);
    const width = 0.5 * (1 - r * 0.45);
    if (arm > width || r < 0.14) return null;
    return ['#ffffff', '#ff9a86', '#e2483f', '#8a1f38'][Math.floor((arm / width) * 4)];
  },
  // Invocador: buraco negro.
  buraco: layers(
    ({ r, t }) => {
      const core = 0.36 * Math.sin(Math.min(1, t * 1.12) * Math.PI) ** 0.4;
      return r < core ? '#0d0a22' : r < core + 0.05 ? '#ffffff' : r < core + 0.1 ? '#ff9bd8' : null;
    },
    ({ r, a, t, x, y }) => {
      if (r > 0.98 || !fade(x, y, Math.max(0.1, r * 0.6 + t * 0.4))) return null;
      const arm = mod((a * 4) / TAU + Math.log(r + 0.05) * 0.9 + t * 3, 1);
      return arm < 0.18 ? '#ffd6f2' : arm < 0.36 ? '#b56bff' : arm < 0.52 ? '#4b2a86' : null;
    },
  ),
  // Clérigo: raio divino.
  raio: layers(
    ({ dx, dy, t }) => {
      const strike = Math.floor(t * 4.5);
      if (dy > 0 || t > 0.86) return null;
      const bend = (fractalNoise(dy / 11 + strike * 17, 5) - 0.5) * 54 * Math.min(1, -dy / 24);
      const off = Math.abs(dx - bend);
      const branch = Math.abs(dx - bend - (dy + 62) * (strike % 2 ? 0.9 : -0.9));
      if (off < 2.2) return '#ffffff';
      if (off < 5) return '#ffe95a';
      return dy > -62 && dy > -46 && branch < 1.2 ? '#fff6b0' : null;
    },
    ({ r, a, t, x, y }) => {
      if (r > 0.95 || !fade(x, y, 0.15 + t * 0.8)) return null;
      const spark = Math.abs(Math.sin(a * 5 + (fractalNoise(r * 9, Math.floor(t * 9)) - 0.5) * 5));
      return spark < 0.09 / (r + 0.12) ? (r < 0.5 ? '#ffffff' : '#ffe95a') : null;
    },
    ring(['#ffffff', '#fff6b0', '#ffe95a'], 10),
  ),
  // Druida: furacão de folhas.
  furacao: ({ dx, dy, t, x, y }) => {
    const height = -dy + 26;
    if (height < 0 || height > 112) return null;
    const width = (14 + height * 0.52) * Math.sin(Math.min(1, t * 1.05 + 0.05) * Math.PI) ** 0.5;
    const u = dx - Math.sin(height / 16 + t * 14) * 5;
    if (Math.abs(u) > width) return null;
    const turn = mod(height / 13 + (u / width) * 0.7 - t * 6, 1);
    const leaf = fractalNoise(u / 3 + t * 30, dy / 3) > 0.76;
    if (leaf) return u < 0 ? '#e8ffb0' : '#8fce52';
    if (!fade(x, y, 0.25 + Math.abs(u / width) * 0.3)) return null;
    return turn < 0.14 ? '#ffffff' : turn < 0.32 ? '#b8ffd0' : turn < 0.44 ? '#63bd9c' : null;
  },
  // Monge: mil punhos.
  punhos: sprouts(scatter(20, 113), 0.72, (dx, dy, age, { spin }) => {
    const y = dy + 8;
    const size = 5 + spin * 3;
    if (age < 0.5 && Math.abs(dx) < size && Math.abs(y) < size * 0.8) {
      if (y < -size * 0.2 && mod(dx + size, size / 2) < 1) return '#c06a28';
      return dx + y < -size * 0.5 ? '#fff3c4' : dx + y < size * 0.6 ? '#ffc861' : '#e88a32';
    }
    const reach = Math.hypot(dx, y);
    const spike = Math.cos(Math.atan2(y, dx) * 8) > 0.45;
    return spike && reach > size + age * 6 && reach < size + 3 + age * 13 ? '#ffffff' : null;
  }),
  // Bardo: ondas de som coloridas.
  acorde: ({ r, a, t, x, y }) => {
    const colors = ['#ff8fc7', '#ffd166', '#6ef3e0', '#b56bff'];
    for (let i = 0; i < 4; i++) {
      const age = t * 1.7 - i * 0.2;
      if (age <= 0 || age >= 1) continue;
      const edge = age + Math.sin(a * 10 + i * 2 + t * 8) * 0.035;
      const gap = Math.abs(r - edge);
      if (gap < 0.028) return '#ffffff';
      if (gap < 0.075 && fade(x, y, age * 0.7)) return colors[i];
    }
    return null;
  },
  // Cavaleiro mágico: cristais de gelo.
  gelo: layers(
    sprouts(scatter(19, 127, 0.04), 0.3, (dx, dy, age, { spin }) => {
      const tall = (18 + spin * 20) * Math.min(1, age * 5);
      if (age > 0.82 && fractalNoise(dx / 2 + 9, dy / 2 + 9) < (age - 0.6) * 1.8) return null;
      if (dy > 1 || dy < -tall) return null;
      const lean = dy * (spin - 0.5) * 0.7;
      const width = 5.4 * (1 + dy / tall) + 0.5;
      const u = dx - lean;
      if (Math.abs(u) > width) return null;
      return u < -width * 0.2 ? '#ffffff' : u < width * 0.35 ? '#a6e8ff' : '#4f9fdc';
    }),
    ring(['#ffffff', '#c8f4ff', '#6fbdf0'], 12),
  ),
};
