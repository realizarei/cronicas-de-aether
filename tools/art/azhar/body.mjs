import { createRandom, dither, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { measure } from '../roots/ground.mjs';
import { INK } from '../world/palette.mjs';
import { CLOUD, SHADE, SKY, STONE } from './palette.mjs';

const CLIFF = 74;
/** Dedos em volta da palma. São só desenho: ninguém anda neles. */
const FINGERS = [
  {
    width: 50,
    points: [
      [212, 1980],
      [176, 2078],
    ],
  },
  {
    width: 54,
    points: [
      [292, 2004],
      [280, 2116],
    ],
  },
  {
    width: 54,
    points: [
      [376, 2004],
      [390, 2114],
    ],
  },
  {
    width: 50,
    points: [
      [452, 1980],
      [492, 2072],
    ],
  },
  {
    width: 58,
    points: [
      [500, 1900],
      [592, 1846],
    ],
  },
];

/** Rachadura fina que serpenteia pela pedra. */
const crack = (x, y, scale, seed) =>
  Math.abs(fractalNoise(x / scale + seed, y / scale + seed) - 0.5);

/** O corpo inteiro num fundo transparente: silhueta atrás e, por cima, onde dá para pisar. */
export function paintBody({
  splinters,
  width,
  height,
  rooms,
  paths,
  chest,
  scar,
  face,
  eyes,
  mouth,
}) {
  const canvas = new Canvas(width, height);
  const field = measure(width, height, rooms, [...paths, ...FINGERS]);
  const at = (x, y) => (y < 0 || y >= height ? 99 : field[y * width + x]);
  const rough = (x, y) => (fractalNoise(x / 40, y / 36) - 0.5) * 0.12;
  const ring = ({ x: cx, y: cy, rx, ry }, x, y) =>
    Math.hypot((x - cx) / rx, (y - cy) / ry) + rough(x, y);

  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const inside = at(x, y);
      if (inside < 0) {
        paintTop(canvas, x, y, inside);
        continue;
      }
      let drop = 1;
      while (drop <= CLIFF && at(x, y - drop) >= 0) drop++;
      if (drop <= CLIFF) {
        // Lateral do braço, em camadas de areia prensada, que some na sombra.
        const k = drop / CLIFF;
        const layer = Math.sin((drop + fractalNoise(x / 24, 3) * 22) / 4.4) * 0.6;
        const column = (fractalNoise(x / 6, y / 40) - 0.5) * 2.6;
        const fade = k > 0.72 && dither(x, y) < (k - 0.72) / 0.28;
        if (drop < 3) canvas.set(x, y, INK);
        else if (!fade) canvas.set(x, y, rampColor(SHADE, 0.4 + k * 3 + layer + column, x, y));
        else backdrop(x, y);
        continue;
      }
      if (inside < 2.4) canvas.set(x, y, INK);
      else backdrop(x, y);
    }

  function backdrop(x, y) {
    const f = ring(face, x, y);
    if (f < 1) {
      canvas.set(x, y, f > 0.988 ? INK : faceColor(x, y, f));
      return;
    }
    const c = ring(chest, x, y);
    if (c > 1) return;
    if (c > 0.99) {
      canvas.set(x, y, INK);
      return;
    }
    const [u, v] = [(x - chest.x) / chest.rx, (y - chest.y) / chest.ry];
    const hurt = Math.hypot(x - scar.x, (y - scar.y) * 0.8);
    if (hurt < 34 + crack(x, y, 14, 2) * 60) {
      canvas.set(x, y, hurt < 20 ? '#fff3b0' : hurt < 30 ? '#ffb45e' : '#c4543f');
      return;
    }
    const rib = Math.abs(Math.sin(v * 15 + Math.abs(u) * 2.2)) < 0.2 && Math.abs(u) > 0.18;
    const vein = crack(x, y, 60, 7) < 0.014;
    const tone =
      1.7 +
      u * 1.5 +
      v * 0.6 +
      (fractalNoise(x / 18, y / 15) - 0.5) * 1.8 -
      (rib ? 1 : 0) -
      Math.max(0, 1 - hurt / 120) * 1.6;
    canvas.set(x, y, vein ? SHADE[5] : rampColor(SHADE, tone + 0.8, x, y));
  }

  function faceColor(x, y, f) {
    const u = (x - face.x) / face.rx;
    if (crack(x, y, 46, 11) < 0.011) return SHADE[4];
    for (const eye of eyes) {
      const socket = Math.hypot((x - eye.x) / 92, (y - eye.y) / 58);
      if (socket < 1)
        return rampColor(SHADE, 1.4 + (1 - socket) * 2.4 + (y < eye.y ? 0.9 : -0.3), x, y);
      const brow = Math.abs(y - (eye.y - 72 - Math.cos(((x - eye.x) / 104) * 1.5) * 18));
      if (Math.abs(x - eye.x) < 104 && brow < 14)
        return rampColor(
          STONE,
          1 + brow / 9 + (Math.floor((x - eye.x + 400) / 30) % 2 ? 0.5 : 0),
          x,
          y,
        );
    }
    const lip = Math.abs(y - (mouth.y + ((x - mouth.x) / 110) ** 2 * -14));
    if (Math.abs(x - mouth.x) < 116 && lip < 5) return SHADE[5];
    if (Math.abs(x - mouth.x) < 104 && y > mouth.y && lip < 17)
      return rampColor(STONE, 2.4 + lip / 14, x, y);
    // Barba de pedra, em mechas.
    if (y > mouth.y + 26)
      return rampColor(STONE, 2.6 + Math.sin((x + Math.sin(y / 18) * 7) / 6.5) * 1.1 + u, x, y);
    const strata = Math.sin((y + fractalNoise(x / 50, y / 40) * 50) / 9) * 0.45;
    return rampColor(
      STONE,
      1.8 + u * 1.3 + strata + (f > 0.86 ? 1.2 : 0) + (fractalNoise(x / 13, y / 11) - 0.5) * 1.6,
      x,
      y,
    );
  }
  // A dor corre em rachaduras acesas a partir de cada farpa.
  for (const { x: cx, y: cy } of splinters)
    for (let y = cy - 150; y < cy + 130; y++)
      for (let x = Math.max(0, cx - 170); x < Math.min(width, cx + 170); x++) {
        const far = Math.hypot(x - cx, (y - cy) * 1.3) / 170;
        const vein = crack(x, y, 34, 21);
        const thin = 0.03 * (1 - far);
        if (far > 1 || vein > thin || canvas.data[(y * width + x) * 4 + 3] === 0) continue;
        canvas.set(x, y, vein < thin * 0.4 ? '#e6dcff' : far < 0.55 ? '#a58cff' : '#6a50c4');
      }
  return canvas;
}

