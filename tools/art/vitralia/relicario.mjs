import { mosaic } from '../cells.mjs';
import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { pick } from '../roots/props.mjs';
import { DEEP, GLASS, LINE, PORCELAIN, ROSE, STAINS } from './palette.mjs';

export const FRAME = { width: 184, height: 192, count: 10 };
const FLOOR = 184;
const MIDDLE = 92;

/** 0-1 parado, 2-3 andando, 4 bengala ao alto, 5 arremesso, 6 batida, 7 deslize, 8 caído, 9 ferido. */
const POSES = [
  { y: 0, lean: 0, left: [-40, 112], right: [42, 114], cane: 'down', open: 0.35, wing: 0.7 },
  { y: 2, lean: 0, left: [-41, 115], right: [42, 116], cane: 'down', open: 0.45, wing: 0.76 },
  {
    y: 1,
    lean: 3,
    step: 6,
    left: [-37, 110],
    right: [44, 113],
    cane: 'down',
    open: 0.35,
    wing: 0.7,
  },
  {
    y: 1,
    lean: -2,
    step: -6,
    left: [-43, 114],
    right: [40, 114],
    cane: 'down',
    open: 0.35,
    wing: 0.7,
  },
  { y: -2, lean: 0, left: [-50, 94], right: [46, 42], cane: 'up', open: 0.8, wing: 1 },
  { y: 2, lean: -5, left: [-64, 74], right: [62, 76], cane: 'none', open: 1, wing: 1.1 },
  { y: 14, lean: 6, left: [-46, 108], right: [36, 128], cane: 'stab', open: 0.5, wing: 0.9 },
  { y: 16, lean: 30, left: [-26, 100], right: [70, 108], cane: 'fore', open: 0.2, wing: 0.55 },
  { y: 58, lean: 16, left: [-46, 174], right: [56, 173], cane: 'none', open: 1, wing: 0.35 },
  { y: 5, lean: -14, left: [-56, 82], right: [40, 78], cane: 'none', open: 0.9, wing: 0.6 },
];

/** Luva branca, com dedos que não acabam. */
function glove(layer, [x, y], dir, spread) {
  for (let i = 0; i < 4; i++) {
    const a = dir + (i - 1.5) * spread;
    const long = 20 - Math.abs(i - 1.4) * 3;
    const [mx, my] = [x + Math.cos(a) * long * 0.6, y + Math.sin(a) * long * 0.6];
    const b = a + 0.5;
    layer.stroke(
      bezier(
        [x, y],
        [mx, my],
        [mx, my],
        [mx + Math.cos(b) * long * 0.55, my + Math.sin(b) * long * 0.55],
      ),
      (t) => 2.1 - t * 1.3,
      (t) => pick(PORCELAIN, 0.4 + t * 1.8),
    );
  }
  layer.ellipse(x, y, 5.5, 5.5, (_x, _y, u, v) => pick(PORCELAIN, 0.8 + u + v));
}

