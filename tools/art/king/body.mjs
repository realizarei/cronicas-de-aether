import { KING_FRAME, KING_POSES, SLIME_POSES } from '../../../src/content/king.ts';
import { Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { AETHER, GOLD } from '../world/palette.mjs';

const INK = '#1c2a45';
const GOO = ['#f0ffc4', '#b4ee7a', '#79d36a', '#46a45c', '#2c7455', '#1f5350'];
const { width: W, height: H, floor } = KING_FRAME;

/** Cristal da Estrela. */
export function shard(layer, x, y, half, tall) {
  layer.polygon(
    [
      [x, y - tall],
      [x + half, y - tall * 0.25],
      [x + half * 0.4, y + tall],
      [x - half * 0.5, y + tall * 0.8],
      [x - half, y - tall * 0.1],
    ],
    (px, py) => (px < x - half * 0.1 ? AETHER[0] : py < y ? AETHER[1] : AETHER[2]),
  );
}

/** Coisas engolidas, vistas através do corpo. */
function swallowed(layer, cx, cy, half, tall) {
  const tone = '#357f63';
  const [sx, sy] = [Math.round(cx - half * 0.55), Math.round(cy + tall * 0.24)];
  for (let i = -8; i < 8; i++)
    layer
      .set(sx + i, sy - Math.round(i * 0.6), tone)
      .set(sx + i + 1, sy - Math.round(i * 0.6), tone);
  for (let i = -3; i <= 3; i++) layer.set(sx - 4 + Math.round(i * 0.6), sy + 3 + i, tone);
  const [kx, ky] = [cx + half * 0.55, cy + tall * 0.3];
  layer.ellipse(kx, ky, 6, 5, tone);
  for (let i = -3; i <= 3; i += 2) layer.set(Math.round(kx + i), Math.round(ky + 5), tone);
  for (const side of [-1, 1]) layer.ellipse(kx + side * 2.4, ky, 1.6, 1.6, GOO[4]);
}

function eyes(layer, cx, y, gap, mood) {
  for (const side of [-1, 1]) {
    const x = cx + side * gap;
    layer.ellipse(x, y, 7, mood === 'shut' ? 2 : 7.5, (px, py) => {
      // A sobrancelha brava corta o olho na diagonal.
      if (mood === 'angry' && py < y - 3 + (px - x) * side * -0.45) return GOO[4];
      return INK;
    });
    if (mood === 'shut') continue;
    layer.ellipse(x - 2, y - 1, 2, 2, '#ffffff').set(Math.round(x + 3), Math.round(y + 3), GOO[1]);
  }
}

export function drawKing() {
  const canvas = new Canvas(W * KING_POSES.length, H);
  KING_POSES.forEach(([half, tall], frame) => {
    const layer = new Layer(W, H);
    const cx = W / 2;
    const bottom = H - floor;
    const cy = bottom - tall * 0.8;
    layer.ellipse(cx, cy, half, tall, (x, y, u, v) => {
      if (y >= bottom - Math.abs(u) ** 5 * 5) return null;
      const light = -(u * 0.5 + v * 0.85) + (fractalNoise(x / 13, y / 9) - 0.5) * 0.35;
      if (Math.hypot(u, v) > 0.94 && v > -0.3) return GOO[1];
      if (Math.hypot((x - cx - half * 0.5) / 11, (y - cy + tall * 0.3) / 9) < 0.2) return GOO[0];
      return GOO[light > 0.72 ? 1 : light > 0.18 ? 2 : light > -0.34 ? 3 : light > -0.8 ? 4 : 5];
    });
    // Pingos escorrendo na barra.
    for (let i = -3; i <= 3; i++)
      layer.ellipse(cx + i * half * 0.28, bottom - 3, half * 0.13, 3, i % 2 ? GOO[3] : GOO[4]);
    swallowed(layer, cx, cy, half, tall);
    const mouthOpen = frame >= 10;
    if (!mouthOpen) {
      layer.ellipse(cx, cy + tall * 0.42, 13, Math.min(13, tall * 0.34), (x, y) =>
        (x + y) % 2 ? GOO[1] : null,
      );
      shard(layer, cx, cy + tall * 0.42, 5, Math.min(11, tall * 0.28));
    }
    layer.ellipse(
      cx - half * 0.46,
      cy - tall * 0.56,
      half * 0.2,
      Math.max(2, tall * 0.13),
      '#fbffe8',
    );
    layer.ellipse(cx - half * 0.68, cy - tall * 0.24, 3, 4, '#fbffe8');
    const eyeY = Math.round(cy - tall * 0.16);
    eyes(layer, cx, eyeY, half * 0.34, frame < 4 || frame === 8 ? 'open' : 'angry');
    const mouthY = cy + tall * (frame >= 12 ? 0.2 : mouthOpen ? 0.36 : 0.12);
    if (mouthOpen) {
      const huge = frame >= 12;
      const [rx, ry] = huge ? [30 + (frame % 2) * 2, 23] : [15 + (frame % 2) * 2, 12];
      layer.ellipse(cx, mouthY, rx, ry, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r > 0.86) return GOO[5];
        if (huge && r < 0.32) return (x + y) % 2 ? AETHER[2] : AETHER[1];
        return r > 0.6 ? '#2d3a5e' : INK;
      });
      for (const side of [-1, 1])
        layer.polygon(
          [
            [cx + side * rx * 0.55, mouthY - ry * 0.86],
            [cx + side * rx * 0.25, mouthY - ry * 0.92],
            [cx + side * rx * 0.4, mouthY - ry * 0.35],
          ],
          '#fbffe8',
        );
    } else {
      for (let i = -9; i <= 9; i++)
        layer.set(cx + i, Math.round(mouthY + Math.cos(i / 5) * 2), INK);
      for (const side of [-1, 1])
        layer.ellipse(cx + side * half * 0.56, eyeY + 9, 5, 2.4, '#ff9fc4');
    }
    layer.outline(INK).drawTo(canvas, frame * W);
  });
  return canvas;
}

