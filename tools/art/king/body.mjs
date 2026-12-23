import { KING_FRAME, KING_POSES, SLIME_POSES } from '../../../src/content/king.ts';
import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';

const INK = '#0b1220';
/** Do brilho doente ao preto: o Rei apodreceu por dentro. */
const GOO = ['#eaff9c', '#a8dc4c', '#5fa63e', '#35743f', '#1f4d42', '#143638', '#0c232b'];
const BONE = ['#dce2b8', '#a4b48c', '#70876c', '#475f56'];
const EYE = ['#fffbd8', '#ffe45c', '#f0962c', '#a03c22'];
const STAR = ['#ffffff', '#fff3b0', '#ffd166', '#e08a34'];
const TOOTH = ['#f4f0c8', '#c0bc8c', '#7c8464'];
const pick = (ramp, light) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];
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
    (px, py) => (px < x - half * 0.1 ? STAR[0] : py < y ? STAR[1] : STAR[2]),
  );
}

/** Quem ele engoliu: caveiras, costelas e uma mão, apagados pela gosma. */
function swallowed(layer, cx, cy, half, tall, frame) {
  const skull = (x, y, k, tilt) => {
    layer.ellipse(x, y, 7 * k, 7.4 * k, (_x, _y, u, v) => pick(BONE, 1.4 + u + v));
    layer.ellipse(x + tilt, y + 6 * k, 4 * k, 3.4 * k, BONE[2]);
    for (const side of [-1, 1])
      layer.ellipse(x + tilt * 0.6 + side * 2.9 * k, y + 0.6, 1.9 * k, 2.5 * k, GOO[6]);
    for (const dx of [-2, 0, 2])
      layer.set(Math.round(x + tilt + dx * k), Math.round(y + 7 * k), GOO[6]);
  };
  const drift = Math.sin(frame * 1.6) * 1.4;
  skull(cx - half * 0.62, cy + tall * 0.46 + drift, 1, -1);
  skull(cx + half * 0.66, cy + tall * 0.34 - drift, 0.86, 1);
  // Mão espalmada contra a pele, do lado de dentro.
  const [hx, hy] = [cx + half * 0.34, cy - tall * 0.52];
  layer.ellipse(hx, hy, 3.6, 3.2, BONE[2]);
  for (const [dx, dy] of [
    [-5, -4],
    [-2, -7],
    [1, -7.5],
    [4, -6],
    [6, -1],
  ])
    layer.stroke(
      (t) => [hx + dx * t, hy + dy * t],
      (t) => 1.5 - t * 0.6,
      BONE[1],
    );
  for (let i = 0; i < 3; i++)
    layer.stroke(
      bezier(
        [cx - half * 0.42, cy - tall * 0.42 + i * 6],
        [cx - half * 0.62, cy - tall * 0.4 + i * 6],
        [cx - half * 0.7, cy - tall * 0.24 + i * 6],
        [cx - half * 0.56, cy - tall * 0.2 + i * 5],
      ),
      () => 1.2,
      BONE[3],
    );
}

/** Olhos tortos, de tamanhos diferentes. `lid` fecha de 0 a 1 e `aim` aperta a pupila. */
function eyeAt(layer, x, y, r, lid, isAngry, side) {
  layer.ellipse(x, y, r + 2.4, r + 1.8, GOO[6]);
  layer.ellipse(x, y, r, r * 0.94, (_px, _py, u, v) => {
    const brow = isAngry ? -0.34 + u * side * -0.62 : -1.2 + lid * 1.7;
    if (v < brow) return GOO[5];
    if (v > 1 - lid * 0.5) return GOO[5];
    return pick(EYE, Math.hypot(u, v) * 3.1);
  });
  if (lid > 0.8) return;
  layer.ellipse(x + side * -0.8, y + (isAngry ? 1.2 : 0.4), Math.max(0.9, r * 0.2), r * 0.7, INK);
  layer.set(Math.round(x - r * 0.4), Math.round(y - r * 0.2), '#ffffff');
}