function draw(layer, frame) {
  const pose = POSES[frame];
  const fallen = frame === 8;
  const neck = [MIDDLE + pose.lean, 70 + pose.y];
  const hips = [MIDDLE + pose.lean * 0.3, Math.min(FLOOR - 12, 120 + pose.y * 0.7)];
  // Leque de lâminas de vitral nas costas.
  for (const s of [-1, 1])
    for (let i = 4; i >= 0; i--) {
      const a = -Math.PI / 2 + s * (0.34 + i * 0.36 * pose.wing);
      const long = (74 - i * 7) * (0.62 + pose.wing * 0.38);
      const from = [neck[0] + Math.cos(a) * 13, neck[1] + 13 + Math.sin(a) * 13];
      const tip = [from[0] + Math.cos(a) * long, from[1] + Math.sin(a) * long];
      const side = [-Math.sin(a) * 8, Math.cos(a) * 8];
      const waist = [from[0] + Math.cos(a) * long * 0.62, from[1] + Math.sin(a) * long * 0.62];
      const ramp = STAINS[(i + (s > 0 ? 0 : 1)) % 3];
      layer.polygon(
        [
          from,
          [waist[0] + side[0], waist[1] + side[1]],
          tip,
          [waist[0] - side[0], waist[1] - side[1]],
        ],
        (x, y) => {
          const cell = mosaic(x, y, 9, 20 + i);
          const across = ((x - from[0]) * side[0] + (y - from[1]) * side[1]) / 64;
          if (Math.abs(across) < 0.09) return GLASS[0];
          return cell.edge < 1
            ? LINE
            : pick(cell.id > 0.7 ? GLASS : ramp, 1.2 + cell.id * 0.9 + across * 0.8);
        },
      );
    }
  if (!fallen)
    for (const [x, move] of [
      [-9, pose.step ?? 0],
      [7, -(pose.step ?? 0)],
    ]) {
      layer.stroke(
        (t) => [hips[0] + x + move * t, hips[1] + (FLOOR - 4 - hips[1]) * t],
        (t) => 4 - t * 1.2,
        (_t, u) => pick(DEEP, 2 + u),
      );
      layer.ellipse(MIDDLE + x + move + pose.lean * 0.1, FLOOR - 3, 7, 3.5, ROSE[1]);
    }
  // Casaca comprida até o chão, aberta na frente.
  const hem = fallen ? 58 : 34;
  const tail = [];
  for (let i = 0; i <= 10; i++)
    tail.push([
      hips[0] + hem - (i * hem) / 5 - pose.lean * 0.35,
      FLOOR - 4 - (i % 2 ? 11 : 0) - (Math.abs(i - 5) < 2 ? 14 : 0),
    ]);
  layer.polygon(
    [
      [neck[0] - 10, neck[1]],
      [neck[0] + 10, neck[1]],
      [neck[0] + 25, neck[1] + 9],
      [hips[0] + 18, hips[1]],
      ...tail,
      [hips[0] - 18, hips[1]],
      [neck[0] - 25, neck[1] + 9],
    ],
    (x, y) => {
      const fold = Math.sin((x - neck[0]) / 4.4 + y / 40);
      return pick(
        [GLASS[4], ...DEEP],
        1.9 + fold * 0.8 + (x - neck[0]) / 34 + (fractalNoise(x / 5, y / 12) - 0.5),
      );
    },
  );
  // Dentro da casaca, a coleção: gavetinhas de vidro com rostos.
  const rows = fallen ? 2 : 5;
  const start = neck[1] + 12;
  const step = (FLOOR - 26 - start) / rows;
  for (let r = 0; r < rows; r++)
    for (const s of [-1, 1]) {
      const y = start + r * step;
      const cx =
        neck[0] + (hips[0] - neck[0]) * Math.min(1, (r + 0.5) / 2.4) + s * (6.5 + pose.open * 3);
      const [w, h] = [5 + pose.open * 1.6, step * 0.42];
      layer.ellipse(cx, y + h, w + 1.4, h + 1.4, GLASS[1]);
      layer.ellipse(cx, y + h, w, h, (_x, _y, u, v) =>
        pick(STAINS[(r + (s > 0 ? 1 : 0)) % 3], 1.5 + Math.hypot(u, v) * 1.4),
      );
      layer.ellipse(cx, y + h, 3.4, 4.2, GLASS[0]);
      for (const e of [-1.5, 1.5]) layer.set(Math.round(cx + e - 0.5), Math.round(y + h - 1), LINE);
      layer.ellipse(cx, y + h + 2, 0.9, 0.6 + pose.open, LINE);
    }
  // Gola de plumas de vidro e o lenço.
  for (let i = -5; i <= 5; i++) {
    const a = -Math.PI / 2 + i * 0.28;
    const at = [neck[0] + i * 2.2, neck[1] + 5];
    layer.polygon(
      [
        [at[0] - 3, at[1]],
        [at[0] + Math.cos(a) * 25, at[1] + Math.sin(a) * 20],
        [at[0] + 3, at[1]],
      ],
      (x) => pick(GLASS, 1.4 + (x - neck[0]) / 14 + (i % 2 ? 0.9 : 0)),
    );
  }
  layer.polygon(
    [
      [neck[0] - 7, neck[1] - 1],
      [neck[0] + 7, neck[1] - 1],
      [neck[0] + 2, neck[1] + 17],
      [neck[0] - 3, neck[1] + 13],
    ],
    (_x, y) => pick(PORCELAIN, 0.6 + (y % 5) / 3),
  );
  // Braços.
  for (const [side, to] of [
    [-1, pose.left],
    [1, pose.right],
  ]) {
    const from = [neck[0] + side * 22, neck[1] + 12];
    const hand = [MIDDLE + to[0], to[1]];
    const elbow = [(from[0] + hand[0]) / 2 + side * 13, (from[1] + hand[1]) / 2 + 3];
    layer.stroke(
      bezier(from, elbow, elbow, hand),
      (t) => 7 - t * 2.4,
      (t, u) =>
        t > 0.86 ? PORCELAIN[1] : t > 0.8 ? GLASS[2] : pick([GLASS[4], ...DEEP], 1.5 + u * 1.4),
    );
    if (side > 0) cane(layer, pose, hand);
    const up = hand[1] < neck[1] + 12;
    glove(
      layer,
      hand,
      frame === 5 ? (side < 0 ? Math.PI : 0) : up ? -Math.PI / 2 : Math.PI / 2,
      frame === 5 || fallen ? 0.5 : 0.24,
    );
  }
  head(layer, frame, neck[0] + pose.lean * 0.12, neck[1] - 19);
}

