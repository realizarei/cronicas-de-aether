import { hash2, mosaic } from '../cells.mjs';
import { createRandom, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { fill } from '../sheet.mjs';
import { LINE, MASK, SHADE, VOID, WINE, WOOD } from './palette.mjs';

/** Dois olhinhos no escuro. */
const eyes = (canvas, x, y, color) => {
  canvas.set(x, y, color);
  canvas.set(x + 4, y, color);
};

export function roadFloor({ width, height, floor, camp, castle }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(1511);
  const path = (x) => 262 + Math.sin(x / 120) * 26 - Math.max(0, (x - 960) / 150) * 40;
  fill(canvas, 0, 0, width, 170, (x, y) =>
    rampColor(SHADE, 5 - (y / 170) * 1.7 + (fractalNoise(x / 60, y / 22) - 0.5) * 1.2, x, y),
  );
  // A lua grande demais, com cara de máscara.
  const [mx, my] = [940, 48];
  fill(canvas, mx - 34, my - 34, mx + 34, my + 34, (x, y) => {
    const far = Math.hypot(x - mx, y - my);
    if (far > 31) return null;
    if (
      Math.abs(Math.abs(x - mx) - 11) < 5 &&
      Math.abs(y - my + 3) < 2 - Math.abs(Math.abs(x - mx) - 11) * 0.2
    )
      return SHADE[2];
    if (Math.abs(y - my - 13 + ((x - mx) / 10) ** 2) < 1 && Math.abs(x - mx) < 12) return SHADE[2];
    return rampColor(MASK, 0.4 + far / 24 + (fractalNoise(x / 6, y / 6) - 0.5), x, y);
  });
  // Troncos no fundo, em três distâncias, e gente olhando entre eles.
  for (const [layer, tone] of [
    [0, 3.3],
    [1, 4],
    [2, 4.7],
  ])
    for (let x = -8; x < width; x += 16 + layer * 9 + random() * 16) {
      const wide = 4 + layer * 3 + random() * 4;
      for (let y = 0; y < 172; y++) {
        const cx = x + Math.sin(y / 23 + x) * (3 + layer);
        fill(canvas, cx, y, cx + wide * (0.7 + (y / 172) * 0.5), y + 1, (px) =>
          rampColor(SHADE, tone + (px - cx) / wide - 0.4, px, y),
        );
      }
      if (random() > 0.52)
        eyes(
          canvas,
          Math.floor(x + wide + 3),
          Math.floor(84 + random() * 66),
          random() > 0.5 ? WINE[1] : MASK[1],
        );
    }
  fill(canvas, 0, 158, width, height, (x, y) => {
    const lip = 164 + (fractalNoise(x / 14, 5) - 0.5) * 12;
    if (y < lip) return null;
    const off = Math.abs(y - path(x)) - 31 - (fractalNoise(x / 17, y / 17) - 0.5) * 18;
    const fire = Math.max(0, 1 - Math.hypot((x - camp.x) / 110, (y - camp.y) / 62));
    const court = x > castle.x - 150 ? Math.min(1, (x - castle.x + 150) / 30) : 0;
    if (off < 0 || court > hash2(x >> 3, y >> 3)) {
      const cell = mosaic(x, y * 1.3, 17, 11);
      if (cell.edge < 1.6) return SHADE[4];
      return rampColor(
        [MASK[4], ...SHADE.slice(1)],
        1.5 + (cell.id - 0.5) * 1.4 - fire * 1.1 + (fractalNoise(x / 5, y / 5) - 0.5),
        x,
        y,
      );
    }
    if (off < 3) return SHADE[4];
    // Capim roxo, folhas caídas e flores pálidas.
    const blade = hash2(x, y >> 2, 6);
    if (blade > 0.988) return MASK[1];
    if (blade > 0.96) return WINE[2];
    return rampColor(
      SHADE,
      3.3 - fire * 1.6 + (fractalNoise(x / 13, y / 9) - 0.5) * 2.4 + (blade > 0.82 ? -0.9 : 0),
      x,
      y,
    );
  });
  fill(canvas, 0, floor.bottom + 4, width, height, (x, y) =>
    y > floor.bottom + 8 + (fractalNoise(x / 12, 9) - 0.5) * 14
      ? rampColor(SHADE, 4.8, x, y)
      : null,
  );
  return canvas;
}

/** Parede alta de salão: colunas, cortinas de vinho e espelhos que não mostram ninguém. */
function hall(canvas, x0, x1, base, step, isBroken = () => false) {
  fill(canvas, x0, 0, x1, base, (x, y) =>
    rampColor(
      SHADE,
      3.3 + (fractalNoise(x / 30, y / 40) - 0.5) + (y < 16 ? 1.4 : 0) - y / 200,
      x,
      y,
    ),
  );
  for (let x = x0 + step / 2; x < x1; x += step) {
    if (isBroken(x)) continue;
    const half = step * 0.24;
    fill(canvas, x - half - 4, 20, x + half + 4, base - 6, (px, y) => {
      const rise = Math.max(0, (20 + half * 1.4 - y) / (half * 1.4));
      const wide = half * Math.sqrt(Math.max(0, 1 - rise * rise));
      const u = Math.abs(px - x);
      if (u > wide + 3) return null;
      if (u > wide) return px < x ? MASK[2] : MASK[4];
      const streak = (px + y * 0.7) % 40 < 4 || (px + y * 0.7) % 40 === 8;
      const candle = Math.max(0, 1 - Math.hypot(px - x, (y - base * 0.6) * 0.8) / 34);
      return streak
        ? SHADE[0]
        : rampColor(
            [WINE[2], WINE[3], ...SHADE.slice(2)],
            3.6 - candle * 2.3 + (fractalNoise(px / 6, y / 12) - 0.5),
            px,
            y,
          );
    });
    for (const s of [-1, 1])
      fill(
        canvas,
        s < 0 ? x - half - 17 : x + half + 3,
        14,
        s < 0 ? x - half - 2 : x + half + 18,
        base,
        (px, y) => {
          const pinch = Math.abs(y - base * 0.66) < 26 ? 5 - Math.abs(y - base * 0.66) / 6 : 0;
          const from = Math.abs(px - x) - half - 3;
          if (from > 14 - pinch) return null;
          if (Math.abs(y - base * 0.66) < 2) return MASK[1];
          return rampColor(WINE, 2.1 + Math.sin(from * 1.3 + y / 60) * 1.1, px, y);
        },
      );
  }
  for (let x = x0; x <= x1; x += step) {
    if (isBroken(x)) continue;
    fill(canvas, x - 8, 8, x + 8, base, (px, y) =>
      y > base - 9 || y < 18
        ? rampColor(MASK, 2 + (px - x) / 10, px, y)
        : (px - x + 8) % 5 === 0
          ? SHADE[3]
          : rampColor(MASK, 2.4 + (px - x) / 9 + (fractalNoise(px / 3, y / 14) - 0.5), px, y),
    );
  }
  fill(canvas, x0, base - 5, x1, base, (x, y) =>
    y === base - 5 ? MASK[2] : rampColor(WINE, 3 + (x % 11 === 0 ? 1 : 0), x, y),
  );
}

/** Piso de xadrez encerado, com o reflexo das velas. */
function marble(x, y, cx, cy) {
  const [u, v] = [(x - cx) / 40, (y - cy) / 26];
  const [a, b] = [u + v, u - v];
  const isDark = (Math.floor(a) + Math.floor(b)) % 2 === 0;
  const edge = Math.min(
    a - Math.floor(a),
    b - Math.floor(b),
    1 - a + Math.floor(a),
    1 - b + Math.floor(b),
  );
  if (edge < 0.035) return SHADE[5];
  const vein = Math.abs(fractalNoise(x / 13 + 9, y / 8) - 0.5) < 0.018;
  const shine = Math.max(0, 1 - Math.hypot((x - cx) / 210, (y - cy) / 130));
  if (vein) return isDark ? SHADE[1] : MASK[3];
  return rampColor(
    isDark ? SHADE : [MASK[2], MASK[3], MASK[4], ...SHADE.slice(1)],
    (isDark ? 3.5 : 1.7) - shine * 1.2 + (fractalNoise(x / 8, y / 8) - 0.5),
    x,
    y,
  );
}

export function ballFloor({ width, height, floor }) {
  const canvas = new Canvas(width, height);
  const [cx, cy] = [width / 2, (floor.top + floor.bottom) / 2];
  const base = floor.top - 8;
  fill(canvas, 0, base, width, height, (x, y) => {
    const inside = Math.min(x - 26, width - 26 - x, height - 20 - y);
    if (inside < 0) return inside > -4 ? MASK[3] : rampColor(SHADE, 4.7, x, y);
    // A roda da valsa, com uma máscara no meio.
    const far = Math.hypot((x - cx) / 150, (y - cy) / 98);
    if (Math.abs(far - 1) < 0.018 || Math.abs(far - 0.9) < 0.01) return MASK[1];
    if (far > 0.9 && far < 1) {
      const turn = (Math.atan2((y - cy) / 98, (x - cx) / 150) * 18) / Math.PI;
      return Math.abs((((turn % 1) + 1) % 1) - 0.5) < 0.2 ? WINE[1] : WINE[3];
    }
    if (far < 0.32) {
      const [u, v] = [(x - cx) / 48, (y - cy) / 31];
      for (const s of [-1, 1])
        if (Math.hypot((u - s * 0.36) / 0.2, (v + 0.1) / 0.17) < 1) return SHADE[5];
      if (Math.abs(v - 0.4 - u * u * -0.5) < 0.06 && Math.abs(u) < 0.42) return WINE[2];
      return rampColor(MASK, 1 + Math.hypot(u, v) * 1.6 + (fractalNoise(x / 5, y / 5) - 0.5), x, y);
    }
    if (Math.abs(far - 0.34) < 0.018) return WINE[2];
    return marble(x, y, cx, cy);
  });
  hall(canvas, 0, width, base, 128);
  // A escada do trono, no fundo.
  for (let i = 0; i < 4; i++)
    fill(canvas, cx - 52 - i * 9, base - 16 + i * 5, cx + 52 + i * 9, base - 11 + i * 5, (x, y) =>
      y === base - 16 + i * 5 ? MASK[1] : Math.abs(x - cx) < 24 ? WINE[2] : SHADE[2],
    );
  return canvas;
}

export function fallFloor({ width, height, floor, gaps, bridge }) {
  const canvas = new Canvas(width, height);
  const [from, to] = bridge;
  fill(canvas, 0, 0, width, height, (x, y) =>
    fractalNoise(x / 60, y / 14) > 0.7 ? SHADE[4] : VOID,
  );
  hall(canvas, 0, from - 120, floor.top - 8, 120, (x) => hash2(Math.floor(x / 60), 5) > 0.8);
  // Céu aberto onde a parede já caiu.
  fill(canvas, from - 120, 0, width, floor.top - 8, (x, y) =>
    rampColor(SHADE, 4.8 - y / 90 + (fractalNoise(x / 50, y / 20) - 0.5) * 1.4, x, y),
  );
  fill(canvas, 0, floor.top - 8, width, floor.bottom + 34, (x, y) => {
    const wave = (fractalNoise(x / 9, y / 9) - 0.5) * 12;
    if (gaps.some(([a, b]) => x + wave > a && x + wave < b)) return null;
    if (x + wave > from && x < to) return null;
    if (y > floor.bottom + 14)
      return rampColor(SHADE, 3.5 + (y - floor.bottom) / 12 + (x % 18 < 1 ? 1 : 0), x, y);
    if (y > floor.bottom + 10) return MASK[3];
    const carpet = Math.abs(y - (floor.top + floor.bottom) / 2);
    if (x < from && carpet < 23)
      return carpet > 20
        ? MASK[2]
        : rampColor(
            WINE,
            2 +
              (fractalNoise(x / 6, y / 6) - 0.5) * 1.6 +
              (Math.abs(((x + y) % 34) - 17) + carpet < 9 ? -0.9 : 0),
            x,
            y,
          );
    if (x >= to) {
      const cell = mosaic(x, y * 1.3, 17, 3);
      return cell.edge < 1.5 ? SHADE[4] : rampColor(SHADE, 1.6 + cell.id, x, y);
    }
    const crack = Math.abs(fractalNoise(x / 21, y / 21) - 0.5) < 0.012;
    return crack ? LINE : marble(x, y, 200, 198);
  });
  // A ponte de tábuas.
  fill(canvas, from - 4, 178, to + 4, 222, (x, y) => {
    const sag = Math.sin(((x - from) / (to - from)) * Math.PI) * 5;
    const v = y - sag;
    if (v < 180 || v > 217) return null;
    if (v < 183 || v > 214) return (x >> 2) % 3 ? MASK[3] : MASK[4];
    return x % 9 < 1 ? LINE : rampColor(WOOD, 1 + hash2(Math.floor(x / 9), 2) * 1.6, x, y);
  });
  return canvas;
}
