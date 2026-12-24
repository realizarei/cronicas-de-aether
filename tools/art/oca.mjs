// Desenha Oca em public/assets/oca. Uso: node tools/art/oca.mjs [prévias] [só este desenho]
import { HOLLOW, REST_SQUARE } from '../../src/content/maps/oca.ts';
import { hash2, mosaic } from './cells.mjs';
import { fractalNoise, rampColor } from './noise.mjs';
import { GRAY, OCA_ART } from './oca/art.mjs';
import { Canvas } from './png.mjs';
import { saveKingdom } from './saveKingdom.mjs';
import { fill } from './sheet.mjs';

/** Pó em cima de pedra: quase liso, com o desenho da rua aparecendo por baixo. */
function street(x, y, light = 0) {
  const cell = mosaic(x, y * 1.3, 19, 3);
  const veil = fractalNoise(x / 38, y / 26);
  const seam = cell.edge < 1.4 && veil < 0.62;
  return rampColor(
    GRAY,
    (seam ? 3.4 : 1.9) +
      (cell.id - 0.5) * 0.9 * (1 - veil) +
      (fractalNoise(x / 7, y / 6) - 0.5) +
      light,
    x,
    y,
  );
}

function sky(canvas, width, base) {
  fill(canvas, 0, 0, width, base, (x, y) =>
    rampColor(GRAY, 0.2 + (y / base) * 0.9 + (fractalNoise(x / 90, y / 30) > 0.6 ? -0.4 : 0), x, y),
  );
  for (const [layer, tone] of [
    [0, 1.8],
    [1, 2.6],
  ])
    for (let x = 0; x < width; x++) {
      const top = Math.floor(base - 40 + layer * 18 - fractalNoise(x / 46 + layer * 5, 3) * 30);
      fill(canvas, x, top, x + 1, base, (px, y) => rampColor(GRAY, tone, px, y));
    }
  // Fumaça de chaminé que parou no meio do caminho.
  for (const cx of [130, 270, 640])
    for (let i = 0; i < 7; i++)
      fill(canvas, cx - 14, 20 + i * 9, cx + 26, 34 + i * 9, (x, y) =>
        Math.hypot((x - cx - i * 2.4) / (13 - i), (y - 28 - i * 9) / 6) < 1
          ? GRAY[i % 2 ? 1 : 2]
          : null,
      );
}

const town = ({ width, height, square, houses }) => {
  const canvas = new Canvas(width, height);
  fill(canvas, 0, 140, width, height, (x, y) => {
    const edge =
      Math.min(x - 8, width - 8 - x, height - 12 - y) + (fractalNoise(x / 20, y / 20) - 0.5) * 12;
    if (edge < 0) return rampColor(GRAY, 4 + (fractalNoise(x / 6, y / 6) - 0.5), x, y);
    const far = Math.hypot((x - square.x) / 128, (y - square.y) / 82);
    if (Math.abs(far - 1) < 0.02) return GRAY[4];
    if (far < 1)
      return (Math.floor(far * 7) +
        Math.floor((Math.atan2(y - square.y, x - square.x) * 9) / Math.PI)) %
        2
        ? street(x, y, 0.5)
        : street(x, y, -0.3);
    const yard = houses.some((h) => Math.hypot((x - h.x) / 74, (y - h.y) / 34) < 1);
    return yard && hash2(x >> 1, y >> 2) > 0.8 ? GRAY[3] : street(x, y, yard ? 0.6 : 0);
  });
  sky(canvas, width, 148);
  return canvas;
};

const plaza = ({ width, height, floor }) => {
  const canvas = new Canvas(width, height);
  const [cx, cy] = [width / 2, (floor.top + floor.bottom) / 2];
  fill(canvas, 0, 104, width, height, (x, y) => {
    const far = Math.hypot((x - cx) / 262, (y - cy) / 158);
    if (far > 1.02) return rampColor(GRAY, 4.4 + (fractalNoise(x / 6, y / 6) - 0.5), x, y);
    if (far > 0.98) return GRAY[5];
    const ring = Math.floor(far * 9);
    const slab = Math.floor(
      ((Math.atan2(y - cy, x - cx) + Math.PI) / (Math.PI * 2)) * (6 + ring * 4),
    );
    const turn = (((Math.atan2(y - cy, x - cx) + Math.PI) / (Math.PI * 2)) * (6 + ring * 4)) % 1;
    if ((far * 9) % 1 < 0.05 || turn < 0.03) return GRAY[4];
    return street(x, y, (hash2(ring, slab) - 0.5) * 0.9);
  });
  sky(canvas, width, 112);
  return canvas;
};

saveKingdom('oca', {
  ...OCA_ART,
  'floor-town': () => town(HOLLOW),
  'floor-square': () => plaza(REST_SQUARE),
});