function cane(layer, { cane: kind }, [x, hy]) {
  const [from, to] = {
    down: [
      [x, hy],
      [x + 5, FLOOR],
    ],
    up: [
      [x - 4, hy + 24],
      [x + 6, hy - 25],
    ],
    stab: [
      [x, hy - 8],
      [x + 9, FLOOR + 2],
    ],
    fore: [
      [x - 22, hy + 6],
      [x + 18, hy - 6],
    ],
    none: [null, null],
  }[kind];
  if (!from) return;
  layer.stroke(
    (t) => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t],
    () => 1.7,
    (_t, u) => (u < 0 ? GLASS[0] : GLASS[2]),
  );
  const bell = kind === 'up' || kind === 'fore' ? to : from;
  layer.polygon(
    [
      [bell[0] - 6, bell[1] + 3],
      [bell[0] - 3, bell[1] - 8],
      [bell[0] + 3, bell[1] - 8],
      [bell[0] + 6, bell[1] + 3],
    ],
    (px) => pick(GLASS, 0.6 + (px - bell[0] + 6) / 5),
  );
  layer.ellipse(bell[0], bell[1] + 4, 1.8, 1.8, ROSE[1]);
}

/** Rosto de porcelana, bonito demais, com um lado que já quebrou. */
function head(layer, frame, x, y) {
  const hurt = frame === 8 || frame === 9;
  layer.ellipse(x, y - 4, 14.5, 17, (_x, _y, u) =>
    Math.abs(u + 0.35) < 0.12 ? GLASS[3] : DEEP[3],
  );
  layer.ellipse(x, y + 1, 11.5, 15.5, (_px, _py, u, v) => pick(PORCELAIN, 0.7 + u * 1.1 + v * 0.8));
  // Topete repartido.
  layer.polygon(
    [
      [x - 13, y - 2],
      [x - 12, y - 15],
      [x, y - 21],
      [x + 12, y - 15],
      [x + 13, y - 1],
      [x + 9, y - 9],
      [x - 3, y - 12],
      [x - 10, y - 7],
    ],
    (px) => (Math.floor(px - x) % 6 === 0 ? DEEP[0] : DEEP[3]),
  );
  // O lado quebrado: oco, com uma luz dentro.
  layer.polygon(
    [
      [x + 3, y - 9],
      [x + 12, y - 8],
      [x + 12, y + 6],
      [x + 7, y + 10],
      [x + 4, y + 3],
      [x + 6, y - 1],
    ],
    (px, py) => (Math.hypot(px - x - 8, py - y + 1) < 2.6 ? (hurt ? ROSE[0] : GLASS[0]) : LINE),
  );
  for (const [dx, dy] of [
    [2, -11],
    [1, -12],
    [3, 5],
    [2, 7],
    [1, 8],
    [2, 10],
    [5, 12],
  ])
    layer.set(Math.round(x + dx), Math.round(y + dy), PORCELAIN[4]);
  // Olho meio fechado e sorriso educado.
  layer.ellipse(x - 5, y - 1, 3.4, hurt ? 3.2 : 1.8, LINE);
  layer.ellipse(x - 4.6, y - 0.6, 1, 1, ROSE[1]);
  layer.stroke(
    (t) => [x - 9 + t * 7, y - 6 + (hurt ? -t * 2 : t * 1.4)],
    () => 0.8,
    LINE,
  );
  if (hurt) layer.ellipse(x - 2, y + 9, 3.6, 3, LINE);
  else
    layer.stroke(
      (t) => [x - 7 + t * 10, y + 8 + Math.sin(t * Math.PI) * 2.4 - t],
      () => 0.8,
      ROSE[2],
    );
}

export function relicario() {
  const canvas = new Canvas(FRAME.width * FRAME.count, FRAME.height);
  for (let frame = 0; frame < FRAME.count; frame++) {
    const layer = new Layer(FRAME.width, FRAME.height);
    const put = layer.set.bind(layer);
    layer.set = (x, y, color) => put(Math.round(x), Math.round(y), color);
    draw(layer, frame);
    layer.outline(LINE).drawTo(canvas, frame * FRAME.width);
  }
  return canvas;
}
