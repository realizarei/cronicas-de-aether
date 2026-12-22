import { Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { INK, WOOD } from '../world/palette.mjs';
import { GOLD, RED, TURQUOISE, VIOLET, WALL } from './palette.mjs';

export const pick = (ramp, light) =>
  ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];
export const finish = (layer) => {
  const canvas = new Canvas(layer.width, layer.height);
  layer.outline(INK).drawTo(canvas);
  return canvas;
};

/** Parede de adobe: sol na esquerda, sombra na direita. */
function wall(layer, left, top, width, bottom, seed = 0) {
  for (let y = top; y < bottom; y++)
    for (let x = left; x < left + width; x++) {
      const u = (x - left) / width;
      const dark = u > 0.72 ? 1.4 : 0;
      const stain = (fractalNoise(x / 9 + seed, y / 6) - 0.5) * 1.6;
      layer.set(
        x,
        y,
        pick(WALL, 0.7 + dark + stain + (y > bottom - 7 ? 1 : 0) + (y < top + 2 ? -1 : 0)),
      );
    }
}

function arch(layer, cx, bottom, half, tall, fill, frame = GOLD) {
  const shape = (grow) => (x, y) => {
    const dx = Math.abs(x + 0.5 - cx);
    const up = bottom - y;
    const spring = tall - half;
    if (dx > half + grow || up < 0) return false;
    return up <= spring
      ? true
      : dx <=
          (half + grow) * Math.sqrt(Math.max(0, 1 - ((up - spring) / (half + grow + 2)) ** 1.6));
  };
  const [outer, inner] = [shape(2), shape(0)];
  for (let y = bottom - tall - half; y < bottom; y++)
    for (let x = Math.floor(cx - half - 3); x <= cx + half + 3; x++)
      if (inner(x, y)) layer.set(x, y, typeof fill === 'function' ? fill(x, y) : fill);
      else if (outer(x, y)) layer.set(x, y, frame[x < cx ? 1 : 3]);
}

/** Cúpula em bulbo, com gomos e ponta dourada. */
function dome(layer, cx, base, half, tall, ramp) {
  for (let y = base - tall; y < base; y++) {
    const k = (base - y) / tall;
    const wide =
      half *
      (k < 0.42
        ? 1 + Math.sin((k / 0.42) * Math.PI) * 0.1
        : Math.cos(((k - 0.42) / 0.58) * (Math.PI / 2)) ** 0.72);
    for (let x = Math.ceil(cx - wide); x < cx + wide; x++) {
      const u = (x + 0.5 - cx) / Math.max(1, wide);
      const rib = Math.abs(Math.sin(Math.asin(Math.max(-1, Math.min(1, u))) * 4)) < 0.16 ? 0.8 : 0;
      const shine = Math.hypot(u + 0.42, (k - 0.62) * 1.7) < 0.24 ? -1.4 : 0;
      layer.set(x, y, pick(ramp, 1.6 + u * 1.7 + rib + shine - k * 0.4));
    }
  }
  for (let x = Math.round(cx - half - 2); x < cx + half + 2; x++)
    for (const dy of [0, 1, 2]) layer.set(x, base + dy, GOLD[dy + (x > cx + half * 0.4 ? 2 : 1)]);
  const top = base - tall;
  layer.ellipse(cx, top - 3, 2.6, 2.6, GOLD[1]);
  for (let i = 0; i < 8; i++) layer.set(Math.round(cx - 0.5), top - 5 - i, GOLD[2]);
  // Meia-lua na ponta.
  for (let a = 0; a < 20; a++) {
    const t = Math.PI * (0.1 + (a / 19) * 0.8) + Math.PI / 2 - Math.PI / 2;
    layer.set(
      Math.round(cx - 0.5 + Math.cos(t) * 3.4),
      Math.round(top - 14 + Math.sin(t) * 3.4),
      GOLD[1],
    );
  }
}

const windowDark = (x, y) => ((x + y) % 4 === 0 || (x - y + 400) % 4 === 0 ? WOOD[2] : '#3a2650');
const glow = (x, y) => ((x + y) % 4 === 0 || (x - y + 400) % 4 === 0 ? WOOD[2] : GOLD[1]);

function rampart(layer, left, top, width, step = 8) {
  for (let x = left; x < left + width; x++) {
    if (Math.floor((x - left) / (step / 2)) % 2) continue;
    for (let y = top - 4; y < top; y++)
      layer.set(x, y, pick(WALL, (x - left) / width > 0.72 ? 2.2 : 0.4));
  }
}

function awning(layer, left, top, width, ramp) {
  for (let y = 0; y < 9; y++)
    for (let x = left - 2 - (y >> 2); x < left + width + 2 + (y >> 2); x++) {
      const stripe = Math.floor((x - left + 40) / 5) % 2;
      if (y === 8 && (x - left + 40) % 5 === 0) continue;
      layer.set(x, top + y, stripe ? pick(ramp, 1.4 + y * 0.16) : pick(WALL, y * 0.2));
    }
}

