// Desenha o último capítulo em public/assets/last. Uso: node tools/art/last.mjs [prévias] [só este desenho]
import { HOME_ROAD, LAST_PLAIN, MAELIS_HOUSE, STAR_ROOM } from '../../src/content/maps/last.ts';
import { hash2, mosaic } from './cells.mjs';
import { CLOTH, GOLD, HOME, LAST_ART, NIGHT } from './last/art.mjs';
import { createRandom, fractalNoise, rampColor } from './noise.mjs';
import { Canvas } from './png.mjs';
import { saveKingdom } from './saveKingdom.mjs';
import { fill } from './sheet.mjs';

/** Estrela partida: vidro da noite, com ouro nas emendas. */
function shard(x, y, seed, gold = 0.5) {
  const cell = mosaic(x, y * 1.25, 40, seed);
  if (cell.edge < 1.1) return cell.id > gold ? GOLD[2] : NIGHT[1];
  if (cell.edge < 2.6) return NIGHT[2];
  const tilt = (x - cell.x + (y * 1.25 - cell.y) * 1.3) / 40;
  const shine = Math.abs(((x + y * 0.7 + cell.id * 80) % 62) - 8) < 1.3 ? -1.3 : 0;
  return rampColor(
    NIGHT,
    3.7 + (cell.id - 0.5) * 1.5 + tilt * 0.7 + shine + (fractalNoise(x / 8, y / 8) - 0.5) * 0.7,
    x,
    y,
  );
}
const space = (canvas, x0, y0, x1, y1, random, count) => {
  fill(canvas, x0, y0, x1, y1, (x, y) =>
    rampColor(NIGHT, 6 - fractalNoise(x / 70, y / 40) * 2.2, x, y),
  );
  for (let i = 0; i < count; i++) {
    const [x, y] = [Math.floor(x0 + random() * (x1 - x0)), Math.floor(y0 + random() * (y1 - y0))];
    canvas.set(x, y, i % 5 ? NIGHT[1] : GOLD[0]);
  }
};

const room = ({ width, height, floor, ways }) => {
  const canvas = new Canvas(width, height);
  const random = createRandom(1801);
  space(canvas, 0, 0, width, height, random, 260);
  const [cx, cy] = [width / 2, (floor.top + floor.bottom) / 2 + 6];
  const island = (x, y) => {
    let far = Math.hypot((x - cx) / 236, (y - cy) / 122);
    for (const way of Object.values(ways)) {
      // Uma passarela até cada passagem.
      const t = Math.max(
        0,
        Math.min(
          1,
          ((x - cx) * (way.x - cx) + (y - cy) * (way.y - cy)) /
            ((way.x - cx) ** 2 + (way.y - cy) ** 2),
        ),
      );
      const off = Math.hypot(
        x - cx - (way.x - cx) * t * 1.16,
        (y - cy - (way.y - cy) * t * 1.16) * 1.3,
      );
      far = Math.min(far, off / 36);
    }
    return far + (fractalNoise(x / 15, y / 15) - 0.5) * 0.12;
  };
  fill(canvas, 0, 60, width, height, (x, y) => {
    const far = island(x, y);
    if (far < 0.97) return shard(x, y, 8, 0.55);
    if (far < 1) return GOLD[1];
    const lip = island(x, y - 11);
    return lip < 1 ? rampColor(NIGHT, 3.4 + (y % 5) / 3, x, y) : null;
  });
  return canvas;
};

const plain = ({ width, height, floor }) => {
  const canvas = new Canvas(width, height);
  const random = createRandom(1802);
  space(canvas, 0, 0, width, height, random, 320);
  // A Estrela partida no horizonte.
  for (let i = 0; i < 18; i++) {
    const [x, y, r] = [60 + random() * (width - 120), 18 + random() * 74, 5 + random() * 11];
    fill(canvas, x - r, y - r * 1.5, x + r, y + r * 1.5, (px, py) => {
      const far = Math.abs(px - x) / r + Math.abs(py - y) / (r * 1.5);
      return far < 1 ? rampColor(NIGHT, (px < x ? 0.4 : 1.8) + far, px, py) : null;
    });
  }
  fill(canvas, 0, floor.top - 24, width, height, (x, y) => {
    const edge =
      Math.min(x - 14, width - 14 - x, height - 14 - y, (y - floor.top + 22) * 1.4) +
      (fractalNoise(x / 18, y / 18) - 0.5) * 16;
    if (edge < 0) return null;
    if (edge < 2) return NIGHT[0];
    const grass = hash2(x, y >> 2);
    if (grass > 0.985) return NIGHT[1];
    return rampColor(
      NIGHT,
      3.5 +
        (fractalNoise(x / 30, y / 18) - 0.5) * 2 +
        (grass > 0.8 ? -0.6 : 0) -
        Math.max(0, 1 - Math.hypot((x - width / 2) / 230, (y - height * 0.6) / 130)) * 0.8,
      x,
      y,
    );
  });
  return canvas;
};

