import { fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { measure } from '../roots/ground.mjs';
import { INK } from '../world/palette.mjs';
import { BRASS, CREAM, DUSK } from './palette.mjs';

const EDGE = 40;
/** Engrenagens gigantes lá embaixo: [x, y, raio, dentes]. */
const GEARS = [
  [150, 210, 170, 22],
  [960, 210, 190, 24],
  [300, 860, 200, 26],
  [880, 860, 180, 22],
  [560, 60, 150, 20],
];

function depths(x, y) {
  for (const [i, [cx, cy, r, teeth]] of GEARS.entries()) {
    const d = Math.hypot(x - cx, y - cy);
    const angle = Math.atan2(y - cy, x - cx);
    const rim = r + (Math.sin(angle * teeth) > 0 ? 12 : 0);
    if (d > rim) continue;
    const spoke = Math.abs(Math.sin(angle * 3 + i)) * d;
    const isHole = d > r * 0.3 && d < r * 0.76 && spoke > 16;
    if (isHole) continue;
    const edge = rim - d < 2 || Math.abs(d - r * 0.76) < 1.4 || Math.abs(d - r * 0.3) < 1.4;
    return edge
      ? DUSK[5]
      : rampColor(DUSK, 2.2 + (d / r) * 0.8 + (fractalNoise(x / 12, y / 12) - 0.5), x, y);
  }
  return rampColor(DUSK, 4.2 + (fractalNoise(x / 60, y / 40) - 0.5) * 1.6, x, y);
}

/** Piso de latão e creme. As salas redondas têm um mostrador gravado. */
export function paintClockwork({ width, height, rooms, paths, dials = [] }) {
  const canvas = new Canvas(width, height);
  const field = measure(width, height, rooms, paths);
  const at = (x, y) => (y < 0 || y >= height ? 99 : field[y * width + x]);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const inside = at(x, y);
      if (inside < 0) {
        canvas.set(x, y, floorAt(x, y, inside));
        continue;
      }
      let drop = 1;
      while (drop <= EDGE && at(x, y - drop) >= 0) drop++;
      if (drop <= EDGE) {
        const tooth = Math.floor(x / 9) % 2;
        canvas.set(
          x,
          y,
          drop < 3 || drop === EDGE
            ? INK
            : drop < 14
              ? rampColor(BRASS, 1.8 + drop / 9 + tooth * 0.8, x, y)
              : drop - 14 < (tooth ? 20 : 26)
                ? rampColor(CREAM, 3 + drop / 22 + (fractalNoise(x / 7, y / 9) - 0.5), x, y)
                : depths(x, y),
        );
        continue;
      }
      canvas.set(x, y, depths(x, y));
    }

  function floorAt(x, y, inside) {
    if (inside > -2) return INK;
    if (inside > -9) return rampColor(BRASS, 1 - inside / 5 + (x % 13 < 2 ? 1 : 0), x, y);
    for (const { x: cx, y: cy, rx, ry } of dials) {
      const [u, v] = [(x - cx) / rx, (y - cy) / ry];
      const d = Math.hypot(u, v);
      if (d > 0.92) continue;
      const angle = Math.atan2(v, u);
      const hour = ((angle / (Math.PI * 2)) * 12 + 12) % 1;
      const near = Math.min(hour, 1 - hour);
      const isRing = Math.abs(d - 0.86) < 0.012 || Math.abs(d - 0.66) < 0.009;
      const isMark = d > 0.69 && d < 0.83 && near < 0.075;
      const isRay = d < 0.3 && Math.abs(Math.sin(angle * 6)) > 0.7 + d * 0.9;
      if (isRing || isMark || isRay) return rampColor(BRASS, isMark ? 1.6 : 2.3, x, y);
      return rampColor(
        CREAM,
        (d < 0.3 ? 2.6 : d < 0.66 ? 1.5 : 1) + (fractalNoise(x / 9, y / 7) - 0.5) * 1.2,
        x,
        y,
      );
    }
    const [row, shift] = [Math.floor(y / 14), Math.floor(y / 14) % 2 ? 14 : 0];
    const seam = (x + shift) % 28 < 1 || y % 14 < 1;
    const tint = fractalNoise(Math.floor((x + shift) / 28) * 2.7, row * 1.9);
    return seam
      ? CREAM[4]
      : rampColor(CREAM, 1.1 + tint * 1.7 + (fractalNoise(x / 6, y / 5) - 0.5) * 0.7, x, y);
  }
  return canvas;
}

/** O mostrador inteiro, visto de cima: é nele que a Meia-Noite luta. */
export function paintDial({ width, height, floor }) {
  const rooms = [{ ...floor, rx: floor.rx + 16, ry: floor.ry + 12 }];
  return paintClockwork({ width, height, rooms, paths: [], dials: [floor] });
}

/** O alto da torre, por dentro: o mostrador de vidro atrás, e a corda. */
export function paintAttic({ width, height }) {
  const canvas = new Canvas(width, height);
  const [cx, cy, r] = [width / 2, 112, 96];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const d = Math.hypot(x - cx, y - cy);
      const angle = Math.atan2(y - cy, x - cx);
      const hour = ((angle / (Math.PI * 2)) * 12 + 12) % 1;
      const mark = d > r * 0.74 && d < r * 0.88 && Math.min(hour, 1 - hour) < 0.07;
      const isFloor = y > 212;
      canvas.set(
        x,
        y,
        d < r
          ? mark
            ? BRASS[5]
            : rampColor(
                ['#fff8e0', '#ffe8b0', '#f8c888', '#d89a80', '#a07090'],
                0.4 + d / 70 + (fractalNoise(x / 20, y / 16) - 0.5),
                x,
                y,
              )
          : d < r + 9
            ? rampColor(BRASS, 1.6 + (d - r) / 3 + (Math.sin(angle * 40) > 0 ? 0.8 : 0), x, y)
            : isFloor
              ? y % 16 < 1 || (x + Math.floor(y / 16) * 23) % 58 < 1
                ? '#38242c'
                : rampColor(
                    ['#b8805c', '#845444', '#583638', '#38242c'],
                    0.8 + Math.abs(x - cx) / 170 + (fractalNoise(x / 24, y / 3) - 0.5) * 1.2,
                    x,
                    y,
                  )
              : y > 206
                ? INK
                : y % 11 < 1 || (x + (Math.floor(y / 11) % 2) * 12) % 24 < 1
                  ? DUSK[4]
                  : rampColor(DUSK, 1.8 + (d - r) / 90 + (fractalNoise(x / 6, y / 6) - 0.5), x, y),
      );
    }
  return canvas;
}