const houseDome = () => {
  const layer = new Layer(96, 126);
  wall(layer, 8, 56, 80, 125, 3);
  rampart(layer, 8, 56, 80);
  dome(layer, 48, 52, 25, 32, TURQUOISE);
  arch(layer, 48, 125, 9, 27, (x) => pick(WOOD, 1.4 + (x % 4 === 0 ? 1.4 : 0)), TURQUOISE);
  arch(layer, 23, 98, 5, 14, windowDark);
  arch(layer, 73, 98, 5, 14, glow);
  for (let x = 12; x < 84; x++)
    if (x % 8 < 5) layer.set(x, 68, TURQUOISE[2]).set(x, 69, TURQUOISE[3]).set(x, 71, RED[2]);
  return finish(layer);
};
const houseTall = () => {
  const layer = new Layer(88, 156);
  wall(layer, 10, 34, 68, 155, 8);
  rampart(layer, 10, 34, 68);
  for (const [x, y, fill] of [
    [28, 72, glow],
    [60, 72, windowDark],
    [28, 108, windowDark],
    [60, 108, windowDark],
  ])
    arch(layer, x, y, 6, 17, fill);
  awning(layer, 30, 118, 28, RED);
  arch(layer, 44, 155, 9, 24, (x) => pick(WOOD, 1.2 + (x % 4 === 0 ? 1.4 : 0)));
  // Vigas aparentes e roupa no varal.
  for (const x of [18, 32, 46, 60, 72])
    layer.ellipse(x, 44, 2.4, 2.4, WOOD[3]).ellipse(x - 0.5, 43.5, 1.4, 1.4, WOOD[1]);
  [RED, TURQUOISE, GOLD, VIOLET].forEach((ramp, i) => {
    for (let y = 0; y < 13; y++)
      for (let x = 0; x < 9; x++)
        layer.set(20 + i * 13 + x, 80 + y + (i % 2), pick(ramp, 1 + x / 6));
  });
  for (let x = 14; x < 74; x++) layer.set(x, 79, WOOD[4]);
  return finish(layer);
};
const houseFlat = () => {
  const layer = new Layer(108, 104);
  wall(layer, 6, 36, 96, 103, 14);
  rampart(layer, 6, 36, 96);
  awning(layer, 16, 64, 36, VIOLET);
  arch(layer, 34, 103, 10, 26, (x) => pick(WOOD, 1.4 + (x % 4 === 0 ? 1.4 : 0)));
  arch(layer, 76, 84, 8, 20, glow, TURQUOISE);
  // Tapete secando no parapeito.
  for (let y = 0; y < 24; y++)
    for (let x = 0; x < 20; x++) {
      const edge = x < 2 || x > 17 || y > 21;
      layer.set(
        60 + x,
        34 + y,
        edge
          ? GOLD[1]
          : pick(
              RED,
              1.8 +
                ((x + y) % 6 < 2 ? 1 : 0) +
                (Math.abs(x - 9.5) + Math.abs((y % 12) - 6) < 4 ? -1.6 : 0),
            ),
      );
    }
  return finish(layer);
};