/** Boca rasgada, com dentes de osso em duas fileiras. */
function maw(layer, cx, y, rx, ry, glow) {
  layer.ellipse(cx, y, rx + 3, ry + 3, GOO[6]);
  layer.ellipse(cx, y, rx, ry, (px, py, u, v) => {
    const r = Math.hypot(u, v);
    if (glow && r < 0.36) return pick(STAR, r * 8);
    if (glow && r < 0.52) return (px + py) % 2 ? '#7a4a34' : '#3c2030';
    return r > 0.8 ? '#4c1c34' : r > 0.56 ? '#2a1026' : '#12081a';
  });
  const count = Math.max(5, Math.round(rx / 3.6));
  for (let i = 0; i < count; i++) {
    const u = ((i + 0.5) / count) * 2 - 1;
    const edge = Math.sqrt(1 - u * u) * ry;
    const x = cx + u * rx;
    const long = (3.4 + ((i * 7) % 5)) * Math.min(1, ry / 9);
    const wide = rx / count + 0.5;
    const paint = (px) => pick(TOOTH, 0.4 + (px - x + wide) / wide);
    layer.polygon(
      [
        [x - wide, y - edge - 1],
        [x + wide, y - edge - 1],
        [x + ((i % 3) - 1), y - edge + long],
      ],
      paint,
    );
    if (ry > 7)
      layer.polygon(
        [
          [x - wide, y + edge + 1],
          [x + wide, y + edge + 1],
          [x - ((i % 3) - 1), y + edge - long * 0.8],
        ],
        paint,
      );
  }
}

export function drawKing() {
  const canvas = new Canvas(W * KING_POSES.length, H);
  KING_POSES.forEach(([half, tall], frame) => {
    const layer = new Layer(W, H);
    const cx = W / 2;
    const bottom = H - floor;
    const cy = bottom - tall * 0.8;
    const inAir = frame === 6 || frame === 7;
    // Fiapos que se arrastam no chão.
    for (let i = -5; i <= 5; i++) {
      const x = cx + i * half * 0.2;
      const reach = (i / 5) * (inAir ? 2 : 9);
      layer.stroke(
        bezier(
          [x, bottom - 14],
          [x + reach * 0.4, bottom - 8],
          [x + reach, bottom - 3],
          [x + reach * 1.5, bottom - (inAir ? -2 + (i % 2) * 5 : 1)],
        ),
        (t) => (inAir ? 3.4 : 5.4) - t * 2.6,
        (t, u) => pick(GOO, 3 + u + t * 1.4),
      );
    }
    layer.ellipse(cx, cy, half, tall, (x, y, u, v) => {
      if (y >= bottom - Math.abs(u) ** 5 * 5) return null;
      const ooze = fractalNoise(x / 5 + frame * 0.3, y / 21);
      const lump = fractalNoise(x / 17 + 4, y / 13);
      const rim = Math.hypot(u, v);
      if (rim > 0.955 && v < 0.2) return u < 0.1 ? GOO[1] : GOO[2];
      const vein = Math.abs(fractalNoise(x / 15 + 20, y / 11) - 0.5) < 0.018;
      if (vein && v > -0.5) return GOO[6];
      return pick(
        GOO,
        3.5 +
          u * 1 +
          v * 1.5 +
          (ooze - 0.5) * 2.4 +
          (lump - 0.5) * 2 -
          (rim > 0.86 && v < -0.2 ? 1 : 0),
      );
    });
    swallowed(layer, cx, cy, half, tall, frame);
    const open = frame >= 10;
    const huge = frame >= 12;
    // A Estrela presa no estômago, vazando luz pelas rachaduras.
    if (!huge) {
      const [sx, sy, k] = [cx + half * 0.04, cy + tall * 0.66, Math.min(1, tall / 40)];
      for (const [dx, dy] of [
        [-15, -3],
        [14, -5],
        [-10, 7],
        [12, 6],
      ])
        layer.stroke(
          bezier(
            [sx, sy],
            [sx + dx * 0.4, sy + dy],
            [sx + dx * 0.7, sy + dy * 0.3],
            [sx + dx, sy + dy],
          ),
          (t) => 1.6 - t,
          (t) => STAR[t < 0.4 ? 1 : 2],
        );
      layer.ellipse(sx, sy, 7 * k, 7 * k, (_x, _y, u, v) => pick(STAR, 1 + Math.hypot(u, v) * 2.4));
      layer.polygon(
        [
          [sx, sy - 7 * k],
          [sx + 4 * k, sy - 1],
          [sx, sy + 7 * k],
          [sx - 4 * k, sy],
        ],
        (x) => STAR[x < sx ? 0 : 1],
      );
    }
    const isAngry = !(frame < 4 || frame === 8);
    const lid = frame === 8 ? 1 : frame === 3 ? 0.35 : 0;
    const up = Math.min(1, tall / 40);
    eyeAt(layer, cx - half * 0.36, cy - tall * 0.2, 10 * up, lid, isAngry, -1);
    eyeAt(layer, cx + half * 0.33, cy - tall * 0.26, 7.4 * up, lid, isAngry, 1);
    eyeAt(
      layer,
      cx - half * 0.02,
      cy - tall * 0.56,
      4.2 * up,
      frame % 4 === 1 ? 1 : lid,
      isAngry,
      1,
    );
    eyeAt(
      layer,
      cx + half * 0.68,
      cy - tall * 0.06,
      3.4 * up,
      frame % 4 === 2 ? 1 : lid,
      isAngry,
      1,
    );
    eyeAt(layer, cx - half * 0.74, cy + tall * 0.06, 3 * up, lid, isAngry, -1);
    if (huge) maw(layer, cx, cy + tall * 0.3, 34 + (frame % 2) * 2, 25, true);
    else if (open) maw(layer, cx, cy + tall * 0.24, 25 + (frame % 2) * 2, 13, false);
    else
      maw(layer, cx, cy + tall * 0.2, half * 0.52, Math.max(3, tall * 0.13 + (frame % 2)), false);
    // Baba.
    for (const [dx, long] of [
      [-0.3, 11],
      [0.14, 15],
      [0.38, 8],
    ])
      if (!inAir)
        layer.stroke(
          (t) => [cx + dx * half, cy + tall * 0.3 + t * long * up],
          (t) => 1.5 - t * 0.6,
          (t) => GOO[t > 0.8 ? 0 : 1],
        );
    layer.ellipse(
      cx - half * 0.56,
      cy - tall * 0.66,
      half * 0.13,
      Math.max(1.4, tall * 0.07),
      GOO[0],
    );
    layer.outline(INK).drawTo(canvas, frame * W);
  });
  return canvas;
}