/** Da planície escura até Aurora: a noite acaba no meio do caminho. */
const road = ({ width, height, floor }) => {
  const canvas = new Canvas(width, height);
  const random = createRandom(1803);
  const dawn = ['#fff0c8', '#ffd0a0', '#f0a090', '#b878a0', '#6c5494', '#3a3264', '#17132e'];
  const green = ['#d8dc90', '#a4b868', '#749450', '#506c48', '#38503f', '#263830'];
  const dirt = ['#f0d0a0', '#d0a478', '#a87c60', '#7c5a50', '#543c40'];
  const morning = (x) => Math.max(0, Math.min(1, (x - 300) / 1700));
  fill(canvas, 0, 0, width, floor.top - 10, (x, y) =>
    rampColor(
      dawn,
      6 -
        morning(x) * 4.4 -
        (y / floor.top) * (0.4 + morning(x) * 1.6) +
        (fractalNoise(x / 80, y / 20) - 0.5) * 1.1,
      x,
      y,
    ),
  );
  for (let i = 0; i < 260; i++) {
    const x = Math.floor(random() ** 1.6 * 1700);
    canvas.set(x, Math.floor(random() * 130), i % 4 ? NIGHT[0] : GOLD[0]);
  }
  const [sx, sy] = [2560, 126];
  fill(canvas, sx - 46, sy - 46, sx + 46, sy + 46, (x, y) =>
    Math.hypot(x - sx, y - sy) < 42
      ? rampColor(['#fffbe8', '#fff0c8', '#ffd0a0'], Math.hypot(x - sx, y - sy) / 24, x, y)
      : null,
  );
  for (const [layer, tone] of [
    [0, 1],
    [1, 2.2],
  ])
    for (let x = 0; x < width; x++) {
      const top = Math.floor(
        floor.top - 58 + layer * 24 - fractalNoise(x / 70 + layer * 8, 6) * 38,
      );
      const dusk = 1 - morning(x);
      fill(canvas, x, top, x + 1, floor.top - 8, (px, y) => {
        const night =
          dusk + (hash2(px, y, 5) - 0.5) * 0.3 + (fractalNoise(px / 30, y / 9) - 0.5) * 0.3;
        return rampColor(
          night > 0.55 ? NIGHT : ['#c890a0', '#9c7090', '#74587c', '#544468'],
          (night > 0.55 ? 3 : 0) + tone,
          px,
          y,
        );
      });
    }
  fill(canvas, 0, floor.top - 14, width, height, (x, y) => {
    const light =
      morning(x) * 1.4 + (fractalNoise(x / 16, y / 11) - 0.5) * 0.5 + (hash2(x, y, 3) - 0.5) * 0.24;
    const lane =
      Math.abs(y - 264 - Math.sin(x / 150) * 16) - 25 - (fractalNoise(x / 15, y / 15) - 0.5) * 14;
    const grain = (fractalNoise(x / 9, y / 7) - 0.5) * 1.5;
    if (light < 0.42)
      return lane < 0
        ? rampColor(NIGHT, 2.8 + grain, x, y)
        : rampColor(NIGHT, 3.9 + grain - (hash2(x, y >> 2) > 0.92 ? 1.3 : 0), x, y);
    const dim = Math.max(0, 1.3 - light) * 1.6;
    if (lane < 0) return rampColor(dirt, 1.2 + dim + grain, x, y);
    if (light > 0.9 && hash2(x, y, 7) > 0.994) return hash2(x, y) > 0.5 ? '#ffffff' : CLOTH[0];
    return rampColor(green, 1.6 + dim + grain - (hash2(x, y >> 2) > 0.9 ? 0.9 : 0), x, y);
  });
  return canvas;
};

