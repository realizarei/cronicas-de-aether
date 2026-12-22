import { createRandom, dither, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { DUNE, SALT, SKY } from './palette.mjs';

const CELL = 34;
const SPARE = 3;

/** Um ponto por casa da grade, espalhado, para desenhar as placas de sal. */
function seeds(width, height) {
  const random = createRandom(77);
  const columns = Math.ceil(width / CELL) + SPARE;
  const points = Array.from({ length: (Math.ceil(height / CELL) + SPARE) * columns }, (_, i) => [
    ((i % columns) - 1 + 0.15 + random() * 0.7) * CELL,
    (Math.floor(i / columns) - 1 + 0.15 + random() * 0.7) * CELL,
  ]);
  return (x, y) => {
    const [cx, cy] = [Math.floor(x / CELL) + 1, Math.floor(y / CELL) + 1];
    let [first, second, id] = [999, 999, 0];
    for (let row = Math.max(0, cy - 1); row <= cy + 1; row++)
      for (let column = Math.max(0, cx - 1); column <= cx + 1; column++) {
        const index = row * columns + column;
        const point = points[index];
        if (!point) continue;
        const d = Math.hypot(x - point[0], (y - point[1]) * 1.35);
        if (d < first) [second, first, id] = [first, d, index];
        else if (d < second) second = d;
      }
    return { edge: second - first, id };
  };
}

/** De 0 no meio a 1 na borda, com a margem irregular. */
const reach = (area, x, y, rough) =>
  Math.hypot((x - area.x) / area.rx, (y - area.y) / area.ry) +
  (fractalNoise(x / 34, y / 24) - 0.5) * rough;

export const isWet = (mirror, x, y) => reach(mirror, x, y, 0.2) < 1;

/** Céu de fim de tarde visto de cabeça para baixo no sal molhado. */
function skyColor(x, y, { height }) {
  const cloud = fractalNoise(x / 120 + 3, y / 13);
  const haze = fractalNoise(x / 46, y / 9 + 40);
  const tone =
    0.2 +
    ((y - 190) / (height - 330)) * 6.6 -
    (cloud > 0.55 ? (cloud - 0.55) * 7 : 0) +
    (haze - 0.5);
  return rampColor(SKY, tone, x, y);
}

export function paintOasis({ width, height, shore, mirror }) {
  const canvas = new Canvas(width, height);
  const plate = seeds(width, height);
  const random = createRandom(5);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const wet = reach(mirror, x, y, 0.2);
      const dry = reach(shore, x, y, 0.14);
      const { edge, id } = plate(x, y);
      if (wet < 1) {
        // Espelho: o céu, com as emendas das placas quase sumindo.
        canvas.set(x, y, skyColor(x, y, { height }));
        if (edge < 1.1 && dither(x, y) > 0.55) canvas.set(x, y, SALT[1]);
        if (wet > 0.965) canvas.set(x, y, wet > 0.985 ? SALT[4] : SALT[0]);
        continue;
      }
      if (dry < 1.03) {
        const lift = ((id * 37) % 7) / 7;
        const tone =
          0.6 + lift * 1.3 + (fractalNoise(x / 9, y / 7) - 0.5) * 1.8 + Math.max(0, dry - 0.8) * 3;
        canvas.set(x, y, edge < 1.4 ? SALT[4] : edge < 3.2 ? SALT[0] : rampColor(SALT, tone, x, y));
        continue;
      }
      // Dunas em volta, com sal espalhado perto da margem.
      const ripple = Math.sin((x * 0.5 + y * 2.2) / 7 + fractalNoise(x / 40, y / 30) * 12) * 0.5;
      const slope = (fractalNoise(x / 90, y / 60) - 0.5) * 4;
      const salt = fractalNoise(x / 5, y / 4) > 0.42 + (dry - 1.03) * 2.6;
      canvas.set(
        x,
        y,
        salt ? rampColor(SALT, 1.6 + ripple, x, y) : rampColor(DUNE, 1.6 + slope + ripple, x, y),
      );
    }
  // Primeiras estrelas, já dentro do espelho.
  for (let i = 0; i < 90; i++) {
    const [x, y] = [
      Math.round(random() * width),
      Math.round(height * 0.5 + random() * height * 0.3),
    ];
    if (reach(mirror, x, y, 0.2) < 0.94) canvas.set(x, y, i % 3 ? '#e9d8ff' : '#ffffff');
  }
  return canvas;
}

/** Pinta o reflexo de cada coisa que está sobre o sal molhado, ondulando e apagando com a distância. */
export function paintReflections(canvas, mirror, things, images) {
  const { data, width } = canvas;
  for (const { kind, x, y } of things) {
    const image = images[kind];
    for (let row = 0; row < image.height; row++) {
      const top = y + Math.round(row * 0.86);
      const sway = Math.round(Math.sin(row / 4.5) * Math.min(2, row / 18));
      for (let column = 0; column < image.width; column++) {
        const from = ((image.height - 1 - row) * image.width + column) * 4;
        const left = x - Math.floor(image.width / 2) + column + sway;
        if (!image.data[from + 3] || left < 0 || left >= width || top >= canvas.height) continue;
        if (!isWet(mirror, left, top)) continue;
        const to = (top * width + left) * 4;
        const strength = 0.62 * (1 - row / (image.height * 1.35));
        for (let c = 0; c < 3; c++)
          data[to + c] = data[to + c] * (1 - strength) + image.data[from + c] * strength * 0.9;
      }
    }
  }
}

/** Um dedo de água sobre o espelho: só os brilhos e a cor, para aparecer por cima do sal. */
export function paintWater({ width, height, mirror }) {
  const canvas = new Canvas(width, height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const wet = reach(mirror, x, y, 0.2);
      if (wet > 1.03) continue;
      const wave = fractalNoise(x / 26 + Math.sin(y / 9) * 0.6, y / 6);
      const foam = wet > 0.99 || (wave > 0.62 && wave < 0.645);
      canvas.set(
        x,
        y,
        foam
          ? '#ffffff'
          : rampColor(['#a6fff0', '#5fd6e0', '#3f9fd0', '#3a6cb8'], wave * 4.4 - 0.6, x, y),
      );
    }
  return canvas;
}
