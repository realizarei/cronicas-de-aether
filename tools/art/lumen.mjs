// Desenha Lúmen em public/assets/lumen. Uso: node tools/art/lumen.mjs [prévias] [só este desenho]
import { BEDS_BELOW, SERAPH_HALL, WHITE_CITY } from '../../src/content/maps/lumen.ts';
import { hash2, mosaic } from './cells.mjs';
import { BLUSH, DEEP, LUMEN_ART, WHITE } from './lumen/art.mjs';
import { fractalNoise, rampColor } from './noise.mjs';
import { Canvas } from './png.mjs';
import { saveKingdom } from './saveKingdom.mjs';
import { fill } from './sheet.mjs';

/** Ladrilho branco sem uma mancha. */
function tile(x, y, cx, cy, size = 30) {
  const [a, b] = [
    (x - cx) / size + (y - cy) / (size * 0.62),
    (x - cx) / size - (y - cy) / (size * 0.62),
  ];
  const edge = Math.min(a - Math.floor(a), b - Math.floor(b));
  if (edge < 0.045) return WHITE[4];
  return rampColor(
    WHITE,
    ((Math.floor(a) + Math.floor(b)) % 2 ? 0.7 : 1.8) + (fractalNoise(x / 30, y / 30) - 0.5),
    x,
    y,
  );
}
const sky = (canvas, width, base) => {
  fill(canvas, 0, 0, width, base, (x, y) =>
    rampColor(
      ['#cfdcf6', '#e0e8f8', ...WHITE.slice(0, 2)],
      (y / base) * 2.6 + (fractalNoise(x / 70, y / 18) > 0.58 ? 1 : 0),
      x,
      y,
    ),
  );
  // Torres idênticas, até onde a vista alcança.
  for (let i = 0; i < width / 42; i++) {
    const x = 21 + i * 42;
    const top = base - 66 - (i % 3) * 14;
    fill(canvas, x - 7, top, x + 7, base, (px, y) =>
      y > top + 8 && (y - top) % 16 < 5 && Math.abs(px - x) < 2
        ? WHITE[4]
        : rampColor(WHITE, 2 + (px - x) / 7, px, y),
    );
    fill(canvas, x - 7, top - 13, x + 7, top, (px, y) =>
      Math.abs(px - x) < (y - top + 13) * 0.55 ? WHITE[px < x ? 1 : 3] : null,
    );
  }
};

const city = ({ width, height, floor, fountain }) => {
  const canvas = new Canvas(width, height);
  fill(canvas, 0, floor.top - 22, width, height, (x, y) => {
    const edge = Math.min(x - 10, width - 10 - x, height - 14 - y);
    if (edge < 0)
      return edge > -3
        ? WHITE[5]
        : rampColor(
            ['#cfdcf6', ...WHITE.slice(1, 4)],
            1 + (fractalNoise(x / 20, y / 12) - 0.5) * 2,
            x,
            y,
          );
    const far = Math.hypot((x - fountain.x) / 142, (y - fountain.y) / 86);
    if (Math.abs(far - 1) < 0.02 || Math.abs(far - 0.9) < 0.012) return WHITE[4];
    if (far > 0.9 && far < 1)
      return Math.floor(((Math.atan2(y - fountain.y, x - fountain.x) + 4) * 15) / Math.PI) % 2
        ? BLUSH[0]
        : WHITE[0];
    return tile(x, y, fountain.x, fountain.y, far < 0.9 ? 22 : 34);
  });
  sky(canvas, width, floor.top - 20);
  fill(canvas, 0, floor.top - 24, width, floor.top - 18, WHITE[4]);
  return canvas;
};

const below = ({ width, height, floor, beds, goddess }) => {
  const canvas = new Canvas(width, height);
  fill(canvas, 0, 0, width, height, (x, y) => {
    if (y < floor.top - 20) {
      const arch = ((x % 96) + 96) % 96;
      const u = Math.abs(arch - 54) / 38;
      const inside = u < 1 && y > 26 + u * u * 26;
      if (Math.abs(u - 1) < 0.05) return DEEP[1];
      const lamp = Math.max(0, 1 - Math.hypot(arch - 54, y - 40) / 60);
      return rampColor(
        DEEP,
        (inside ? 4.2 : 2.8) -
          lamp * 1.2 +
          (y % 14 === 0 && !inside ? 0.8 : 0) +
          (fractalNoise(x / 8, y / 8) - 0.5),
        x,
        y,
      );
    }
    if (y < floor.top - 16) return DEEP[1];
    if (y > floor.bottom + 12) return rampColor(DEEP, 5, x, y);
    const slab =
      (y - floor.top + 40) % 26 < 1 ||
      (x + (Math.floor((y - floor.top + 40) / 26) % 2) * 26) % 52 < 1;
    const end = Math.max(0, (x - goddess.x + 260) / 260);
    return rampColor(
      DEEP,
      (slab ? 3.8 : 2.5) + end * 0.9 + (fractalNoise(x / 11, y / 9) - 0.5) * 1.1,
      x,
      y,
    );
  });
  for (const { x } of beds)
    fill(canvas, x - 34, floor.top - 8, x + 34, floor.top + 10, (px, y) =>
      Math.hypot((px - x) / 34, (y - floor.top) / 9) < 1 ? DEEP[4] : null,
    );
  return canvas;
};

const hall = ({ width, height, floor }) => {
  const canvas = new Canvas(width, height);
  const [cx, cy] = [width / 2, (floor.top + floor.bottom) / 2];
  fill(canvas, 0, 100, width, height, (x, y) => {
    const edge = Math.min(x - 18, width - 18 - x, height - 14 - y);
    if (edge < 0) return edge > -3 ? WHITE[4] : WHITE[1];
    const far = Math.hypot((x - cx) / 190, (y - cy) / 118);
    if (Math.abs(far - 1) < 0.014 || Math.abs(far - 0.5) < 0.014) return WHITE[3];
    const cell = mosaic(x, y * 1.4, 44, 5);
    // Quase nada para se guiar: só uma emenda bem clara.
    return cell.edge < 1.2 ? WHITE[2] : hash2(x, y) > 0.997 ? WHITE[3] : WHITE[far < 1 ? 0 : 1];
  });
  sky(canvas, width, 106);
  return canvas;
};

saveKingdom('lumen', {
  ...LUMEN_ART,
  'floor-city': () => city(WHITE_CITY),
  'floor-below': () => below(BEDS_BELOW),
  'floor-hall': () => hall(SERAPH_HALL),
});
