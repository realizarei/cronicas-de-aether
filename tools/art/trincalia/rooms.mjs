import { hash2, mosaic } from '../cells.mjs';
import { createRandom, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { fill } from '../sheet.mjs';
import { LEAF, LINE, MUD, RUST, SLATE, STEEL, STRAW } from './palette.mjs';

/** Barro pisado: poças, rachaduras e capim morto. */
function mud(x, y, { light = 0, ramp = MUD } = {}) {
  const wide = fractalNoise(x / 34, y / 24);
  const fine = fractalNoise(x / 6, y / 5);
  if (wide > 0.72) {
    // Poça: o céu sujo refletido.
    const lip = wide - 0.72;
    if (lip < 0.008) return MUD[4];
    return Math.sin(x / 9 + y / 2) > 0.86
      ? SLATE[1]
      : rampColor(SLATE, 3 + fine * 0.8 + light, x, y);
  }
  const cell = mosaic(x, y * 1.3, 26, 7);
  if (cell.edge < 1.1 && wide < 0.5) return rampColor(ramp, 4 + light, x, y);
  if (hash2(x >> 1, y >> 2, 4) > 0.985) return STRAW[wide > 0.5 ? 2 : 3];
  return rampColor(ramp, 2.5 + (wide - 0.5) * 2 + (fine - 0.5) * 1.7 + light, x, y);
}

/** Pegada de bota. */
function boots(canvas, random, count, x0, y0, x1, y1) {
  for (let i = 0; i < count; i++) {
    const [x, y] = [Math.floor(x0 + random() * (x1 - x0)), Math.floor(y0 + random() * (y1 - y0))];
    fill(canvas, x, y, x + 3, y + 4, MUD[4]);
    fill(canvas, x, y + 5, x + 3, y + 7, MUD[4]);
    canvas.set(x + 3, y + 3, MUD[1]);
  }
}

function sky(canvas, width, base, random) {
  fill(canvas, 0, 0, width, base, (x, y) => {
    const cloud = fractalNoise(x / 64, y / 16);
    const glow = Math.max(0, (y - base * 0.4) / base);
    return cloud > 0.56
      ? rampColor(MUD, 4.4 - (cloud - 0.56) * 5 - glow * 1.6, x, y)
      : rampColor([RUST[2], RUST[3], RUST[4], MUD[5]], 3 - glow * 3.6 + (cloud - 0.5), x, y);
  });
  // Morros com estacas e fumaça.
  for (const [layer, tone] of [
    [0, 4],
    [1, 5],
  ])
    for (let x = 0; x < width; x++) {
      const top = Math.floor(base - 26 + layer * 13 - fractalNoise(x / 40 + layer * 7, 2) * 24);
      fill(canvas, x, top, x + 1, base, (px, y) =>
        rampColor(MUD, tone - (y === top ? 0.8 : 0), px, y),
      );
      if ((x + layer * 9) % 21 === 0) {
        const tall = 10 + random() * 15;
        fill(canvas, x, top - tall, x + 2, top + 2, MUD[5]);
        if (random() > 0.6)
          fill(canvas, x + 2, top - tall, x + 9, top - tall + 5, layer ? RUST[3] : SLATE[3]);
      }
    }
}

export function trenchFloor({ width, height, north, south, ditch, ramps }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(1411);
  const lip = (x) => Math.sin(x / 47) * 5 + (fractalNoise(x / 12, 3) - 0.5) * 7;
  const [top, bottom] = [north.bottom + 8, south.top - 14];
  fill(canvas, 0, 110, width, height, (x, y) => {
    const [up, down] = [top + lip(x), bottom + lip(x + 90)];
    if (y < up) return mud(x, y, { light: y > up - 5 ? -1 : 0 });
    if (y > down)
      return mud(x, y, {
        light: y < down + 4 ? -1.2 : 0,
        ramp: [STRAW[2], '#86684c', '#695040', '#4f3d35', '#3b2f2b', '#27201e'],
      });
    if (y < ditch.top + 1 + lip(x) * 0.3) {
      // A parede da trincheira: tábuas e terra.
      const board = Math.floor(x / 15);
      if (x % 15 < 1) return LINE;
      const gap = hash2(board, 2) > 0.76;
      return gap
        ? rampColor(MUD, 4 + (fractalNoise(x / 4, y / 4) - 0.5) * 2, x, y)
        : rampColor(
            MUD,
            2.6 + hash2(board, 5) * 1.6 + (y - up) / 26 + ((y + board * 5) % 13 < 1 ? 1 : 0),
            x,
            y,
          );
    }
    if (y > ditch.bottom + 3)
      return rampColor(MUD, 4.6 + (fractalNoise(x / 5, y / 4) - 0.5) * 1.5, x, y);
    // O estrado do fundo.
    const plank = Math.floor(x / 11);
    if (x % 11 < 1) return MUD[5];
    if (Math.abs(y - ditch.top - 9) < 1 || Math.abs(y - ditch.bottom + 7) < 1) return MUD[5];
    return hash2(plank, 9) > 0.86
      ? mud(x, y, { light: 1 })
      : rampColor(
          MUD,
          1.7 + hash2(plank, 1) * 1.4 + (fractalNoise(x / 2, y / 14) - 0.5) * 1.6,
          x,
          y,
        );
  });
  for (const ramp of ramps) {
    fill(canvas, ramp.left - 5, ramp.top - 2, ramp.right + 6, ramp.bottom + 3, LINE);
    fill(canvas, ramp.left - 3, ramp.top, ramp.right + 4, ramp.bottom, (x, y) => {
      if (x < ramp.left || x > ramp.right) return y % 14 < 3 ? STEEL[2] : MUD[3];
      return (y - ramp.top) % 9 < 1
        ? LINE
        : rampColor(
            MUD,
            0.9 +
              hash2(Math.floor((y - ramp.top) / 9), 3) +
              (fractalNoise(x / 14, y / 2) - 0.5) * 1.6,
            x,
            y,
          );
    });
  }
  boots(canvas, random, 190, 30, 132, width - 30, north.bottom);
  boots(canvas, random, 260, 30, south.top + 6, width - 30, height - 24);
  // Arame farpado nas duas bordas, menos nas rampas.
  for (const [y0, wave] of [
    [top - 9, 0],
    [bottom + 9, 90],
  ])
    for (let x = 14; x < width - 14; x++) {
      if (ramps.some(({ left, right }) => x > left - 12 && x < right + 12)) continue;
      const y = Math.round(y0 + lip(x + wave));
      canvas.set(x, y + Math.round(Math.sin(x / 3) * 3), STEEL[2]);
      canvas.set(x, y - Math.round(Math.sin(x / 3) * 3), STEEL[3]);
      if (x % 24 === 0) fill(canvas, x - 1, y - 9, x + 2, y + 5, (px) => MUD[px < x ? 1 : 4]);
    }
  sky(canvas, width, 122, random);
  fill(canvas, 0, 120, width, 126, (x, y) => rampColor(MUD, 5 - (y - 120) / 3, x, y));
  return canvas;
}

export function fieldFloor({ width, height, floor }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(1422);
  const craters = Array.from({ length: 11 }, () => ({
    x: floor.left + 30 + random() * (floor.right - floor.left - 60),
    y: floor.top + 40 + random() * (floor.bottom - floor.top - 70),
    r: 13 + random() * 22,
  }));
  const south = [STRAW[2], '#86684c', '#695040', '#4f3d35', '#3b2f2b', '#27201e'];
  fill(canvas, 0, 100, width, height, (x, y) => {
    // A linha que corta a tela, de ponta a ponta.
    const line =
      x -
      width / 2 +
      (y - height / 2) * 0.28 +
      Math.sin(y / 17) * 9 +
      (fractalNoise(x / 7, y / 7) - 0.5) * 8;
    if (Math.abs(line) < 3) return LINE;
    if (Math.abs(line) < 6) return line < 0 ? SLATE[2] : RUST[2];
    const inside =
      Math.min(x - 14, width - 14 - x, height - 12 - y) + (fractalNoise(x / 14, y / 14) - 0.5) * 12;
    for (const { x: cx, y: cy, r } of craters) {
      const far =
        Math.hypot(x - cx, (y - cy) * 1.5) / r + (fractalNoise(x / 6, y / 6) - 0.5) * 0.24;
      if (far < 0.82) return rampColor(MUD, 4.8 - far * 1.4 + (y < cy ? 0.7 : -0.6), x, y);
      if (far < 1.06) return rampColor(MUD, y < cy ? 1.2 : 2.6, x, y);
    }
    return mud(x, y, {
      light: inside < 0 ? 1.7 : 0,
      ramp: line < 0 ? [...SLATE.slice(1, 3), MUD[2], MUD[3], MUD[4], MUD[5]] : south,
    });
  });
  boots(canvas, random, 220, 36, floor.top + 6, width - 36, height - 24);
  // Coisas que ficaram: lanças, escudos e capim que insiste.
  for (let i = 0; i < 34; i++) {
    const [x, y] = [
      30 + random() * (width - 60),
      floor.top + 8 + random() * (height - floor.top - 40),
    ];
    if (i % 3 === 0) {
      for (let k = 0; k < 18; k++)
        canvas.set(Math.round(x + k), Math.round(y - k * 0.4), k > 14 ? STEEL[0] : STRAW[2]);
    } else if (i % 3 === 1)
      fill(canvas, x - 6, y - 4, x + 6, y + 4, (px, py) =>
        Math.hypot((px - x) / 6, (py - y) / 4) < 1
          ? (px + py) % 5 < 2
            ? RUST[3]
            : SLATE[3]
          : null,
      );
    else
      for (let k = -3; k <= 3; k++)
        fill(canvas, x + k * 2, y - 4 + Math.abs(k), x + k * 2 + 1, y + 2, LEAF[3]);
  }
  sky(canvas, width, 112, random);
  fill(canvas, 0, 110, width, 117, (x, y) => rampColor(MUD, 5 - (y - 110) / 3, x, y));
  return canvas;
}
