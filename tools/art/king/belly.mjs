import { BELLY } from '../../../src/content/maps/throne.ts';
import { Layer } from '../layer.mjs';
import { createRandom, dither, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { AETHER } from '../world/palette.mjs';
import { shard } from './body.mjs';

const WALL = ['#8fe27c', '#52b069', '#2f8160', '#1f5b54', '#173f47', '#112c39'];
const FLOOR = ['#c9f58c', '#9be276', '#6fc968', '#4caa60', '#378759'];

/** A barriga do Rei: chão mole, costelas de gosma e bolhas. */
export function drawBelly() {
  const { width, height, floor } = BELLY;
  const canvas = new Canvas(width, height);
  const random = createRandom(77);
  const bubbles = Array.from({ length: 90 }, () => ({
    x: random() * width,
    y: random() * height,
    r: 2 + random() * random() * 11,
  }));
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [dx, dy] = [x - floor.x, y - floor.y];
      const angle = Math.atan2(dy / floor.ry, dx / floor.rx);
      const wobble = Math.sin(angle * 9) * 0.025 + (fractalNoise(x / 22, y / 18) - 0.5) * 0.1;
      const r = Math.hypot(dx / (floor.rx + 14), dy / (floor.ry + 14)) + wobble;
      let color;
      if (r < 1) {
        const vein = Math.abs(fractalNoise(x / 26 + 7, y / 18) - 0.5);
        const tone = 0.8 + r * 2.4 + (fractalNoise(x / 34, y / 20) - 0.5) * 2;
        color = vein < 0.012 ? FLOOR[0] : rampColor(FLOOR, tone, x, y);
        if (r > 0.955) color = FLOOR[4];
      } else {
        const rib = Math.sin(angle * 11 + (fractalNoise(x / 40, y / 40) - 0.5) * 3);
        const depth = (r - 1) * 5.2 + (rib > 0.35 ? -0.7 : rib < -0.6 ? 0.7 : 0);
        color = rampColor(WALL, depth + (fractalNoise(x / 12, y / 12) - 0.5), x, y);
        if (r < 1.035) color = dither(x, y) > 0.4 ? WALL[0] : WALL[1];
      }
      for (const bubble of r > 1.06 ? bubbles : []) {
        const reach = Math.hypot(x - bubble.x, y - bubble.y);
        if (reach > bubble.r) continue;
        const shine = Math.hypot(x - bubble.x + bubble.r * 0.4, y - bubble.y + bubble.r * 0.4);
        if (shine < bubble.r * 0.25) color = '#eaffd0';
        else if (reach > bubble.r - 1.1) color = WALL[1];
        break;
      }
      canvas.set(x, y, color);
    }
  }
  return canvas;
}

/** Coração do Rei em volta do pedaço da Estrela, em quatro batidas. */
export function drawHeart() {
  const [w, h] = [72, 80];
  const canvas = new Canvas(w * 4, h);
  [0, 2.5, 4.5, 1.5].forEach((beat, frame) => {
    const layer = new Layer(w, h);
    const cx = w / 2;
    for (const [side, lean] of [
      [-1, -7],
      [1, 5],
    ])
      layer.stroke(
        (t) => [cx + side * (6 + t * 16) + lean * 0.2, 30 - t * 27 + Math.sin(t * 5) * 2],
        (t) => 5 - t * 1.6,
        (_t, side2) => (side2 < -0.2 ? '#ff9f8f' : side2 < 0.5 ? '#d8506a' : '#8d2f55'),
      );
    layer.ellipse(cx, 48, 23 + beat, 24 + beat, (x, y, u, v) => {
      const light = -(u * 0.55 + v * 0.75) + (fractalNoise(x / 6, y / 6) - 0.5) * 0.6;
      if (Math.abs(fractalNoise(x / 9 + 3, y / 7) - 0.5) < 0.03) return '#ffb8a0';
      return ['#ff9f8f', '#e8627a', '#b93f63', '#7d2c56'][
        light > 0.55 ? 0 : light > 0 ? 1 : light > -0.5 ? 2 : 3
      ];
    });
    layer.ellipse(cx, 49, 12, 17, (x, y, u, v) =>
      Math.hypot(u, v) > 0.86 ? '#5a2149' : (x + y) % 2 ? AETHER[3] : AETHER[4],
    );
    shard(layer, cx, 49, 7, 14);
    layer.outline('#2c1638').drawTo(canvas, frame * w);
  });
  return canvas;
}

/** O pedaço da Estrela, livre. */
export function drawStarPiece() {
  const layer = new Layer(26, 38);
  shard(layer, 13, 19, 9, 16);
  const canvas = new Canvas(26, 38);
  layer.outline('#23648c').drawTo(canvas);
  return canvas;
}
