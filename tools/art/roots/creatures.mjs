import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { INK } from '../world/palette.mjs';
import { PINK, ROOT, SAP, SOIL } from './palette.mjs';
import { pick, rootStroke } from './props.mjs';

const WIDTH = 48;
const HEIGHT = 52;
const FLOOR = 47;
const MID = WIDTH / 2;

/** Junta 12 quadros lado a lado. */
function sheet(draw) {
  const canvas = new Canvas(WIDTH * 12, HEIGHT);
  for (let frame = 0; frame < 12; frame++) {
    const layer = new Layer(WIDTH, HEIGHT);
    draw(layer, frame);
    layer.outline(INK).drawTo(canvas, frame * WIDTH);
  }
  return canvas;
}

const eyes = (layer, y, gap, tone = SAP[0]) => {
  for (const side of [-1, 1]) {
    const x = MID + side * gap - 1;
    layer
      .set(x, y, tone)
      .set(x + 1, y, tone)
      .set(x, y + 1, SAP[2])
      .set(x + 1, y + 1, SAP[2]);
    layer.set(side < 0 ? x : x + 1, y - 1, INK);
  }
};

function mound(layer, size, seed) {
  layer.ellipse(MID, FLOOR, 13 + size, 5 + size * 0.5, (x, y, u, v) =>
    v > 0.6 ? null : pick(SOIL, 1.6 + u + v * 1.4 + (fractalNoise(x / 2 + seed, y / 2) - 0.5) * 3),
  );
}

/** 0-1 andando enterrado, 2-3 avisando, 4-5 brotando, 6-7 exposto, 8-11 murchando. */
function cravo(layer, frame) {
  if (frame < 2) {
    mound(layer, frame, frame * 5);
    return;
  }
  if (frame < 4) {
    mound(layer, frame + 1, frame * 7);
    for (const x of [-9, -2, 6])
      layer.polygon(
        [
          [MID + x - 2, FLOOR - 1],
          [MID + x + 3, FLOOR - 1],
          [MID + x, FLOOR - 8 - frame],
        ],
        ROOT[0],
      );
    return;
  }
  const dying = frame >= 8 ? (frame - 7) / 4 : 0;
  const burst = frame === 4 ? 1.35 : frame === 5 ? 1.15 : 1;
  const sway = frame === 7 ? 1 : 0;
  // Coroa de espinhos em volta do buraco.
  for (const [x, tall] of [
    [-18, 13],
    [-12, 20],
    [12, 20],
    [18, 13],
    [-6, 12],
    [7, 13],
  ]) {
    const height = tall * burst * (1 - dying);
    layer.polygon(
      [
        [MID + x - 3, FLOOR],
        [MID + x + 3, FLOOR],
        [MID + x * 1.15, FLOOR - height],
      ],
      (px) => pick(ROOT, px < MID + x ? 0.5 : 2.4),
    );
  }
  const tall = 30 * (frame < 6 ? 1.08 : 1) * (1 - dying * 0.8);
  const top = FLOOR - tall + sway;
  // Corpo em broca, com anéis.
  layer.polygon(
    [
      [MID - 9, FLOOR],
      [MID - 11, top + 9],
      [MID - 6, top],
      [MID + 6, top],
      [MID + 11, top + 9],
      [MID + 9, FLOOR],
    ],
    (x, y) => pick(PINK, 2.2 + (x - MID) / 8 + ((y + frame) % 6 < 2 ? 1.1 : 0)),
  );
  // Pétalas duras na cabeça.
  for (const lean of [-10, -5, 0, 5, 10])
    layer.polygon(
      [
        [MID + lean * 0.8 - 4, top + 4],
        [MID + lean * 0.8 + 4, top + 4],
        [MID + lean * 1.7, top - 9 + Math.abs(lean) * 0.6 + dying * 8],
      ],
      (x) => pick(ROOT, 1.3 + (x - MID) / 11),
    );
  if (frame < 10) {
    eyes(layer, Math.round(top + 10), 5);
    for (let x = -5; x <= 5; x++)
      layer
        .set(MID + x, Math.round(top + 16) + (x % 2 ? 1 : 0), INK)
        .set(MID + x, Math.round(top + 17), INK);
  }
  mound(layer, 0, 3);
}

/** 0-3 parado, 4-5 enchendo, 6 atirando, 7 vazio, 8-11 murchando. */
function espinheiro(layer, frame) {
  const dying = frame >= 8 ? (frame - 7) / 4 : 0;
  const breath = [0, 0.6, 1, 0.6, 2, 3.5, -2.5, -1.5][frame] ?? -2;
  const r = (15 + breath) * (1 - dying * 0.35);
  const cy = FLOOR - 15 * (1 - dying * 0.75);
  for (const side of [-1, 1]) {
    rootStroke(
      layer,
      [
        [MID + side * 6, FLOOR - 3],
        [MID + side * 14, FLOOR - 7],
        [MID + side * 17, FLOOR],
        [MID + side * 22, FLOOR],
      ],
      3.4,
      1.2,
    );
    // Folhas que se abrem quando ele enche.
    const open = frame === 4 || frame === 5 ? 5 : 0;
    layer.ellipse(MID + side * Math.min(r + 3, 18), cy + 5 - open, 5, 9, (_x, _y, u) =>
      pick(['#a6e8c0', '#63bd9c', '#3d9183', '#2c6c6d', '#234f58'], 1.8 + u * side),
    );
  }
  const thorns = frame === 6 || frame === 7 || dying > 0 ? 3 : 8 + (frame === 5 ? 3 : 0);
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    layer.polygon(
      [
        [MID + c * r - s * 3, cy + s * r * 0.9 + c * 3],
        [MID + c * r + s * 3, cy + s * r * 0.9 - c * 3],
        [MID + c * (r + thorns), cy + s * (r + thorns) * 0.9],
      ],
      ROOT[i % 2],
    );
  }
  const ramp = ['#d9b8ff', '#a67ae0', '#7d52b0', '#5a3a8c', '#3c2768'];
  layer.ellipse(MID, cy, r, r * 0.92 * (1 - dying * 0.5), (x, y, u, v) =>
    pick(
      ramp,
      1.6 +
        u +
        v * 1.4 +
        (Math.abs(Math.sin(u * 5)) < 0.2 ? 0.9 : 0) +
        (fractalNoise(x / 4, y / 4) - 0.5),
    ),
  );
  if (frame > 9) return;
  const y = Math.round(cy - 2);
  eyes(layer, y, 6, frame === 5 ? '#ffffff' : SAP[1]);
  const mouth = frame === 6 ? 5 : frame === 5 ? 1.6 : 2.6;
  layer.ellipse(MID, cy + 6, mouth, mouth * 0.9, frame === 6 ? SAP[2] : INK);
  layer.stroke(
    bezier([MID - 7, y - 4], [MID - 5, y - 4], [MID - 4, y - 3], [MID - 3, y - 2]),
    () => 0.9,
    INK,
  );
  layer.stroke(
    bezier([MID + 7, y - 4], [MID + 5, y - 4], [MID + 4, y - 3], [MID + 3, y - 2]),
    () => 0.9,
    INK,
  );
}

export const CREATURES = { cravo: () => sheet(cravo), espinheiro: () => sheet(espinheiro) };
