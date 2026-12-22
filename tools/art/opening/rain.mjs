import { bezier } from '../layer.mjs';
import { dither, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';

const [WIDTH, HEIGHT] = [480, 270];
const SKY = [
  '#fff6d0',
  '#ffe09a',
  '#f9b483',
  '#d98a94',
  '#9a78b4',
  '#6470b0',
  '#465a9c',
  '#36457f',
];
const WALL = ['#fff4d8', '#fbd9a4', '#e2a87e', '#b87c74', '#80567a', '#553f70'];
const DOME = ['#d6fff2', '#7ff0dc', '#35c4c0', '#23809a', '#1f5480'];
const FLOOR = ['#ffe9b8', '#e9b98c', '#c08a86', '#8e6a92', '#5f5590', '#3f447c'];
const pick = (ramp, light) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];

/** Praça de Âmbarra debaixo de chuva com sol: o céu abre um rasgo dourado atrás do palácio. */
export function rainCity() {
  const canvas = new Canvas(WIDTH, HEIGHT);
  for (let y = 0; y < HEIGHT; y++)
    for (let x = 0; x < WIDTH; x++) {
      const sun = Math.hypot((x - 268) / 250, (y - 118) / 120);
      const cloud = (fractalNoise(x / 76, y / 24) - 0.5) * 3.6;
      canvas.set(x, y, rampColor(SKY, sun * 5.6 + cloud, x, y));
    }
  const block = (left, top, wide, tone) => {
    for (let y = top; y < 200; y++)
      for (let x = left; x < left + wide; x++) {
        const parapet = y < top + 5 && Math.floor((x - left) / 5) % 2;
        if (parapet) continue;
        const window =
          (x - left) % 19 > 6 && (x - left) % 19 < 12 && (y - top) % 28 > 13 && (y - top) % 28 < 23;
        canvas.set(
          x,
          y,
          window
            ? '#fff3b0'
            : pick(WALL, tone + ((x - left) / wide) * 1.8 + (fractalNoise(x / 9, y / 7) - 0.5)),
        );
      }
  };
  const dome = (cx, base, r) => {
    for (let y = -r * 1.15; y <= 0; y++)
      for (let x = -r; x <= r; x++)
        if (Math.hypot(x / r, y / (r * 1.15)) <= 1)
          canvas.set(
            Math.round(cx + x),
            Math.round(base + y),
            pick(DOME, 1.4 + (x / r) * 1.6 + (y / r) * 0.6),
          );
    for (let y = 0; y < 10; y++) canvas.set(cx, Math.round(base - r * 1.15 - y), '#ffe07a');
  };
  block(150, 112, 236, 1);
  for (const [x, r] of [
    [190, 18],
    [268, 34],
    [346, 18],
  ])
    dome(x, 114, r);
  for (const [x, top] of [
    [128, 78],
    [394, 78],
  ]) {
    block(x, top, 18, 0.6);
    dome(x + 9, top + 2, 10);
  }
  for (const [x, top, wide, tone] of [
    [-10, 126, 66, 2],
    [52, 146, 62, 1.6],
    [420, 132, 72, 2.4],
    [96, 160, 46, 1],
    [386, 158, 48, 1.8],
  ])
    block(x, top, wide, tone);
  // Chão molhado, refletindo o céu.
  for (let y = 196; y < HEIGHT; y++)
    for (let x = 0; x < WIDTH; x++) {
      const puddle = fractalNoise(x / 46, y / 9);
      const near = Math.hypot((x - 268) / 260, (y - 196) / 90);
      const shine = puddle > 0.54;
      canvas.set(
        x,
        y,
        shine
          ? rampColor(SKY, near * 4.4 + (puddle - 0.5) * 3, x, y)
          : rampColor(
              FLOOR,
              near * 3.6 + (dither(x, y) - 0.5) + (Math.floor(y / 7) % 2) * 0.3,
              x,
              y,
            ),
      );
    }
  return canvas;
}

const LOOKS = [
  {
    cloth: ['#ffb59a', '#f2695f', '#bf3f58', '#842d52'],
    skin: ['#e0a878', '#a86c4c'],
    hair: '#30233c',
  },
  {
    cloth: ['#d2fff2', '#6fe3d3', '#2fb0b3', '#247b91'],
    skin: ['#b9dc8a', '#6f9c5a'],
    hair: '#e4e1f2',
  },
  {
    cloth: ['#fffbd0', '#ffe07a', '#f6b13f', '#c4742f'],
    skin: ['#ffd9b8', '#c98c70'],
    hair: '#a84a2a',
  },
  {
    cloth: ['#f1d2ff', '#c08cec', '#8a58c0', '#5e3a95'],
    skin: ['#c98f68', '#875444'],
    hair: '#48324c',
  },
];
/** Gente dançando de braços para o alto. Quatro pessoas, dois passos cada. */
export function dancer(layer, s, frame) {
  const { cloth, skin, hair } = LOOKS[Math.floor(frame / 2)];
  const step = frame % 2 ? 1 : -1;
  const at = (x, y) => [x * s, y * s];
  const cx = 30 + step * 1.5;
  for (const side of [-1, 1]) {
    const lift = side === step ? 9 : 0;
    layer.stroke(
      bezier(
        at(cx + side * 4, 62),
        at(cx + side * 7, 70),
        at(cx + side * (7 + lift * 0.6), 78 - lift),
        at(cx + side * 8, 87 - lift),
      ),
      () => 3.2 * s,
      skin[1],
    );
    layer.ellipse(...at(cx + side * 9, 88 - lift), 4.4 * s, 2.6 * s, cloth[3]);
    layer.stroke(
      bezier(
        at(cx + side * 9, 38),
        at(cx + side * 17, 32),
        at(cx + side * 18, 22 - side * step * 5),
        at(cx + side * 22, 10 - side * step * 6),
      ),
      (t) => (4 - t) * s,
      (t, u) => (t < 0.45 ? pick(cloth, 1 + u) : skin[u > 0.2 ? 1 : 0]),
    );
  }
  for (let y = 33 * s; y < 72 * s; y++) {
    const k = (y / s - 33) / 39;
    const half = 9 + k ** 1.6 * 12;
    const lean = step * k * 4;
    for (let x = Math.floor((cx + lean - half) * s); x < (cx + lean + half) * s; x++) {
      const u = (x / s - cx - lean) / half;
      layer.set(
        x,
        Math.floor(y),
        k > 0.88 ? cloth[0] : pick(cloth, 1.2 + u * 1.2 + Math.sin(u * 7 + step) * 0.4),
      );
    }
  }
  layer.ellipse(...at(cx - step, 21), 9.4 * s, 10 * s, (_x, _y, u) => skin[u > 0.35 ? 1 : 0]);
  layer.ellipse(...at(cx - step, 16), 10 * s, 7 * s, hair);
  for (const side of [-1, 1])
    layer.ellipse(...at(cx - step + side * 8.6, 22), 2.6 * s, 7 * s, hair);
  // Olhos fechados de rir.
  for (const side of [-1, 1])
    layer.stroke(
      bezier(
        at(cx - step + side * 4 - 2, 23),
        at(cx - step + side * 4 - 1, 21),
        at(cx - step + side * 4 + 1, 21),
        at(cx - step + side * 4 + 2, 23),
      ),
      () => 0.9,
      '#241b45',
    );
  layer.ellipse(...at(cx - step, 27), 3 * s, 2 * s, '#7a2f44');
}
