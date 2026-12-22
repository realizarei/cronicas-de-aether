import { dither, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { INK } from '../world/palette.mjs';
import { CYAN, PINK, PLANK, ROCK, ROOT, SAP, SOIL } from './palette.mjs';

/** Altura da parede de raízes vista de frente. */
const WALL = 34;

const segment = ([ax, ay], [bx, by], x, y) => {
  const [dx, dy] = [bx - ax, by - ay];
  const k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - ax - dx * k, y - ay - dy * k);
};

/** Distância até o chão de cada pixel; negativa do lado de dentro. */
export function measure(width, height, rooms, tunnels) {
  const field = new Float32Array(width * height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      let nearest = 999;
      for (const { x: cx, y: cy, rx, ry } of rooms) {
        const r = Math.hypot((x - cx) / rx, (y - cy) / ry);
        nearest = Math.min(nearest, (r - 1) * Math.min(rx, ry));
      }
      for (const { width: w, points } of tunnels)
        for (let i = 1; i < points.length; i++)
          nearest = Math.min(nearest, segment(points[i - 1], points[i], x, y) - w / 2);
      field[y * width + x] = nearest + (fractalNoise(x / 17, y / 13) - 0.5) * 9;
    }
  return field;
}

/** Fio de raiz que serpenteia pela pedra: 0 no meio dele, 1 longe. */
export const strand = (x, y, scale, seed) =>
  Math.min(1, Math.abs(fractalNoise(x / scale + seed, y / (scale * 0.7) + seed) - 0.5) * 9);

/** Desenha cavernas vistas de cima, com a parede do fundo de cada sala à mostra. */
export function drawCave({ width, height, rooms, tunnels, veins = [], lights = [], stage }) {
  const canvas = new Canvas(width, height);
  const field = measure(width, height, rooms, tunnels);
  const at = (x, y) => (y < 0 || y >= height ? 99 : field[y * width + x]);
  /** Quanto cada fungo ilumina o ponto. */
  const glow = (x, y) => {
    let best = { power: 0, ramp: CYAN };
    for (const light of lights) {
      const power = 1 - Math.hypot(x - light.x, (y - light.y) * 1.35) / light.radius;
      if (power > best.power) best = { power, ramp: light.ramp };
    }
    return best;
  };

  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const inside = at(x, y);
      const { power, ramp } = glow(x, y);
      if (inside < 0) {
        // Chão de terra, mais claro no meio e tingido pelos fungos.
        const mottled = (fractalNoise(x / 23, y / 15) - 0.5) * 2.6;
        const edge = Math.max(0, 1 + inside / 16) * 2;
        const shade = at(x, y - 9) > 0 ? 1.4 : 0;
        const tone = 2.6 + mottled + edge + shade - power * 1.7;
        const root = strand(x, y, 62, 40);
        if (root < 0.16 && fractalNoise(x / 40, y / 40 + 9) > 0.47)
          canvas.set(x, y, rampColor(ROOT, 1.6 + root * 12 + shade - power, x, y));
        else if (power > 0.45 + dither(x, y) * 0.75)
          canvas.set(x, y, rampColor(ramp, 4 + mottled * 0.5 - power * 0.6, x, y));
        else canvas.set(x, y, rampColor(SOIL, tone, x, y));
        if (fractalNoise(x / 2.1, y / 1.7) > 0.86) canvas.set(x, y, SOIL[power > 0.3 ? 1 : 2]);
        continue;
      }
      let drop = 0;
      while (drop <= WALL && at(x, y + drop) >= 0) drop++;
      if (drop <= WALL) {
        // Parede: raízes grossas descendo até o chão.
        const height01 = drop / WALL;
        const groove = fractalNoise(x / 4.6 + Math.sin(y / 11) * 0.8, y / 38 + 5);
        const tone = 1.2 + (groove - 0.5) * 6 + height01 * 1.6 - power * 1.4;
        const gap = groove > 0.66;
        const color = gap ? ROCK[4] : rampColor(ROOT, tone, x, y);
        canvas.set(x, y, drop < 3 ? ROCK[4] : drop > WALL - 2 ? ROOT[1] : color);
        continue;
      }
      if (inside < 2.5) {
        canvas.set(x, y, INK);
        continue;
      }
      // Topo da terra, atravessado por raízes que somem no escuro.
      const far = Math.min(1, inside / 90);
      const thick = strand(x, y, 90, 3);
      const thin = strand(x, y, 44, 21);
      if (thick < 0.3) canvas.set(x, y, rampColor(ROOT, 2 + thick * 7 + far * 3, x, y));
      else if (thick < 0.36) canvas.set(x, y, ROCK[5]);
      else if (thin < 0.14) canvas.set(x, y, rampColor(ROOT, 3 + thin * 9 + far * 2, x, y));
      else
        canvas.set(
          x,
          y,
          rampColor(ROCK, 1.6 + far * 3 + (fractalNoise(x / 12, y / 9) - 0.5) * 2, x, y),
        );
    }

  if (stage) paintStage(canvas, stage);
  for (const vein of veins) paintVein(canvas, vein);
  return canvas;
}

