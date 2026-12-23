import { createRandom, dither, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { INK } from '../world/palette.mjs';
import { CHINA, CLOTH, GOLD, NIGHT, STEEL, WINE } from './palette.mjs';

const EDGE = 12;
const DROP = 74;

/** Salão sem paredes: noite, estrelas e a mesa que continua para os dois lados. */
export function paintHall({ width, height, table }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(31);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const cloud = fractalNoise(x / 130, y / 60);
      const warm = Math.max(0, 1 - Math.hypot((x - width / 2) / 430, (y - table.top) / 210));
      canvas.set(x, y, rampColor(NIGHT, 5.3 - cloud * 1.7 - warm * 1.9, x, y));
    }
  paintTowers(canvas, width, table.top);
  paintWatchers(canvas, random, width, table.top);
  for (let i = 0; i < 60; i++) {
    const [x, y] = [Math.floor(random() * width), Math.floor(random() * table.top)];
    canvas.set(x, y, i % 4 ? '#5b4c86' : '#8f7ac8');
    if (i % 11 === 0)
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        canvas.set(x + dx, y + dy, '#8f7ac8');
  }
  for (let y = table.top; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (y < table.bottom) {
        paintCloth(canvas, x, y, table, width);
        continue;
      }
      // Pano caindo na frente, em gomos, com barrado dourado.
      const fall = y - table.bottom;
      const fold = Math.sin(x / 13 + Math.sin(x / 47) * 2);
      const hem = DROP - 12 + Math.sin(x / 13) * 6;
      if (fall > hem) continue;
      const tone = 2.6 + fold * 1.3 + (fall / DROP) * 1.8;
      const border = fall > hem - 10;
      canvas.set(
        x,
        y,
        fall < 2 ? INK : border ? rampColor(GOLD, 1.4 + fold, x, y) : rampColor(CLOTH, tone, x, y),
      );
    }
  for (const [x, y, r] of [
    [312, 276, 17],
    [648, 278, 17],
    [404, 374, 15],
    [566, 372, 16],
    [276, 374, 13],
    [730, 374, 14],
  ])
    paintPlate(canvas, x, y, r);
  for (const [x, y, flip] of [
    [282, 278, 1],
    [678, 280, -1],
    [380, 374, 1],
    [592, 372, -1],
  ])
    paintCutlery(canvas, x, y, flip);
  // Migalhas e pingos de vinho.
  for (let i = 0; i < 260; i++) {
    const [x, y] = [
      Math.floor(random() * width),
      Math.floor(table.top + 16 + random() * (table.bottom - table.top - 26)),
    ];
    canvas.set(x, y, i % 5 ? GOLD[3] : WINE[2]);
  }
  return canvas;
}

function paintCloth(canvas, x, y, table, width) {
  const v = y - table.top;
  if (v < 2) return canvas.set(x, y, INK);
  if (v < EDGE)
    return canvas.set(x, y, rampColor(GOLD, 1 + v / 5 + (Math.floor(x / 8) % 2 ? 0.8 : 0), x, y));
  const crease = Math.abs(((x + 40) % 160) - 80) < 1 ? 0.9 : 0;
  const soft = (fractalNoise(x / 34, y / 22) - 0.5) * 1.8;
  const light = Math.hypot((x - width / 2) / 520, (y - 390) / 210);
  // Passadeira cor de vinho no meio, bordada.
  const mid = Math.abs(y - (table.top + table.bottom) / 2);
  if (mid < 32) {
    const trim = mid > 27;
    const [px, py] = [((x + 24) % 48) - 24, y - (table.top + table.bottom) / 2];
    const bloom = Math.abs(px) + Math.abs(py) * 1.2;
    const stitched = Math.abs(bloom - 14) < 1.4 || bloom < 4;
    return canvas.set(
      x,
      y,
      trim
        ? GOLD[mid > 29 ? 1 : 3]
        : stitched
          ? GOLD[2]
          : rampColor(WINE, 2.4 + soft + light * 1.4, x, y),
    );
  }
  // Vinho derramado, velho e novo.
  const spill = fractalNoise(x / 46 + 9, y / 24 + 3);
  if (spill > 0.67) return canvas.set(x, y, rampColor(WINE, 3 + (0.74 - spill) * 12, x, y));
  if (spill > 0.655) return canvas.set(x, y, CLOTH[4]);
  const check = (Math.floor(x / 24) + Math.floor(y / 24)) % 2 ? 0.28 : 0;
  return canvas.set(x, y, rampColor(CLOTH, 1.25 + check + soft * 0.5 + light * 1.7 + crease, x, y));
}

/** Torres de louça suja, altas demais, sumindo no escuro. */
function paintTowers(canvas, width, floor) {
  for (const [cx, tall, wide] of [
    [40, 190, 34],
    [118, 128, 27],
    [186, 82, 22],
    [778, 90, 23],
    [846, 146, 28],
    [926, 204, 35],
  ])
    for (let i = 0; i * 7 < tall; i++) {
      const lean = Math.sin(i * 0.35 + cx) * 4;
      const half = Math.round(wide * (0.82 + ((i * 5) % 4) * 0.07));
      const y = floor - 4 - i * 7;
      const fade = (i * 7) / 210;
      for (let dy = 0; dy < 6; dy++)
        for (let dx = -half + dy; dx <= half - dy; dx++) {
          const x = Math.round(cx + lean + dx);
          if (x < 0 || x >= width) continue;
          canvas.set(
            x,
            y + dy,
            rampColor(NIGHT, 0.7 + dy * 0.55 + (dx / half) * 0.9 + fade * 2.6, x, y),
          );
        }
    }
}

/** Olhos no escuro: quem ele já comeu continua olhando. */
function paintWatchers(canvas, random, width, floor) {
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(30 + random() * (width - 60));
    const y = Math.floor(24 + random() * (floor - 80));
    const color = ['#38b6cf', '#1f6f96', '#1f6f96'][i % 3];
    for (const side of [-4, 4])
      for (const [dx, dy] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ])
        canvas.set(x + side + dx, y + dy, dy ? color : '#6ef3e0');
  }
}

function paintPlate(canvas, cx, cy, r) {
  for (let y = -r; y <= r; y++)
    for (let x = -r - 6; x <= r + 6; x++) {
      const d = Math.hypot(x / (r + 5), y / (r * 0.8));
      const shadow = Math.hypot((x - 3) / (r + 6), (y - 4) / (r * 0.84));
      if (d > 1) {
        if (shadow < 1) canvas.set(cx + x, cy + y, CLOTH[4]);
        continue;
      }
      const rim = d > 0.66;
      const tone = 0.6 + ((x + y) / r) * 0.7 + (Math.abs(d - 0.66) < 0.05 ? 1.6 : 0);
      canvas.set(
        cx + x,
        cy + y,
        d > 0.94
          ? GOLD[2]
          : rim && Math.abs(d - 0.82) < 0.035
            ? WINE[1]
            : rampColor(CHINA, tone, x + 64, y + 64),
      );
    }
}

function paintCutlery(canvas, cx, cy, flip) {
  for (let y = -22; y <= 22; y++) {
    const half = y < -8 ? (Math.abs(y + 15) < 8 ? 3 : 1) : 1;
    for (let x = -half; x <= half; x++) {
      if (y < -14 && (x === -1 || x === 1)) continue;
      canvas.set(cx + x * flip, cy + y, STEEL[x < 0 ? 1 : 2]);
      if (dither(cx + x, cy + y) > 0.3) canvas.set(cx + x * flip + 2, cy + y + 2, CLOTH[4]);
    }
  }
}
