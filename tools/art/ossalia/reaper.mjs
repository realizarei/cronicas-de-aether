import { bezier } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { pick } from '../roots/props.mjs';
import { line, sheet } from '../sheet.mjs';
import { BONE, LINE, NIGHT, ORANGE, PINK, TEAL } from './palette.mjs';

export const FRAME = { width: 188, height: 196, count: 9 };
const MID = 112;
const FLOOR = 192;

/**
 * 0-1 parada, 2-3 correndo, 4 foice ao alto, 5 varrendo, 6 lançando, 7 ofegante, 8 lendo a lista.
 * As mãos são relativas ao meio; `angle` é a inclinação do cabo da foice.
 */
const POSES = [
  { y: 0, lean: 0, left: [-34, 104], right: [44, 92], angle: -1.46, at: [44, 92], jaw: 2 },
  { y: 2, lean: 0, left: [-35, 107], right: [44, 95], angle: -1.46, at: [44, 95], jaw: 4 },
  { y: 3, lean: 9, left: [-26, 98], right: [50, 104], angle: -1.0, at: [50, 104], jaw: 5, run: 1 },
  { y: 0, lean: 7, left: [-32, 108], right: [46, 98], angle: -1.1, at: [46, 98], jaw: 3, run: -1 },
  { y: -3, lean: -6, left: [-4, 42], right: [38, 34], angle: -2.5, at: [16, 40], jaw: 7 },
  { y: 9, lean: 14, left: [16, 116], right: [58, 114], angle: 0.1, at: [40, 112], jaw: 7 },
  { y: 2, lean: -9, left: [-46, 78], right: [70, 72], angle: null, at: null, jaw: 8 },
  {
    y: 26,
    lean: 18,
    left: [4, 152],
    right: [48, 128],
    angle: -1.4,
    at: [48, 128],
    jaw: 9,
    bent: 1,
  },
  { y: 2, lean: 0, left: [-34, 98], right: [34, 98], angle: null, at: null, jaw: 4, list: 1 },
];

/** Cabo torto de osso, com a lâmina enorme na ponta. */
export function scythe(layer, [x, y], angle, long = 150) {
  const dir = [Math.cos(angle), Math.sin(angle)];
  const side = [-dir[1], dir[0]];
  const from = [x - dir[0] * long * 0.42, y - dir[1] * long * 0.42];
  const to = [x + dir[0] * long * 0.58, y + dir[1] * long * 0.58];
  layer.stroke(
    (t) => {
      const bend = Math.sin(t * Math.PI * 2) * 3;
      return [
        from[0] + (to[0] - from[0]) * t + side[0] * bend,
        from[1] + (to[1] - from[1]) * t + side[1] * bend,
      ];
    },
    (t) => 2.3 + (Math.floor(t * 14) % 3 === 0 ? 0.8 : 0),
    (_t, u) => pick(BONE, 1.4 + u * 1.5),
  );
  // A lâmina sai para o lado do corpo e se curva de volta.
  const flip = side[0] < 0 ? 1 : -1;
  const s = [side[0] * flip, side[1] * flip];
  const tip = [to[0] + s[0] * 82 - dir[0] * 34, to[1] + s[1] * 82 - dir[1] * 34];
  const outer = bezier(
    [to[0] + dir[0] * 6, to[1] + dir[1] * 6],
    [to[0] + s[0] * 30 + dir[0] * 16, to[1] + s[1] * 30 + dir[1] * 16],
    [to[0] + s[0] * 66 + dir[0] * 4, to[1] + s[1] * 66 + dir[1] * 4],
    tip,
  );
  const inner = bezier(
    tip,
    [to[0] + s[0] * 58 - dir[0] * 14, to[1] + s[1] * 58 - dir[1] * 14],
    [to[0] + s[0] * 30 - dir[0] * 8, to[1] + s[1] * 30 - dir[1] * 8],
    [to[0] - dir[0] * 12, to[1] - dir[1] * 12],
  );
  const points = [];
  for (let i = 0; i <= 14; i++) points.push(outer(i / 14));
  for (let i = 0; i <= 14; i++) points.push(inner(i / 14));
  layer.polygon(points, (px, py) => {
    const along = (px - to[0]) * dir[0] + (py - to[1]) * dir[1];
    const out = (px - to[0]) * s[0] + (py - to[1]) * s[1];
    const lip = along + 10 + out * 0.3;
    return lip < 2.5 ? TEAL[0] : pick(TEAL, 1.2 + (lip % 9 < 1 ? 1.4 : 0) + lip / 16);
  });
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26;
    layer.ellipse(to[0] + Math.cos(a) * 4, to[1] + Math.sin(a) * 4, 3, 3, PINK[1 + (i % 2)]);
  }
  layer.ellipse(to[0], to[1], 2, 2, ORANGE[0]);
}

