import { SLIME_POSES } from '../../../src/content/king.ts';
import { Layer } from '../layer.mjs';
import { Canvas } from '../png.mjs';

const SIZE = 36;
const INK = '#1c2a45';
const RAMPS = {
  'gosma-verde': ['#f0ffc4', '#b4ee7a', '#79d36a', '#46a45c', '#2c7455'],
  'gosma-azul': ['#e4fbff', '#a4e6ff', '#5fb8ee', '#3b82cc', '#30579c'],
};
/** 4 parada, 2 armando o pulo, 2 no ar, 2 caindo, 4 derretendo. */
const POSES = SLIME_POSES;
export const SLIMES = Object.keys(RAMPS);

export function drawSlime(kind) {
  const ramp = RAMPS[kind];
  const canvas = new Canvas(SIZE * POSES.length, SIZE);
  POSES.forEach(([half, tall], frame) => {
    const layer = new Layer(SIZE, SIZE);
    const bottom = SIZE - 3;
    const cy = bottom - tall * 0.8;
    const melting = frame >= 10;
    layer.ellipse(SIZE / 2, cy, half, tall, (_x, y, u, v) => {
      if (y >= bottom) return null;
      const light = -(u * 0.5 + v * 0.85);
      const rim = Math.hypot(u, v) > 0.86 && v > -0.2;
      if (rim) return ramp[1];
      return ramp[light > 0.62 ? 1 : light > 0.05 ? 2 : light > -0.5 ? 3 : 4];
    });
    if (!melting || frame === 10) {
      layer.ellipse(
        SIZE / 2 - half * 0.42,
        cy - tall * 0.52,
        2.8,
        Math.max(1, tall * 0.17),
        '#ffffff',
      );
      layer.set(Math.round(SIZE / 2 + half * 0.35), Math.round(cy - tall * 0.6), ramp[0]);
      const eye = Math.round(cy + tall * 0.08);
      const angry = frame >= 4 && frame <= 9;
      for (const side of [-1, 1]) {
        const x = SIZE / 2 - 1 + side * 4 - (side < 0 ? 0 : 0);
        for (let dy = angry ? 1 : 0; dy < 3; dy++)
          layer.set(x, eye + dy, INK).set(x + 1, eye + dy, INK);
        if (!angry) layer.set(x, eye, '#ffffff');
        else layer.set(x + (side < 0 ? 1 : 0), eye, INK);
        layer.set(x + side * 3, eye + 3, '#ff9fc4');
      }
      layer.set(SIZE / 2 - 1, eye + 3, INK).set(SIZE / 2, eye + 3, INK);
    }
    if (kind === 'gosma-azul' && frame < 10) {
      // Topete em forma de gota: é ela que cospe.
      const top = Math.round(cy - tall);
      for (const [dx, dy, tone] of [
        [-1, 0, 1],
        [0, 0, 2],
        [1, 0, 3],
        [0, -1, 1],
        [1, -1, 2],
        [1, -2, 1],
        [2, -3, 1],
      ])
        layer.set(SIZE / 2 + dx, top + dy, ramp[tone]);
    }
    layer.outline(INK).drawTo(canvas, frame * SIZE);
  });
  return canvas;
}
