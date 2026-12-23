import { bezier, Layer } from '../layer.mjs';
import { dither, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { finish, pick, round } from '../roots/props.mjs';
import { INK } from '../world/palette.mjs';
import { sheet } from './creatures.mjs';
import { BED, GOLD, PALM, PINK, RED, ROCK, SAIL, TEAL, VIOLET } from './palette.mjs';

const LIT = ['#fffbe0', '#ffe9a0', '#ffc861', '#e08c4a', '#8f4f4a'];
const HARD = ['#d9cbe0', '#a795b8', '#79688f', '#544868', '#392f50', '#271f3d'];

/** Pele de coral: redonda, com labirinto miúdo em relevo. */
const skin = (ramp, seed) => (x, y, u, v) => {
  const maze = Math.abs(fractalNoise(x / 5 + seed, y / 5) - 0.5);
  return pick(ramp, 1.2 + u * 1 + v * 1.1 + (maze < 0.045 ? 1 : maze > 0.2 ? -0.5 : 0));
};

/** Galho de coral com a ponta clara. */
function twig(layer, from, to, width, ramp) {
  layer.stroke(
    bezier(from, [from[0], (from[1] + to[1]) / 2], [to[0], (from[1] + to[1]) / 2], to),
    (t) => width - t * width * 0.4,
    (t, u) => pick(ramp, 2.2 + u - t * 1.4),
  );
  layer.ellipse(to[0], to[1], width * 0.8, width * 0.8, ramp[0]);
}

/** Entrada sempre aberta, com a luz de dentro. */
function arch(layer, x, bottom, rx, ry, ramp) {
  const inside = (_px, py) => py < bottom;
  layer.ellipse(x, bottom, rx + 4, ry + 4, (px, py, u) =>
    inside(px, py) ? pick(ramp, 0.3 + u * 0.8) : null,
  );
  layer.ellipse(x, bottom, rx, ry, (px, py, u, v) =>
    inside(px, py) ? pick(LIT, Math.hypot(u, v * 0.9) * 3.7 - 0.3) : null,
  );
}

function porthole(layer, x, y, r, ramp) {
  layer.ellipse(x, y, r + 2.6, r + 2.6, ramp[0]);
  layer.ellipse(x, y, r, r, (_x, _y, u, v) => pick(LIT, 0.8 + u + v));
}

/** Contorna o desenho e junta areia no pé, sem linha: some no chão. */
function settle(layer, x, y, rx) {
  const canvas = finish(layer);
  for (let py = Math.floor(y - 6); py <= y + 6; py++)
    for (let px = Math.floor(x - rx); px <= x + rx; px++) {
      const far = Math.hypot((px + 0.5 - x) / rx, (py + 0.5 - y) / 6);
      const edge = far + (fractalNoise(px / 5, py / 3) - 0.5) * 0.7;
      if (edge < 0.62 + dither(px, py) * 0.3 && px >= 0 && px < layer.width && py < layer.height)
        canvas.set(px, py, pick(BED, 0.4 + fractalNoise(px / 6, py / 3) * 2));
    }
  return canvas;
}

/** Casa de coral. `side` diz para que lado ela resolveu crescer. */
const house = (ramp, side, seed) => () => {
  const layer = new Layer(148, 142, { top: 10 });
  const x = 74;
  for (const [dx, top, w] of [
    [-20, 14, 5],
    [-6, 4, 5.5],
    [12, 18, 4.5],
    [24, 34, 4],
  ])
    twig(layer, [x - side * 12 + dx * 0.4, 58], [x - side * 12 + dx, top], w, ramp);
  layer.ellipse(x - side * 12, 56, 31, 27, skin(ramp, seed + 3));
  layer.ellipse(x + side * 40, 104, 27, 27, skin(ramp, seed + 6));
  layer.ellipse(x, 96, 48, 42, (px, py, u, v) =>
    v > 0.88 ? null : skin(ramp, seed)(px, py, u, v),
  );
  arch(layer, x - side * 4, 134, 17, 36, ramp);
  porthole(layer, x - side * 16, 56, 8, ramp);
  porthole(layer, x + side * 44, 102, 6.5, ramp);
  // Varanda que nasceu sozinha.
  layer.ellipse(x - side * 14, 76, 25, 6, (_x, _y, u, v) => pick(ramp, 0.4 + u + v));
  for (const dx of [-20, -10, 0, 10, 20])
    layer.stroke(
      (t) => [x - side * 14 + dx, 75 - t * 9],
      () => 1.5,
      ramp[1],
    );
  layer.stroke(
    (t) => [x - side * 14 - 23 + t * 46, 66 + Math.sin(t * Math.PI) * 2],
    () => 1.8,
    ramp[0],
  );
  return settle(layer, x, 135, 62);
};

/** A casa que se fechou: placas duras por cima de placas duras, e um fio de luz. */
function shut() {
  const layer = new Layer(188, 164, { top: 10 });
  const x = 94;
  layer.ellipse(x, 96, 74, 62, (_x, _y, u, v) => pick(HARD, 2.4 + u + v * 1.2));
  for (let row = 0; row < 6; row++) {
    const y = 34 + row * 20;
    const half = Math.sqrt(Math.max(0, 1 - ((y - 92) / 74) ** 2)) * 74;
    const count = 3 + Math.min(row, 6 - row);
    for (let i = 0; i <= count; i++) {
      const px = x - half * 0.86 + ((half * 1.72) / count) * i;
      const lean = (px - x) / 74;
      layer.ellipse(px, y + Math.abs(lean) * 7, 19, 18, (sx, sy, u, v) => {
        const rib = Math.abs(Math.sin(u * 7)) < 0.25 ? 0.7 : 0;
        const tone = 0.9 + lean * 0.8 + row * 0.2 + v * 0.9 + rib;
        return Math.hypot(u, v) > 0.9
          ? HARD[4]
          : pick(HARD, tone + (fractalNoise(sx / 5, sy / 5) - 0.5) * 1.4);
      });
    }
  }
  // Espinhos no alto, onde antes havia varanda.
  for (const [dx, top] of [
    [-34, 18],
    [-16, 6],
    [4, 2],
    [22, 8],
    [40, 22],
  ])
    layer.polygon(
      [
        [x + dx - 6, 44],
        [x + dx + 1, top],
        [x + dx + 7, 44],
      ],
      (px) => pick(HARD, 1 + (px - x - dx + 6) / 5),
    );
  // A fresta: ainda tem alguém acordado lá dentro.
  layer.stroke(
    bezier([x - 1, 100], [x + 5, 112], [x - 6, 124], [x, 140]),
    (t) => 0.6 + Math.sin(t * Math.PI) * 2.4,
    (_t, u) => LIT[Math.abs(u) < 0.5 ? 1 : 3],
  );
  return settle(layer, x, 156, 78);
}

/** A mesma casa depois da verdade: aberta, com varanda, luz e galhos novos. */
function bloom() {
  const layer = new Layer(188, 164, { top: 10 });
  const x = 94;
  for (const [dx, top, ramp] of [
    [-54, 40, GOLD],
    [-36, 18, PINK],
    [-14, 6, TEAL],
    [10, 5, GOLD],
    [34, 16, PINK],
    [54, 42, TEAL],
  ])
    twig(layer, [x + dx * 0.5, 78], [x + dx, top], 6, ramp);
  layer.ellipse(x - 50, 112, 34, 36, skin(PINK, 5));
  layer.ellipse(x + 50, 112, 34, 36, skin(PINK, 15));
  layer.ellipse(x, 64, 40, 34, skin(PINK, 9));
  layer.ellipse(x, 110, 56, 48, (px, py, u, v) => (v > 0.88 ? null : skin(PINK, 2)(px, py, u, v)));
  arch(layer, x, 154, 25, 46, GOLD);
  porthole(layer, x - 18, 58, 7, GOLD);
  porthole(layer, x + 18, 58, 7, GOLD);
  porthole(layer, x - 56, 110, 9, GOLD);
  porthole(layer, x + 56, 110, 9, GOLD);
  // A varanda voltou, com vasinhos.
  layer.ellipse(x, 92, 50, 8, (_x, _y, u, v) => pick(TEAL, 1.4 + u + v));
  for (let dx = -42; dx <= 42; dx += 14) {
    layer.stroke(
      (t) => [x + dx, 90 - t * 12],
      () => 1.5,
      TEAL[3],
    );
  }
  layer.stroke(
    (t) => [x - 46 + t * 92, 77 + Math.sin(t * Math.PI) * 3],
    () => 1.8,
    (_t, u) => TEAL[u < 0 ? 1 : 2],
  );
  for (const dx of [-34, 0, 34]) {
    twig(layer, [x + dx, 78], [x + dx - 3, 69], 2, GOLD);
    twig(layer, [x + dx, 78], [x + dx + 4, 70], 2, VIOLET);
  }
  return settle(layer, x, 156, 80);
}

/** Nó de coral duro. Racha a cada ouriço e no fim vira cascalho. */
const knot = (cracks) => () => {
  const layer = new Layer(76, 66, { top: 10, side: 8 });
  const loops = [
    [
      [8, 58],
      [2, 14],
      [46, 4],
      [58, 40],
    ],
    [
      [68, 58],
      [74, 12],
      [28, 2],
      [18, 42],
    ],
    [
      [14, 60],
      [30, 22],
      [50, 22],
      [62, 60],
    ],
    [
      [6, 44],
      [26, 60],
      [54, 54],
      [70, 36],
    ],
    [
      [20, 16],
      [34, 40],
      [44, 40],
      [56, 14],
    ],
  ];
  for (const [i, points] of loops.entries())
    layer.stroke(
      bezier(...points),
      () => 7 - i * 0.4,
      (t, u) => pick(HARD, 1.4 + u * 1.5 + (Math.floor(t * 22) % 4 === 0 ? 0.8 : 0)),
    );
  layer.ellipse(38, 36, 9, 8, (_x, _y, u, v) => pick(RED, 0.6 + u + v));
  for (let i = 0; i < cracks; i++)
    layer.stroke(
      bezier([38, 36], [22 + i * 30, 26], [14 + i * 40, 30 - i * 8], [10 + i * 52, 14 + i * 30]),
      () => 1.7,
      '#ffe07a',
    );
  return settle(layer, 38, 60, 32);
};

function rubble() {
  const layer = new Layer(76, 34);
  for (const [x, y, r] of [
    [14, 24, 8],
    [30, 20, 10],
    [47, 23, 8],
    [62, 25, 7],
    [38, 28, 6],
  ])
    layer.ellipse(x, y, r, r * 0.68, round(HARD, x));
  for (const x of [24, 42, 56]) twig(layer, [x, 22], [x + 2, 8 + (x % 5)], 2.4, PINK);
  return finish(layer);
}

function kelp() {
  const layer = new Layer(58, 124);
  for (const [x, top, sway] of [
    [18, 26, 8],
    [30, 4, -9],
    [42, 34, 7],
  ]) {
    const line = bezier([x, 122], [x + sway, 88], [x - sway, 56], [x + sway * 0.4, top]);
    for (let i = 1; i < 10; i++) {
      const [px, py] = line(i / 10);
      const side = i % 2 ? 1 : -1;
      layer.ellipse(px + side * 6, py, 7, 3.4, (_x, _y, u, v) =>
        pick(PALM, 1.4 + u * 0.8 + v + i * 0.08),
      );
    }
    layer.stroke(
      line,
      (t) => 3.2 - t * 1.6,
      (t, u) => pick(PALM, 2 + u - t),
    );
  }
  return finish(layer);
}

function brain() {
  const layer = new Layer(70, 50);
  layer.ellipse(35, 28, 32, 24, (x, y, u, v) => {
    const fold = Math.abs(Math.sin(fractalNoise(x / 13, y / 11) * 26));
    return v > 0.72 ? null : pick(TEAL, 0.9 + u + v + (fold < 0.35 ? 1.5 : 0));
  });
  return settle(layer, 35, 44, 32);
}

/** Tufo de capim do mar. */
function seagrass() {
  const layer = new Layer(36, 28);
  for (let i = 0; i < 9; i++) {
    const x = 6 + i * 3;
    const lean = (i - 4) * 1.6 + (i % 2 ? 3 : -2);
    layer.stroke(
      bezier([x, 27], [x, 18], [x + lean * 0.4, 12], [x + lean, 4 + (i % 3) * 4]),
      (t) => 2 - t * 1.1,
      (t, u) => pick(PALM, 2.8 + u * 0.6 - t * 2),
    );
  }
  return finish(layer);
}

/** Coral-mesa: um tampo largo num pé só. */
function table() {
  const layer = new Layer(100, 62);
  layer.stroke(
    bezier([50, 58], [46, 46], [56, 38], [50, 22]),
    (t) => 9 - Math.sin(t * Math.PI) * 3,
    (_t, u) => pick(GOLD, 2.4 + u),
  );
  layer.ellipse(50, 20, 46, 13, (x, y, u, v) =>
    pick(GOLD, 0.8 + u * 0.8 + v * 1.2 + (fractalNoise(x / 4, y / 3) > 0.6 ? 0.9 : 0)),
  );
  return settle(layer, 50, 56, 22);
}

/** Broto-lanterna: a vila acende os próprios postes. */
function bulb() {
  const layer = new Layer(38, 74);
  layer.stroke(
    bezier([16, 72], [10, 52], [26, 40], [19, 22]),
    (t) => 3.6 - t * 1.2,
    (_t, u) => pick(VIOLET, 2 + u),
  );
  for (const [x, y, s] of [
    [11, 56, -1],
    [24, 46, 1],
  ])
    layer.ellipse(x + s * 4, y, 6, 3, round(PALM, x));
  layer.ellipse(19, 16, 13, 13, (_x, _y, u, v) =>
    pick(LIT, 0.2 + Math.hypot(u + 0.3, v + 0.3) * 2),
  );
  layer.ellipse(19, 27, 9, 4, (_x, _y, u) => pick(VIOLET, 1.4 + u));
  return finish(layer);
}

/** A casinha que começa a crescer para o jogador: uma janela só, e nenhuma porta. */
function sprout() {
  const layer = new Layer(58, 62);
  twig(layer, [24, 28], [14, 10], 3.4, TEAL);
  twig(layer, [32, 26], [34, 4], 3.8, GOLD);
  twig(layer, [38, 30], [48, 16], 3, PINK);
  layer.ellipse(29, 38, 21, 19, skin(TEAL, 4));
  porthole(layer, 29, 36, 7, GOLD);
  return settle(layer, 29, 55, 26);
}

/** Boia que marca o caminho da vila, na capital. */
function buoy() {
  const layer = new Layer(54, 84);
  layer.stroke(
    (t) => [27, 78 - t * 60],
    () => 2.8,
    (_t, u) => pick(ROCK, 1.4 + u),
  );
  layer.ellipse(27, 64, 23, 15, (_x, _y, u, v) =>
    pick(v < -0.05 && v > -0.55 ? SAIL : RED, 1 + u + v * 0.6),
  );
  layer.polygon(
    [
      [28, 14],
      [52, 22],
      [28, 34],
    ],
    (x) => pick(PINK, 0.6 + (x - 28) / 14),
  );
  layer.ellipse(27, 10, 7, 7, (_x, _y, u, v) => pick(LIT, 0.4 + u + v));
  return finish(layer);
}

export const URCHIN = { width: 40, height: 40, frames: 6 };
/** 0-1 parado, 2-5 rolando. */
function urchin(layer, frame) {
  const rolling = frame > 1;
  const [x, y] = [20, rolling ? 21 : 24];
  const turn = rolling ? ((frame - 2) / 4) * (Math.PI / 6) * 1.5 : 0;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + turn;
    const r = (i % 2 ? 15 : 18) + (frame === 1 ? -1 : 0);
    layer.stroke(
      (t) => [x + Math.cos(a) * r * t, y + Math.sin(a) * r * t * 0.94],
      (t) => 2.7 - t * 1.9,
      (t) => pick(VIOLET, 3.4 - t * 2.8),
    );
  }
  layer.ellipse(x, y, 10.5, 10, (_x, _y, u, v) => pick(VIOLET, 1.8 + u + v));
  if (rolling) {
    const a = turn * 4 + frame;
    layer.ellipse(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 3, 3, VIOLET[0]);
    return;
  }
  for (const side of [-4, 4]) {
    layer.ellipse(x + side, y, 4, frame ? 1.2 : 4.4, '#ffffff');
    if (!frame) layer.ellipse(x + side + 0.4, y + 0.8, 2, 2.6, INK);
  }
  layer.set(x - 1, y + 6, INK).set(x, y + 6, INK);
}