function boneHand(layer, [x, y], dir) {
  for (let i = 0; i < 4; i++) {
    const a = dir + (i - 1.5) * 0.34;
    const long = 15 - Math.abs(i - 1.4) * 2;
    line(
      layer,
      [x, y],
      [x + Math.cos(a) * long, y + Math.sin(a) * long],
      (t) => 1.9 - t * 0.9,
      (t) => (Math.floor(t * 9) % 3 === 0 ? BONE[2] : BONE[0]),
    );
  }
  layer.ellipse(x, y, 4.5, 4.5, (_x, _y, u, v) => pick(BONE, 1 + u + v));
}

function arm(layer, from, hand, side) {
  const elbow = [(from[0] + hand[0]) / 2 + side * 15, (from[1] + hand[1]) / 2 + 9];
  // O osso por dentro, e a manga larga e rasgada por cima.
  layer.stroke(
    bezier(from, elbow, elbow, hand),
    () => 2.6,
    (_t, u) => pick(BONE, 1.4 + u * 1.2),
  );
  const mouth = [(hand[0] + elbow[0]) / 2, (hand[1] + elbow[1]) / 2];
  layer.polygon(
    [
      [from[0] - 9, from[1] - 6],
      [from[0] + 9, from[1] - 4],
      [mouth[0] + side * 9, mouth[1] - 5],
      [mouth[0] + side * 7, mouth[1] + 20],
      [mouth[0] + side * 1, mouth[1] + 13],
      [mouth[0] - side * 5, mouth[1] + 24],
      [mouth[0] - side * 9, mouth[1] + 4],
    ],
    (x, y) => pick(NIGHT, 1.7 + Math.sin(x / 3 + y / 9) * 0.8 + (y - from[1]) / 40),
  );
}

