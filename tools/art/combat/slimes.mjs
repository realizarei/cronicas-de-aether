import { SLIME_POSES } from '../../../src/content/king.ts';
import { Layer } from '../layer.mjs';
import { Canvas } from '../png.mjs';

const SIZE = 36;
const INK = '#0b1220';
const BONE = ['#d8dcb8', '#8a9a7c'];
const RAMPS = {
  'gosma-verde': ['#f0ff9c', '#a4d850', '#5fa040', '#35703e', '#1f4a3e'],
  'gosma-azul': ['#e0f4ff', '#84b8f4', '#4a78c4', '#30508e', '#213562'],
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
      // Um osso boiando no meio: ela já comeu alguém.
      const bone = Math.round(cy + tall * 0.5);
      for (let i = -3; i <= 3; i++)
        layer.set(SIZE / 2 + 3 + i, bone - Math.round(i * 0.4), BONE[1]);
      for (const [dx, dy] of [
        [-4, 1],
        [-3, 2],
        [4, -1],
        [3, -2],
      ])
        layer.set(SIZE / 2 + 3 + dx, bone + dy, BONE[0]);
      // Olhos acesos: apertados quando vai atacar.
      const eye = Math.round(cy - tall * 0.02);
      const angry = frame >= 4 && frame <= 9;
      for (const [x, r] of [
        [SIZE / 2 - 4, 2.7],
        [SIZE / 2 + 4, 2.1],
      ]) {
        layer.ellipse(x, eye + 0.5, r + 1, r + 0.8, INK);
        layer.ellipse(x, eye + 0.5, r, angry ? r * 0.55 : r, angry ? '#ff9a3c' : '#ffe45c');
        layer.set(Math.floor(x), eye, INK).set(Math.floor(x), eye + 1, INK);
      }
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