export const ANEMONE = { width: 56, height: 48, frames: 2 };
/** 0 balançando, 1 espremida pela batida. */
function anemone(layer, frame) {
  const arms = [-1, 1, -0.62, 0.62, -0.28, 0.28, 0];
  for (const [i, k] of arms.entries()) {
    const reach = frame ? 25 : 21;
    const lift = (frame ? 13 : 25) * (1 - Math.abs(k) * 0.45);
    const tip = [28 + k * reach, 33 - lift];
    const ramp = i % 4 < 2 ? RED : PINK;
    layer.stroke(
      bezier([28 + k * 9, 36], [28 + k * 20, 32], [tip[0] - k * 5, tip[1] + 8], tip),
      (t) => 3.4 - t * 0.8,
      (t, u) => (Math.abs(u) > 0.78 ? ramp[4] : pick(ramp, 2.2 + u - t * 1.4)),
    );
    layer.ellipse(tip[0], tip[1], 3.4, 3.2, INK);
    layer.ellipse(tip[0], tip[1], 2.5, 2.4, GOLD[i % 2]);
  }
  layer.ellipse(28, 38, 15, 7, (_x, _y, u, v) => pick(VIOLET, 1.4 + u + v));
}

/** Terraço de areia rosada com borda de coral, acima da cheia. */
export function paintTerrace(rx, ry) {
  const [W, H] = [rx * 2 + 14, ry * 2 + 28];
  const canvas = new Canvas(W, H);
  const SAND = ['#fff8ec', '#ffe6d6', '#f7c8bd', '#dd9fa6', '#a87592'];
  const edge = (x, y) =>
    Math.hypot((x - W / 2) / rx, (y - ry - 3) / ry) +
    (fractalNoise((x + rx * 5) / 15, y / 12) - 0.5) * 0.12;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const e = edge(x, y);
      if (e < 1) {
        const swirl = Math.sin(e * 26 + fractalNoise(x / 20, y / 14) * 5) > 0.82;
        const rim = e > 0.9;
        canvas.set(
          x,
          y,
          e > 0.97
            ? INK
            : rim
              ? pick(PINK, 0.7 + (fractalNoise(x / 4, y / 4) - 0.3) * 2.4)
              : rampColor(
                  SAND,
                  0.5 + e + (swirl ? 0.9 : 0) + (fractalNoise(x / 9, y / 7) - 0.5),
                  x,
                  y,
                ),
        );
        continue;
      }
      let drop = 1;
      while (drop < 20 && edge(x, y - drop) >= 1) drop++;
      if (drop < 20)
        canvas.set(
          x,
          y,
          drop > 17
            ? '#ffffff'
            : pick(VIOLET, 1.8 + drop / 9 + (fractalNoise(x / 4, y / 7) - 0.5) * 2),
        );
    }
  return canvas;
}

export const CORAL_ART = {
  'house-pink': house(PINK, 1, 1),
  'house-gold': house(GOLD, -1, 21),
  'house-violet': house(VIOLET, -1, 41),
  'house-teal': house(TEAL, 1, 61),
  'house-shut': shut,
  'house-bloom': bloom,
  'knot-0': knot(0),
  'knot-1': knot(1),
  'knot-2': knot(2),
  rubble,
  kelp,
  brain,
  seagrass,
  table,
  bulb,
  sprout,
  buoy,
};
export const CORAL_SHEETS = {
  urchin: () => sheet(URCHIN.width, URCHIN.height, URCHIN.frames, urchin),
  anemone: () => sheet(ANEMONE.width, ANEMONE.height, ANEMONE.frames, anemone),
};