/** Pedra clara por cima, com areia acumulada e capim nas frestas. */
function paintTop(canvas, x, y, inside) {
  const edge = Math.max(0, 1 + inside / 13) * 1.8;
  const sand = fractalNoise(x / 32, y / 20);
  const gap = crack(x, y, 30, 21);
  if (gap < 0.012) {
    canvas.set(x, y, STONE[5]);
    return;
  }
  if (gap < 0.026 && fractalNoise(x / 6, y / 6) > 0.6) {
    canvas.set(x, y, '#9fce5c');
    return;
  }
  const wave = sand > 0.56 ? Math.sin((x * 0.4 + y * 2) / 5) * 0.4 - 0.9 : 0;
  canvas.set(
    x,
    y,
    rampColor(STONE, 1.5 + edge + wave + (fractalNoise(x / 9, y / 7) - 0.5) * 1.8, x, y),
  );
}

/** Céu do alto, com nuvens abaixo dos pés e a cidade lá no fundo. */
export function paintSky(width, height) {
  const canvas = new Canvas(width, height);
  const random = createRandom(12);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const k = y / height;
      canvas.set(
        x,
        y,
        rampColor(SKY.toReversed(), k * 6.4 + (fractalNoise(x / 90, y / 18) - 0.5) * 1.4, x, y),
      );
    }
  for (let i = 0; i < 90; i++)
    canvas.set(
      Math.floor(random() * width),
      Math.floor(random() * height * 0.3),
      i % 3 ? '#e9d8ff' : '#ffffff',
    );
  // Dunas e uma Âmbarra do tamanho de um brinquedo.
  for (let x = 0; x < width; x++) {
    const top = height - 74 + Math.sin(x / 60) * 9 + Math.sin(x / 23) * 4;
    for (let y = Math.floor(top); y < height; y++)
      canvas.set(
        x,
        y,
        rampColor(
          ['#ffe2a0', '#f5b56f', '#d98a5c', '#a8645a'],
          ((y - top) / 74) * 3 + Math.sin((x + y * 3) / 11) * 0.4,
          x,
          y,
        ),
      );
  }
  for (const [x, w, h] of [
    [300, 9, 14],
    [312, 14, 22],
    [330, 10, 16],
    [344, 18, 30],
    [366, 11, 18],
    [380, 8, 12],
  ])
    for (let y = 0; y < h; y++)
      for (let i = 0; i < w; i++)
        canvas.set(x + i, height - 66 - y, i < 2 ? '#fff4d8' : i > w - 3 ? '#99665f' : '#e9b987');
  for (const [cx, cy, r] of [
    [319, 90, 6],
    [353, 98, 8],
  ])
    for (let y = -r; y <= 0; y++)
      for (let x = -r; x <= r; x++)
        if (Math.hypot(x, y) <= r)
          canvas.set(cx + x, height - cy + y + 2, x < 0 ? '#7ff0dc' : '#23909e');
  for (let i = 0; i < 17; i++) {
    const [cx, cy] = [random() * width, height * (0.22 + random() * 0.62)];
    const w = 40 + random() * 70;
    for (let y = -14; y <= 14; y++)
      for (let x = -w; x <= w; x++) {
        const puff = Math.hypot(x / w, y / (9 + fractalNoise((cx + x) / 12, i) * 9));
        if (puff + (fractalNoise((cx + x) / 9, (cy + y) / 6) - 0.5) * 0.7 < 0.8)
          canvas.set(
            Math.round(cx + x),
            Math.round(cy + y),
            rampColor(CLOUD, 1.2 + y / 7, Math.round(cx + x) & 1023, Math.round(cy + y) & 1023),
          );
      }
  }
  return canvas;
}
