import { bezier, Layer } from '../layer.mjs';
import { dither, fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { INK } from '../world/palette.mjs';
import { drawAncient, ELDER, EMBER } from './ancient.mjs';

export { EMBER };

const W = 460;
const H = 330;
/** Os olhos batem com `HEARTWOOD.face` do jogo. */
const FIGHT = { width: W, height: H, eyes: { dx: 62, y: 194 }, half: 134, top: 30 };

const pick = (ramp, light) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];
const skin = (u, x, y) =>
  pick(ELDER, 1.6 + u * u * 1.6 + u * 0.7 + (fractalNoise(x / 4.4 + 31, y / 24) - 0.5) * 3);

export const drawTree = (mood) => drawAncient(FIGHT, mood);

/** Galho que desce do alto e termina numa mão de cinco pontas. */
export function drawBranch() {
  const width = 84;
  const height = 330;
  const layer = new Layer(width, height);
  layer.stroke(
    bezier([46, 0], [34, 90], [52, 180], [42, 282]),
    (t) => 13 - Math.sin(t * Math.PI) * 3,
    (t, side, x, y) =>
      pick(
        ELDER,
        2 +
          side * 1.6 +
          (fractalNoise(x / 3, y / 24) - 0.5) * 3 +
          (Math.floor(t * 22) % 5 === 0 ? 0.7 : 0),
      ),
  );
  for (const [x, y, s] of [
    [40, 60, -1],
    [47, 128, 1],
    [44, 200, -1],
  ]) {
    layer.stroke(
      bezier([x, y], [x + 10 * s, y - 4], [x + 18 * s, y - 14], [x + 24 * s, y - 16]),
      (t) => 5 - t * 3,
      (_t, side) => pick(ELDER, 2.2 + side * 1.5),
    );
    layer.ellipse(x + 26 * s, y - 18, 9, 6, (px, py, u, v) =>
      pick(EMBER, 2.4 + u + v + (fractalNoise(px / 2, py / 2) - 0.5) * 2),
    );
  }
  for (const [lean, down] of [
    [-30, 40],
    [30, 40],
    [-16, 46],
    [16, 46],
    [0, 48],
  ])
    layer.stroke(
      bezier(
        [42 + lean * 0.3, 276],
        [42 + lean * 1.2, 284],
        [42 + lean * 1.3, 296],
        [42 + lean, 278 + down],
      ),
      (t) => 7.5 - t * 5.6,
      (t, side) => pick(ELDER, 2 + side * 1.6 + (Math.abs(t - 0.45) < 0.07 ? 1.4 : 0)),
    );
  layer.ellipse(42, 280, 15, 12, (x, y, u, v) => skin(u * 0.6 + v * 0.3, x, y));
  // Nó de seiva: é ali que dói.
  layer.ellipse(42, 280, 7, 6, (_x, _y, u, v) => pick(EMBER, Math.hypot(u, v) * 2.6));
  layer.outline(INK);
  const canvas = new Canvas(width, height);
  layer.drawTo(canvas);
  return canvas;
}

const DREAM = ['#f0fffb', '#a6fff0', '#4fe3dc', '#2aa3b8', '#256a8c', '#1f3a5c'];

/** Um dos corações dela: um nó vivo preso em raízes. Aceso, dói. Apagado, sonha. */
export const drawHeart = (isAwake) => () => {
  const layer = new Layer(60, 66);
  const glow = isAwake ? EMBER : DREAM;
  // Raízes que o seguram no chão, por trás.
  for (const [x, bend] of [
    [8, 20],
    [20, 26],
    [42, 34],
    [53, 40],
  ])
    layer.stroke(
      bezier([x, 64], [bend, 54], [bend + 2, 40], [30, 30]),
      (t) => 5.2 - t * 2.4,
      (_t, side) => pick(ELDER, 2.6 + side * 1.6),
    );
  for (const [cx, cy, rx, ry] of [
    [22, 22, 13, 13],
    [38, 21, 12, 12],
    [30, 32, 15, 14],
  ])
    layer.ellipse(cx, cy, rx, ry, (x, y, u, v) => {
      const vein = fractalNoise(x / 3.4, y / 3.4);
      if (vein > 0.6) return pick(ELDER, 3 + u + v);
      return pick(glow, 1.2 + Math.hypot((x - 30) / 17, (y - 26) / 17) * 2.8 + (vein - 0.4) * 3);
    });
  // Raízes finas cruzadas por cima, apertando.
  for (const points of [
    [
      [14, 30],
      [24, 20],
      [36, 34],
      [47, 22],
    ],
    [
      [20, 44],
      [24, 30],
      [38, 26],
      [44, 12],
    ],
    [
      [18, 12],
      [28, 22],
      [30, 34],
      [42, 44],
    ],
  ])
    layer.stroke(
      bezier(...points),
      () => 2.1,
      (_t, side) => pick(ELDER, 1.8 + side * 1.6),
    );
  layer.outline(INK);
  const canvas = new Canvas(60, 66);
  layer.drawTo(canvas);
  return canvas;
};

/** Fileira de copas de árvore. `at` diz a altura do centro de cada uma pela distância até o meio, de 0 a 1. */
export function paintCrowns(canvas, ramp, { count, at, size }) {
  const { width } = canvas;
  for (let i = 0; i < count; i++) {
    const cx = (i * 113) % width;
    const cy = at(Math.abs(cx - width / 2) / (width / 2), (i * 71) % 60);
    const r = size + ((i * 37) % 24);
    for (let y = Math.max(0, Math.floor(cy - r)); y < cy + r; y++)
      for (let x = Math.floor(cx - r); x < cx + r; x++) {
        const [u, v] = [(x - cx) / r, (y - cy) / (r * 0.82)];
        if (u * u + v * v > 0.85 + fractalNoise(x / 3, y / 3) * 0.25) continue;
        const light = 2 + v * 1.6 + u * 0.5 + (fractalNoise(x / 3, y / 2.6) - 0.5) * 2;
        const tone = Math.floor(light + dither(x, y));
        canvas.set(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, tone))]);
      }
  }
}