function draw(layer, frame) {
  const pose = POSES[frame];
  const neck = [MID + pose.lean, 66 + pose.y];
  const hips = [MID + pose.lean * 0.2, Math.min(FLOOR - 26, 128 + pose.y * 0.6)];
  // A lista de nomes, que se arrasta pelo chão atrás dela.
  const start = pose.list ? [MID, 104] : [hips[0] - 14, hips[1] - 8];
  const paper = pose.list
    ? bezier(start, [MID - 4, 150], [MID - 20, FLOOR - 2], [MID - 88, FLOOR - 4])
    : bezier(start, [MID - 58, 122], [MID - 38, FLOOR - 2], [MID - 98, FLOOR - 5]);
  layer.stroke(
    paper,
    () => 9,
    (t, u) => {
      if (Math.abs(u) > 0.84) return BONE[3];
      const row = Math.floor(t * 46);
      return row % 2 && Math.abs(u) < 0.62 && (row * 7) % 5 ? BONE[3] : pick(BONE, 0.7 + u * 0.8);
    },
  );
  layer.ellipse(MID - 98, FLOOR - 6, 7, 8, (_x, _y, u, v) =>
    Math.abs(Math.hypot(u, v) - 0.55) < 0.14 ? BONE[3] : BONE[1],
  );
  if (pose.angle !== null && frame !== 5) scythe(layer, [MID + pose.at[0], pose.at[1]], pose.angle);
  // O vestido: camadas de babado preto e roxo, com a barra esfarrapada.
  const run = pose.run ?? 0;
  const hem = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    hem.push([
      hips[0] + 58 - t * 116 - pose.lean * 1.4 - run * 5,
      FLOOR - (i % 2 ? 13 : 0) - (i % 5 === 3 ? 7 : 0),
    ]);
  }
  layer.polygon(
    [
      [neck[0] - 11, neck[1] + 2],
      [neck[0] + 11, neck[1] + 2],
      [neck[0] + 24, neck[1] + 13],
      [hips[0] + 15, hips[1] - 12],
      [hips[0] + 40, hips[1] + 24],
      ...hem,
      [hips[0] - 40, hips[1] + 24],
      [hips[0] - 15, hips[1] - 12],
      [neck[0] - 24, neck[1] + 13],
    ],
    (x, y) => {
      const wide = 1 + Math.max(0, y - hips[1]) / 26;
      const fold = Math.sin(((x - hips[0]) / wide) * 0.42 + run);
      const tier = y > hips[1] + 6 && (y - hips[1] + Math.abs(fold) * 5) % 21;
      if (tier !== false && tier < 2.4) return pick(PINK, 1.6 + fold);
      if (tier !== false && tier < 4) return NIGHT[5];
      return pick(
        NIGHT,
        2.2 + fold * 1.2 + (x - neck[0]) / 60 + (fractalNoise(x / 6, y / 9) - 0.5) * 1.4,
      );
    },
  );
  // Costelas à mostra, com uma luz fria dentro.
  for (let i = 0; i < 5; i++) {
    const y = neck[1] + 18 + i * 8;
    const x = neck[0] + (hips[0] - neck[0]) * (i / 6);
    const half = 15 - i * 1.6;
    layer.ellipse(x, y, half, 4.6, (_x, _y, _u, v) => (v < 0.1 ? LINE : i % 2 ? TEAL[3] : TEAL[4]));
    for (const s of [-1, 1])
      layer.stroke(
        bezier(
          [x, y - 3],
          [x + s * half * 0.6, y - 6],
          [x + s * half, y - 2],
          [x + s * half * 0.7, y + 4],
        ),
        () => 1.5,
        (_t, u) => pick(BONE, 1 + u + i * 0.25),
      );
  }
  layer.ellipse(neck[0], neck[1] + 30, 4, 5, TEAL[0]);
  line(layer, [neck[0], neck[1] - 6], [hips[0], hips[1] - 10], 2, (t) =>
    Math.floor(t * 18) % 2 ? BONE[1] : BONE[3],
  );
  // Xale de flores nos ombros.
  for (let i = 0; i < 13; i++) {
    const a = Math.PI * (0.02 + (i / 12) * 0.96);
    const [x, y] = [neck[0] - Math.cos(a) * 25, neck[1] + 7 + Math.sin(a) * 7];
    bloom(layer, x, y, 4.6 + (i % 3) * 0.7, i % 3 === 0 ? ORANGE : i % 3 === 1 ? PINK : TEAL);
  }
  arm(layer, [neck[0] - 20, neck[1] + 13], [MID + pose.left[0], pose.left[1]], -1);
  arm(layer, [neck[0] + 20, neck[1] + 13], [MID + pose.right[0], pose.right[1]], 1);
  if (frame === 5) scythe(layer, [MID + pose.at[0] - 10, pose.at[1]], pose.angle);
  const down = Math.PI / 2;
  boneHand(
    layer,
    [MID + pose.left[0], pose.left[1]],
    frame === 6 ? Math.PI : frame === 4 ? -1 : down,
  );
  boneHand(
    layer,
    [MID + pose.right[0], pose.right[1]],
    frame === 6 ? 0 : frame === 4 ? -1.9 : down,
  );
  skull(layer, neck[0] + pose.lean * 0.4, neck[1] - 21 + (pose.bent ? 9 : 0), pose.jaw, frame);
}

function bloom(layer, x, y, size, ramp) {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + size;
    layer.ellipse(
      x + Math.cos(a) * size * 0.58,
      y + Math.sin(a) * size * 0.58,
      size * 0.52,
      size * 0.52,
      ramp[i < 3 ? 1 : 2],
    );
  }
  layer.ellipse(x, y, size * 0.34, size * 0.34, ramp[0]);
}

