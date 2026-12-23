import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { INK } from '../world/palette.mjs';
import { PLANK, SAP, VELVET } from './palette.mjs';

const STEEL = ['#f2f4ff', '#bcc3d6', '#8088a4', '#555b7a', '#363a58'];
const RUST = ['#c9824f', '#95532f', '#643322'];
const pick = (ramp, light) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];
const finish = (layer) => {
  const canvas = new Canvas(layer.width, layer.height);
  layer.outline(INK).drawTo(canvas);
  return canvas;
};

/** Tesoura de palco, maior que uma pessoa, cravada no chão com as lâminas para cima. */
const scissors = (spread) => () => {
  const layer = new Layer(84, 96);
  const [cx, cy] = [42, 58];
  for (const side of [-1, 1]) {
    const tip = [cx + side * spread, 6 + spread * 0.35];
    const grip = [cx - side * (9 + spread * 0.3), 84];
    layer.stroke(
      (t) => [grip[0] + (cx - grip[0]) * t, grip[1] + (cy - grip[1]) * t],
      () => 4,
      (t, u, x, y) => pick(PLANK, 2 + u * 1.5 + fractalNoise(x / 2, y / 5)),
    );
    layer.ellipse(grip[0], grip[1] + 1, 8.5, 8, (_x, _y, u, v) =>
      Math.hypot(u, v) < 0.5 ? null : pick(VELVET, 2 + u + v),
    );
    layer.stroke(
      (t) => [cx + (tip[0] - cx) * t, cy + (tip[1] - cy) * t],
      (t) => 7.4 * (1 - t) ** 0.7 + 0.8,
      (_t, u, x, y) => {
        if (fractalNoise(x / 4, y / 5) > 0.68) return pick(RUST, 1 + u);
        return pick(STEEL, u * side > 0.35 ? 0 : 2.4 - u * side * 1.2);
      },
    );
  }
  layer.ellipse(cx, cy, 5, 5, (_x, _y, u, v) => pick(SAP, 1.8 + u + v));
  return finish(layer);
};

/** O que a plateia joga: pinha para ferir, fruta para ajudar. */
function pinecone() {
  const layer = new Layer(22, 26);
  layer.ellipse(11, 14, 8, 11, (x, y, u, v) =>
    pick(PLANK, 1.8 + u * 1.3 + v + ((x + y * 2) % 5 === 0 ? 2 : (x - y * 2) % 5 === 0 ? 1.4 : 0)),
  );
  for (const [x, y] of [
    [2, 9],
    [20, 9],
    [2, 17],
    [20, 17],
    [6, 24],
    [16, 24],
  ])
    layer.stroke(
      (t) => [11 + (x - 11) * (0.7 + t * 0.4), 14 + (y - 14) * (0.7 + t * 0.4)],
      (t) => 1.8 - t * 1.4,
      VELVET[1],
    );
  return finish(layer);
}

function fruit() {
  const layer = new Layer(22, 26);
  layer.stroke(bezier([11, 8], [11, 5], [13, 3], [15, 2]), () => 1.1, PLANK[3]);
  layer.ellipse(17, 5, 4, 2.2, (_x, _y, u) => (u < 0 ? '#bfe07a' : '#6fb25e'));
  layer.ellipse(11, 16, 8.6, 8.4, (_x, _y, u, v) =>
    pick(['#f0fff0', '#a8f0c0', '#58cfa0', '#2f9a86', '#246a6c'], 1.4 + u * 1.3 + v * 1.5),
  );
  layer.ellipse(8, 12.5, 2, 1.7, '#ffffff');
  return finish(layer);
}

/** Cruzeta de madeira na ponta de um fio: é por aqui que se puxa alguém. */
function handle() {
  const layer = new Layer(38, 30);
  for (const [from, to] of [
    [
      [3, 14],
      [35, 14],
    ],
    [
      [19, 3],
      [19, 28],
    ],
  ])
    layer.stroke(
      (t) => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t],
      () => 2.8,
      (_t, u, x, y) => pick(PLANK, 1.6 + u * 1.4 + fractalNoise(x / 4, y / 4)),
    );
  layer.ellipse(19, 14, 4, 4, (_x, _y, u, v) => pick(SAP, 1.4 + u + v));
  return finish(layer);
}

/** A poção do guia: metade de cada cor, porque desvira o que estava virado. */
function potion() {
  const layer = new Layer(24, 30);
  for (let y = 2; y < 6; y++) for (let x = 10; x < 14; x++) layer.set(x, y, PLANK[y % 2 ? 1 : 2]);
  for (let y = 6; y < 12; y++) for (let x = 9; x < 15; x++) layer.set(x, y, '#cfe8f0');
  layer.ellipse(12, 19, 9, 9, '#cfe8f0');
  layer.ellipse(12, 20, 7.4, 7, (x, y, u, v) => {
    if (v < -0.45) return '#eefcff';
    const left = x + Math.sin(y / 2) * 1.4 < 12;
    return pick(
      left ? ['#ffb8ea', '#ee6fc8', '#b44aa8'] : ['#a6fff0', '#4fe3dc', '#2aa3b8'],
      1 + u * (left ? -0.6 : 0.6) + v * 0.6,
    );
  });
  layer.ellipse(8.5, 15.5, 1.6, 2.4, '#ffffff');
  return finish(layer);
}

export const STAGE_ART = {
  potion,
  'scissors-open': scissors(27),
  'scissors-shut': scissors(3),
  pinecone,
  fruit,
  handle,
};
