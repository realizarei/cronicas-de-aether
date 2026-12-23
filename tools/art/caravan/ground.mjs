import { dither, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { INK } from '../world/palette.mjs';
import { SAND, SEAM, SHELL } from './palette.mjs';

export const TILE = 320;

const hash = (x, y) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
/** Ruído que se repete a cada `period` casas, para o chão rolar sem emenda. */
export function loopNoise(x, y, period) {
  const ease = (t) => t * t * (3 - 2 * t);
  const [x0, y0] = [Math.floor(x), Math.floor(y)];
  const [fx, fy] = [ease(x - x0), ease(y - y0)];
  const at = (i, j) =>
    hash((((x0 + i) % period) + period) % period, (((y0 + j) % period) + period) % period);
  const top = at(0, 0) * (1 - fx) + at(1, 0) * fx;
  return top * (1 - fy) + (at(0, 1) * (1 - fx) + at(1, 1) * fx) * fy;
}

/** Areia que emenda com ela mesma nos quatro lados. */
export function paintSandTile() {
  const canvas = new Canvas(TILE, TILE);
  for (let y = 0; y < TILE; y++)
    for (let x = 0; x < TILE; x++) {
      const k = TILE / 5;
      const warp = loopNoise(x / k, y / k, 5) * 2 + loopNoise((x / k) * 2, (y / k) * 2, 10);
      const wave = Math.sin((y / TILE) * Math.PI * 2 * 9 + warp * 3.4) * 0.8;
      const dune = loopNoise((x / TILE) * 3, (y / TILE) * 3 + 0.4, 3) * 3;
      canvas.set(x, y, rampColor(SAND, 0.6 + wave + dune * 0.7, x, y));
    }
  return canvas;
}

const HEX = 58;
/** Centro da placa hexagonal mais próxima e a distância até a emenda. */
function scute(x, y) {
  const h = HEX * 0.866;
  let best = [999, 999, 0, 0];
  const row = Math.round(y / h);
  for (let r = row - 1; r <= row + 1; r++) {
    const shift = Math.abs(r % 2) * (HEX / 2);
    const c = Math.round((x - shift) / HEX);
    for (let i = c - 1; i <= c + 1; i++) {
      const d = Math.hypot(x - (i * HEX + shift), y - r * h);
      if (d < best[0]) best = [d, best[0], i, r];
      else if (d < best[1]) best[1] = d;
    }
  }
  return { edge: best[1] - best[0], d: best[0], id: best[2] * 7 + best[3] * 13 };
}

/** Casco visto de cima: placas, borda e um anel de caminho pisado. */
export function paintShell({ width, height, shell }) {
  const canvas = new Canvas(width, height);
  const { x: cx, y: cy, rx, ry } = shell;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const [u, v] = [(x - cx) / (rx + 34), (y - cy) / (ry + 30)];
      const r = Math.hypot(u, v);
      const angle = Math.atan2(v, u);
      const lobe = Math.abs((((angle / Math.PI) * 13 + 26) % 1) - 0.5);
      const rim = 1 - Math.max(0, lobe - 0.3) * 0.09;
      if (r > rim) {
        // Lateral do casco, que desce atrás da borda.
        const drop = Math.hypot(u, (y - 26 - cy) / (ry + 30));
        if (v > -0.2 && drop < rim)
          canvas.set(
            x,
            y,
            drop > rim - 0.012 ? INK : rampColor(SHELL, 3.6 + (drop - 0.9) * 6, x, y),
          );
        continue;
      }
      if (r > rim - 0.008) {
        canvas.set(x, y, INK);
        continue;
      }
      if (r > 0.905) {
        // Placas da beirada.
        const seam = lobe > 0.47 || r < 0.913;
        canvas.set(
          x,
          y,
          seam
            ? SEAM[3]
            : rampColor(
                SHELL,
                1.4 + (r - 0.9) * 22 + u * 0.8 + (fractalNoise(x / 12, y / 12) - 0.5) * 1.6,
                x,
                y,
              ),
        );
        continue;
      }
      const { edge, d, id } = scute(x - cx, y - cy);
      const rings = Math.sin(d * 0.62) * 0.36;
      const moss = fractalNoise(x / 30, y / 24);
      const path =
        Math.abs(Math.hypot((x - cx) / rx, (y - cy) / ry) - 0.46) < 0.1 ||
        (Math.abs(x - cx) < 30 && Math.abs(y - cy) > ry * 0.5);
      if (edge < 2.2) {
        canvas.set(x, y, edge < 1 ? SEAM[2] : SEAM[3]);
        continue;
      }
      const lift = ((((id * 29) % 11) + 11) % 11) / 11;
      const tone =
        1.1 + lift * 1.2 + rings + u * 0.7 + v * 0.5 + (edge < 5 ? -0.6 : 0) + (moss - 0.5) * 1.6;
      if (path && fractalNoise(x / 9, y / 8) + dither(x, y) * 0.24 > 0.42)
        canvas.set(
          x,
          y,
          rampColor(SAND, 1 + lift * 0.9 + (fractalNoise(x / 6, y / 5) - 0.5) * 2, x, y),
        );
      else canvas.set(x, y, rampColor(SHELL, tone, x, y));
      // Florzinhas no musgo.
      if (moss > 0.62 && hash(x, y) > 0.992)
        for (const [dx, dy, c] of [
          [0, 0, '#ffe07a'],
          [1, 0, '#fff4f8'],
          [-1, 0, '#fff4f8'],
          [0, 1, '#fff4f8'],
          [0, -1, '#fff4f8'],
        ])
          canvas.set(x + dx, y + dy, c);
    }
  return canvas;
}