/** Raiz fina com seiva parada dentro, do bulbo até a tranca. */
function paintVein(canvas, points) {
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 1.5);
    for (let s = 0; s <= steps; s++) {
      const k = s / steps;
      const x = Math.round(a.x + (b.x - a.x) * k);
      const y = Math.round(a.y + (b.y - a.y) * k + Math.sin((i + k) * 7) * 2.5);
      for (const [dx, dy, color] of [
        [0, -2, ROOT[1]],
        [0, 2, INK],
        [0, -1, ROOT[2]],
        [0, 1, ROOT[3]],
        [0, 0, s % 9 < 6 ? SAP[3] : SAP[4]],
      ])
        canvas.set(x + dx, y + dy, color);
    }
  }
}

/** Tablado de madeira, com a beirada da frente e ribalta de fungos. */
function paintStage(canvas, { x: cx, y: cy, rx, ry }) {
  for (let y = cy - ry - 12; y <= cy + ry + 26; y++)
    for (let x = cx - rx - 14; x <= cx + rx + 14; x++) {
      const wide = rx + 12;
      const tall = ry + 9;
      const u = (x - cx) / wide;
      const r = Math.hypot(u, (y - cy) / tall);
      if (r > 1) {
        const front = cy + tall * Math.sqrt(Math.max(0, 1 - u * u));
        if (y < cy || Math.abs(u) > 1 || y - front > 15) continue;
        const drop = y - front;
        canvas.set(
          x,
          y,
          drop > 13 ? INK : drop < 2 ? PLANK[0] : (x + 400) % 14 < 1 ? PLANK[5] : PLANK[3],
        );
        continue;
      }
      if (r > 0.965) {
        canvas.set(x, y, PLANK[0]);
        continue;
      }
      const row = Math.floor(y / 11);
      const seam = y % 11 === 0 || (x + row * 53) % 74 === 0;
      // Luz do refletor no centro do palco.
      const spot = Math.hypot((x - cx) / (rx * 0.62), (y - cy) / (ry * 0.66));
      const grain = (fractalNoise(x / 26 + row * 9, y / 2.6) - 0.5) * 2.4;
      const tone = 1.1 + grain + Math.min(2.4, spot * 1.7);
      canvas.set(x, y, seam ? PLANK[4] : rampColor(PLANK, tone, x, y));
    }
  // Ribalta.
  for (let i = -8; i <= 8; i++) {
    const u = i / 9;
    const x = Math.round(cx + (rx + 12) * u);
    const y = Math.round(cy + (ry + 9) * Math.sqrt(1 - u * u)) + 1;
    if (Math.abs(i) < 1.5) continue;
    const ramp = i % 2 ? CYAN : PINK;
    for (let dy = -3; dy <= 2; dy++)
      for (let dx = -4; dx <= 4; dx++)
        if (Math.hypot(dx / 4.4, dy / 3.2) < 1)
          canvas.set(x + dx, y + dy, ramp[dy < -1 ? 0 : dy < 1 ? 1 : 2]);
  }
}