/** Coroa torta e enferrujada, com pontas quebradas e uma pedra só ainda acesa. */
export function drawCrown(width, height) {
  const RUST = ['#ffe49a', '#d89a3c', '#94582e', '#5c3630', '#34222c'];
  const layer = new Layer(width, height);
  const [l, r, t, b] = [2, width - 3, 2, height - 2];
  const at = (k) => l + (r - l) * k;
  layer.polygon(
    [
      [l + 1, b],
      [l, t + height * 0.3],
      [at(0.1), t + height * 0.22],
      [at(0.22), b - height * 0.4],
      [at(0.32), t + height * 0.12],
      [at(0.42), b - height * 0.42],
      [at(0.52), t],
      [at(0.62), b - height * 0.4],
      [at(0.7), t + height * 0.42],
      [at(0.75), t + height * 0.34],
      [at(0.82), b - height * 0.36],
      [r, t + height * 0.08],
      [r - 1, b],
    ],
    (x, y) => pick(RUST, 1.1 + ((x - l) / width) * 1.6 + (fractalNoise(x / 3, y / 3) - 0.5) * 2.2),
  );
  for (let x = l + 1; x < r; x++) layer.set(x, b - Math.round(height * 0.28), RUST[4]);
  const gem = Math.max(1, width / 18);
  for (const k of [0.2, 0.8]) layer.ellipse(at(k), b - height * 0.13, gem, gem, '#1a1420');
  layer.ellipse(at(0.5), b - height * 0.13, gem * 1.3, gem * 1.2, '#ff4a4a');
  layer.set(Math.round(at(0.5)) - 1, Math.round(b - height * 0.13) - 1, '#ffd0b0');
  const canvas = new Canvas(width, height);
  layer.outline('#170d1c').drawTo(canvas);
  return canvas;
}

/** O que sobra do Rei: um resto tremendo, com um olho só e a caveira aparecendo. */
export function drawLittleKing() {
  const size = 28;
  const canvas = new Canvas(size * 4, size);
  for (let frame = 0; frame < 4; frame++) {
    const layer = new Layer(size, size);
    const cx = size / 2 + (frame % 2 ? 0.6 : -0.6);
    const tall = 7 * (SLIME_POSES[frame][1] / 9);
    const bottom = size - 3;
    layer.ellipse(cx, bottom - tall * 0.8, 9, tall, (x, y, u, v) =>
      y >= bottom ? null : pick(GOO, 3 + u + v * 1.6 + (fractalNoise(x / 3, y / 5) - 0.5) * 2),
    );
    const eye = bottom - tall * 0.85;
    layer.ellipse(cx + 4, eye + 1, 2.8, 3, BONE[1]);
    layer.set(Math.round(cx + 4), Math.round(eye + 1), INK);
    layer.ellipse(cx - 2.4, eye, 4, 4, (_x, _y, u, v) => pick(EYE, Math.hypot(u, v) * 3));
    layer.ellipse(cx - 2.4 + (frame % 2), eye + 0.4, 1, 2.6, INK);
    for (const x of [-6, -1, 5]) layer.set(Math.round(cx + x), bottom, GOO[2]);
    layer.outline(INK).drawTo(canvas, frame * size);
  }
  return canvas;
}