/** Coroa de ouro com uma ponta quebrada e pedras de Aether. */
export function drawCrown(width, height) {
  const layer = new Layer(width, height);
  const [l, r, t, b] = [2, width - 3, 3, height - 2];
  const at = (k) => l + (r - l) * k;
  const shade = (x, y) =>
    GOLD[y > b - height * 0.22 ? (x < at(0.4) ? 1 : 2) : x < at(0.3) ? 0 : x < at(0.65) ? 1 : 2];
  layer.polygon(
    [
      [l, b],
      [l, t + height * 0.2],
      [at(0.25), b - height * 0.42],
      [at(0.5), t],
      [at(0.75), b - height * 0.42],
      [at(0.88), t + height * 0.36],
      [at(0.94), t + height * 0.24],
      [r, b],
    ],
    shade,
  );
  for (let x = l; x <= r; x++) layer.set(x, b - Math.round(height * 0.26), GOLD[3]);
  const gem = Math.max(1, width / 17);
  for (const k of [0.22, 0.5, 0.78])
    layer.ellipse(at(k), b - height * 0.12, gem, gem, k === 0.5 ? '#ff6f8f' : AETHER[2]);
  layer.ellipse(at(0.5), t + 1, gem, gem, AETHER[1]);
  const canvas = new Canvas(width, height);
  layer.outline('#3b2140').drawTo(canvas);
  return canvas;
}

/** O que sobra do Rei: pequeno, tremendo e de olhos enormes. */
export function drawLittleKing() {
  const size = 28;
  const canvas = new Canvas(size * 4, size);
  for (let frame = 0; frame < 4; frame++) {
    const layer = new Layer(size, size);
    const cx = size / 2 + (frame % 2 ? 0.6 : -0.6);
    const tall = 7 * (SLIME_POSES[frame][1] / 9);
    const bottom = size - 3;
    layer.ellipse(cx, bottom - tall * 0.8, 8.4, tall, (_x, y, u, v) => {
      if (y >= bottom) return null;
      const light = -(u * 0.5 + v * 0.85);
      return GOO[light > 0.6 ? 1 : light > 0 ? 2 : light > -0.5 ? 3 : 4];
    });
    const eye = bottom - tall * 0.8;
    for (const side of [-1, 1]) {
      layer.ellipse(cx + side * 3.6, eye, 2.5, 3, INK);
      layer.set(Math.round(cx + side * 3.6 - 1), Math.round(eye - 1), '#ffffff');
      layer.set(Math.round(cx + side * 5), Math.round(eye + 2 + (frame % 3)), '#8fe3ff');
    }
    layer.set(Math.round(cx), Math.round(eye + 3), INK);
    layer.outline(INK).drawTo(canvas, frame * size);
  }
  return canvas;
}