const house = ({ width, height, floor }) => {
  const canvas = new Canvas(width, height);
  fill(canvas, 0, 0, width, height, '#1c1218');
  const [l, r] = [38, width - 38];
  fill(canvas, l, 16, r, floor.top - 6, (x, y) => {
    if (y > floor.top - 32)
      return x % 16 < 1
        ? HOME[4]
        : rampColor(
            HOME,
            2.3 + (y < floor.top - 29 ? -1 : 0) + (fractalNoise(x / 3, y / 14) - 0.5),
            x,
            y,
          );
    const [u, v] = [x % 24, (y + (Math.floor(x / 24) % 2) * 12) % 24];
    if (Math.hypot(u - 12, v - 12) < 2.6) return CLOTH[1];
    return rampColor(
      ['#f0d8b8', '#e0bc9c', '#c89c84'],
      0.9 + (fractalNoise(x / 20, y / 20) - 0.5),
      x,
      y,
    );
  });
  for (let x = l; x < r; x += 116)
    fill(canvas, x, 16, x + 8, floor.top - 6, (px) => HOME[px === x ? 2 : 3]);
  fill(canvas, l, 12, r, 20, HOME[4]);
  // A janela por onde a manhã entra.
  const [wx, wy] = [240, 62];
  fill(canvas, wx - 34, wy - 32, wx + 34, wy + 30, (x, y) =>
    Math.abs(x - wx) > 29 ||
    Math.abs(y - wy + 1) > 26 ||
    Math.abs(x - wx) < 1.5 ||
    Math.abs(y - wy) < 1.5
      ? HOME[3]
      : rampColor(['#fff6d8', '#ffdca8', '#f4ac8c'], (y - wy + 30) / 26, x, y),
  );
  for (const s of [-1, 1])
    fill(canvas, wx + s * 40 - 9, wy - 34, wx + s * 40 + 9, wy + 34, (x, y) =>
      rampColor(CLOTH, 1 + Math.sin(x * 1.2) * 0.8 + (y - wy) / 60, x, y),
    );
  // Forno de pão, no canto.
  fill(canvas, 70, 50, 150, floor.top - 2, (x, y) => {
    const [u, v] = [(x - 110) / 40, (y - 92) / 44];
    if (Math.hypot(u, Math.min(0, v)) > 1) return null;
    if (Math.hypot((x - 110) / 17, Math.min(0, (y - 106) / 17)) < 1 && y < 124)
      return rampColor(
        ['#fff0b0', '#ffb060', '#d05c40', '#5c2430'],
        Math.hypot((x - 110) / 15, (y - 118) / 18) * 2,
        x,
        y,
      );
    return y % 9 < 1 || (x + (Math.floor(y / 9) % 2) * 8) % 16 < 1
      ? HOME[4]
      : rampColor(HOME, 1.7 + u * 0.8 + (fractalNoise(x / 6, y / 6) - 0.5), x, y);
  });
  fill(canvas, l, floor.top - 6, r, floor.bottom + 14, (x, y) => {
    const board = Math.floor((y - floor.top) / 13);
    if ((y - floor.top + 130) % 13 < 1 || (x + board * 47) % 92 < 1) return HOME[5];
    const rug = Math.hypot((x - 240) / 126, (y - 214) / 48);
    if (rug < 1)
      return rug > 0.93 || (rug > 0.72 && rug < 0.77)
        ? HOME[0]
        : rampColor(CLOTH, 1.4 + (fractalNoise(x / 4, y / 4) - 0.5) * 1.3, x, y);
    const sun = Math.abs(x - 240 - (y - floor.top) * 0.5) < 44 + (y - floor.top) * 0.2;
    return rampColor(
      HOME,
      2 -
        (sun ? 0.8 : 0) +
        hash2(board, Math.floor((x + board * 47) / 92)) * 0.7 +
        (fractalNoise(x / 20, y / 2) - 0.5),
      x,
      y,
    );
  });
  return canvas;
};

saveKingdom('last', {
  ...LAST_ART,
  'floor-room': () => room(STAR_ROOM),
  'floor-plain': () => plain(LAST_PLAIN),
  'floor-road': () => road(HOME_ROAD),
  'floor-house': () => house(MAELIS_HOUSE),
});