/** A caveira pintada, embaixo de um chapéu largo cheio de flor murcha. */
function skull(layer, x, y, jaw, frame) {
  // Véu atrás da cabeça.
  layer.polygon(
    [
      [x - 26, y - 13],
      [x + 26, y - 13],
      [x + 33, y + 33],
      [x + 22, y + 24],
      [x + 15, y + 38],
      [x - 15, y + 38],
      [x - 23, y + 25],
      [x - 34, y + 34],
    ],
    (px, py) => ((px * 2 + py) % 7 === 0 || (px * 2 - py) % 7 === 0 ? NIGHT[1] : NIGHT[4]),
  );
  // Queixo, que cai quando ela perde o fôlego.
  layer.ellipse(x, y + 11 + jaw, 10, 7.5, (_x, _y, u, v) => pick(BONE, 1.6 + u + v));
  layer.ellipse(x, y + 8 + jaw * 0.6, 7.5, 2 + jaw * 0.75, LINE);
  layer.ellipse(x, y - 1, 16.5, 16.5, (_x, _y, u, v) => pick(BONE, 0.9 + u * 1.2 + v * 0.7));
  for (let i = -3; i <= 3; i++) {
    line(layer, [x + i * 2.4, y + 9], [x + i * 2.4, y + 13], 0.9, i % 2 ? BONE[0] : BONE[1]);
    line(layer, [x + i * 2.2, y + 10 + jaw], [x + i * 2.2, y + 13 + jaw], 0.8, BONE[1]);
  }
  const tired = frame === 7;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      layer.ellipse(x + s * 7 + Math.cos(a) * 5.8, y - 1 + Math.sin(a) * 5.8, 1.7, 1.7, PINK[2]);
    }
    layer.ellipse(x + s * 7, y - 1, 5.3, 5.3, LINE);
    layer.ellipse(x + s * 7, y + (tired ? 1 : -0.5), 1.9, tired ? 1 : 2.4, TEAL[0]);
    layer.ellipse(x + s * 13, y + 7, 1.6, 1.6, TEAL[2]);
  }
  layer.polygon(
    [
      [x, y + 3],
      [x + 2.6, y + 8],
      [x - 2.6, y + 8],
    ],
    LINE,
  );
  for (const [dx, dy] of [
    [0, -11],
    [-2, -9],
    [2, -9],
    [0, -7],
  ])
    layer.ellipse(x + dx, y + dy, 1.2, 1.2, PINK[2]);
  // Chapéu.
  layer.ellipse(x, y - 14, 40, 8.5, (_x, _y, u, v) =>
    v > 0.45 ? NIGHT[5] : pick(NIGHT, 1.2 + u * 1.3 + v),
  );
  layer.ellipse(x, y - 21, 17, 11, (_x, _y, u, v) => pick(NIGHT, 1.4 + u + v * 0.8));
  for (const [dx, dy, size, ramp] of [
    [-27, -16, 6, PINK],
    [-17, -20, 7.5, ORANGE],
    [-5, -21, 7, PINK],
    [8, -21, 8, TEAL],
    [20, -19, 7, PINK],
    [29, -15, 5, ORANGE],
  ])
    bloom(layer, x + dx, y + dy, size, ramp);
  // Penas quebradas.
  for (const [dx, lean] of [
    [12, 15],
    [17, 24],
    [7, 5],
  ])
    layer.stroke(
      bezier(
        [x + dx, y - 24],
        [x + dx + lean * 0.2, y - 38],
        [x + dx + lean, y - 42],
        [x + dx + lean * 1.3, y - 34],
      ),
      (t) => 2.6 - t * 1.6,
      (t, u) => pick(PINK, 1.5 + u + t),
    );
}

export const reaper = () => sheet(FRAME.width, FRAME.height, FRAME.count, draw, LINE, 28, 0.84);
/** A foice sozinha, para ela girar no ar. */
export const blade = () => sheet(140, 140, 1, (layer) => scythe(layer, [66, 86], -1.5, 112), LINE);