/** Palácio do Sultão: três cúpulas, torres e uma escadaria. */
function palace() {
  const layer = new Layer(340, 256);
  for (const side of [-1, 1]) {
    const cx = 170 + side * 148;
    wall(layer, cx - 15, 70, 30, 250, side * 5 + 9);
    dome(layer, cx, 68, 17, 26, GOLD);
    for (const y of [100, 140, 182]) arch(layer, cx, y, 5, 16, glow, TURQUOISE);
    for (let x = cx - 18; x < cx + 18; x++)
      for (const dy of [0, 1, 2])
        layer.set(x, 116 + dy, GOLD[1 + dy]).set(x, 158 + dy, GOLD[1 + dy]);
  }
  wall(layer, 38, 148, 264, 250, 21);
  rampart(layer, 38, 148, 264, 12);
  for (const side of [-1, 1]) {
    const cx = 170 + side * 88;
    wall(layer, cx - 32, 120, 64, 250, side + 31);
    dome(layer, cx, 118, 31, 44, TURQUOISE);
    for (const dx of [-16, 16]) arch(layer, cx + dx, 176, 7, 24, glow, TURQUOISE);
    arch(layer, cx, 236, 13, 38, windowDark);
  }
  wall(layer, 112, 100, 116, 250, 44);
  dome(layer, 170, 98, 55, 72, GOLD);
  for (let x = 112; x < 228; x++) {
    const tile = Math.floor(x / 6) % 2;
    for (let y = 106; y < 114; y++)
      layer.set(
        x,
        y,
        pick(tile ? TURQUOISE : RED, 1.6 + ((x + y) % 6 < 2 ? 1 : 0) + (x > 200 ? 1 : 0)),
      );
  }
  arch(layer, 170, 250, 30, 84, (x, y) => {
    const u = Math.abs(x - 170) / 30;
    return pick(
      VIOLET,
      3.4 + u - (250 - y) / 60 + (Math.abs(x - 170) < 1 ? 1 : 0) + (x % 9 === 0 ? 0.6 : 0),
    );
  });
  // Cortinas abertas na entrada.
  for (const side of [-1, 1])
    for (let y = 0; y < 72; y++) {
      const wide = 7 + (y / 72) ** 2 * 7 - (y > 46 ? (y - 46) * 0.3 : 0);
      for (let i = 0; i < wide; i++)
        layer.set(
          170 + side * (29 - i) - (side > 0 ? 1 : 0),
          178 + y,
          pick(RED, 1.2 + Math.sin(i * 1.3) + (side > 0 ? 0.6 : 0)),
        );
    }
  layer.ellipse(170, 134, 11, 11, (_x, _y, u, v) => pick(GOLD, 1 + Math.hypot(u, v) * 1.6 + u));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    layer.polygon(
      [
        [170 + Math.cos(a - 0.16) * 12, 134 + Math.sin(a - 0.16) * 12],
        [170 + Math.cos(a + 0.16) * 12, 134 + Math.sin(a + 0.16) * 12],
        [170 + Math.cos(a) * 19, 134 + Math.sin(a) * 19],
      ],
      GOLD[i % 2 ? 1 : 2],
    );
  }
  for (let step = 0; step < 6; step++)
    for (let x = 126 - step * 3; x < 214 + step * 3; x++)
      layer.set(x, 250 + step, step % 2 ? WALL[3] : WALL[0]);
  return finish(layer);
}

/** Templo de Ameth: um obelisco de ouro com um sol vazado e a porta que espera a luz. */
const temple = (lit) => () => {
  const layer = new Layer(168, 190);
  for (let step = 0; step < 4; step++)
    for (let y = 0; y < 8; y++)
      for (let x = 12 + step * 9; x < 156 - step * 9; x++)
        layer.set(x, 181 - step * 8 + y, pick(WALL, (y === 0 ? 0 : 1.6) + (x > 110 ? 1.2 : 0)));
  for (const side of [-1, 1]) {
    const cx = 84 + side * 46;
    wall(layer, cx - 8, 84, 16, 158, side + 60);
    for (let y = 92; y < 154; y += 12)
      for (let x = cx - 8; x < cx + 8; x++) layer.set(x, y, GOLD[2]);
    layer.polygon(
      [
        [cx - 11, 84],
        [cx + 11, 84],
        [cx, 66],
      ],
      (x) => GOLD[x < cx ? 1 : 3],
    );
  }
  layer.polygon(
    [
      [52, 158],
      [116, 158],
      [106, 40],
      [62, 40],
    ],
    (x, y) => pick(WALL, 0.6 + (x - 52) / 34 + (fractalNoise(x / 8, y / 6) - 0.5) * 1.4),
  );
  layer.polygon(
    [
      [58, 40],
      [110, 40],
      [84, 4],
    ],
    (x, y) =>
      pick(
        lit ? GOLD : [...GOLD.slice(1), GOLD[4]],
        0.8 + (x > 84 ? 1.5 : 0) + (y % 7 === 0 ? 0.7 : 0),
      ),
  );
  layer
    .ellipse(84, 72, 17, 17, lit ? GOLD[0] : GOLD[3])
    .ellipse(84, 72, 13, 13, (_x, _y, u, v) =>
      lit ? pick(GOLD, Math.hypot(u, v) * 1.4) : '#4a2f58',
    );
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    layer.polygon(
      [
        [84 + Math.cos(a - 0.12) * 17, 72 + Math.sin(a - 0.12) * 17],
        [84 + Math.cos(a + 0.12) * 17, 72 + Math.sin(a + 0.12) * 17],
        [84 + Math.cos(a) * (i % 2 ? 22 : 27), 72 + Math.sin(a) * (i % 2 ? 22 : 27)],
      ],
      GOLD[lit ? 1 : 2],
    );
  }
  arch(layer, 84, 158, 13, 44, (x, y) =>
    lit
      ? pick(GOLD, Math.abs(x - 84) / 7 + (y - 120) / 40)
      : pick(VIOLET, 3 + Math.abs(x - 84) / 14),
  );
  for (const y of [104, 108])
    for (let x = 60; x < 108; x++) if (y === 104 || x % 4 < 2) layer.set(x, y - 2, TURQUOISE[2]);
  return finish(layer);
};

export const BUILDINGS = {
  palace,
  temple: temple(false),
  'temple-lit': temple(true),
  'house-dome': houseDome,
  'house-tall': houseTall,
  'house-flat': houseFlat,
};
