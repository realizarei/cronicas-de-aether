import { bezier } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { pick } from '../roots/props.mjs';
import { line, sheet } from '../sheet.mjs';
import { LINE, MASK, SHADE, WINE } from './palette.mjs';

export const FRAME = { width: 196, height: 175, count: 10 };
const MID = 116;
const FLOOR = 200;

/**
 * 0-1 parado, 2-3 valsando, 4 florete ao alto, 5 estocada, 6 capa aberta, 7 roubando, 8 de joelhos, 9 ferido.
 * `wing` é quanto a capa abre.
 */
const POSES = [
  { y: 0, lean: 0, left: [-30, 104], right: [34, 104], sword: [0.5, 62], wing: 0.3 },
  { y: 2, lean: 0, left: [-30, 106], right: [34, 106], sword: [0.5, 62], wing: 0.36 },
  { y: 0, lean: 6, step: 9, left: [-50, 72], right: [40, 88], sword: [-0.7, 62], wing: 0.6 },
  { y: 1, lean: -6, step: -9, left: [-42, 86], right: [50, 70], sword: [-1.1, 62], wing: 0.6 },
  { y: -3, lean: -4, left: [-34, 100], right: [28, 28], sword: [-1.9, 66], wing: 0.5 },
  { y: 10, lean: 16, step: 20, left: [-52, 82], right: [66, 84], sword: [0.02, 58], wing: 0.7 },
  { y: -2, lean: 0, left: [-84, 58], right: [84, 58], sword: null, wing: 1.25 },
  { y: 1, lean: 8, left: [-26, 104], right: [58, 32], sword: null, wing: 0.45, grab: 1 },
  { y: 46, lean: 12, left: [-28, 172], right: [44, 170], sword: null, wing: 0.25, down: 1 },
  { y: 4, lean: -15, left: [-46, 84], right: [38, 78], sword: null, wing: 0.55, hurt: 1 },
];

function face(layer, x, y, size, tone = 0) {
  layer.ellipse(x, y, size, size * 1.25, (_x, _y, u, v) => pick(MASK, 0.9 + tone + u + v * 0.6));
  for (const s of [-1, 1])
    layer.ellipse(x + s * size * 0.42, y - size * 0.1, size * 0.26, size * 0.2, LINE);
  layer.ellipse(x, y + size * 0.62, size * 0.24, size * 0.16, WINE[2]);
}

function hand(layer, [x, y], dir, spread) {
  for (let i = 0; i < 4; i++) {
    const a = dir + (i - 1.5) * spread;
    const long = 16 - Math.abs(i - 1.4) * 2.4;
    line(
      layer,
      [x, y],
      [x + Math.cos(a) * long, y + Math.sin(a) * long],
      (t) => 2.1 - t * 1.4,
      (t) => pick(MASK, 0.6 + t * 1.6),
    );
  }
  layer.ellipse(x, y, 4.6, 4.6, (_x, _y, u, v) => pick(MASK, 1 + u + v));
}

function draw(layer, frame) {
  const p = POSES[frame];
  const neck = [MID + p.lean, 58 + p.y];
  const hips = [MID + p.lean * 0.3, Math.min(FLOOR - 18, 116 + p.y * 0.8)];
  // A capa: duas asas forradas de vinho, com o rosto de quem ele perdeu.
  for (const s of [-1, 1]) {
    const wide = 34 + p.wing * 58;
    const tip = [neck[0] + s * wide, neck[1] + 34 - p.wing * 26];
    const hem = [];
    for (let i = 0; i <= 5; i++) {
      const t = i / 5;
      hem.push([
        tip[0] + (hips[0] + s * 10 - tip[0]) * t + s * 6,
        tip[1] + 44 + (FLOOR - 6 - tip[1] - 44) * Math.min(1, t * 1.7) - (i % 2 ? 0 : 11),
      ]);
    }
    layer.polygon(
      [
        [neck[0] + s * 6, neck[1] + 4],
        [neck[0] + s * 24, neck[1] - 2],
        tip,
        ...hem,
        [hips[0], hips[1]],
      ],
      (x, y) => {
        const a = Math.atan2(y - neck[1], (x - neck[0]) * s);
        const rib = Math.abs(((a * 5.4) % 1) - 0.5);
        if (rib > 0.46) return WINE[4];
        const near = Math.abs(x - tip[0]) < 5;
        return near
          ? SHADE[3]
          : pick(
              WINE,
              1.9 + rib * 1.4 + (fractalNoise(x / 7, y / 9) - 0.5) * 1.6 + (y - neck[1]) / 90,
            );
      },
    );
    if (p.wing > 0.42)
      for (const [far, high] of [
        [0.44, 34],
        [0.72, 46],
        [0.5, 70],
      ])
        face(layer, neck[0] + s * wide * far, neck[1] + high, 5.4 + p.wing, 0.7);
  }
  // Pernas finas, de meia e sapato de baile.
  for (const [s, move] of [
    [-1, p.step ?? 0],
    [1, -(p.step ?? 0)],
  ]) {
    const foot = [hips[0] + s * (p.down ? 26 : 9) - move * (frame === 5 ? 1.6 : 1), FLOOR - 4];
    const knee = [(hips[0] + s * 7 + foot[0]) / 2 + s * 3, (hips[1] + foot[1]) / 2];
    line(layer, [hips[0] + s * 6, hips[1]], knee, 6, (_t, u) => pick(SHADE, 3 + u * 1.3));
    line(
      layer,
      knee,
      foot,
      (t) => 5 - t * 2,
      (_t, u) => pick(MASK, 1.7 + u * 1.3),
    );
    layer.ellipse(foot[0] + 4, foot[1], 9, 4, (_x, _y, u, v) => pick(WINE, 2.4 + u + v));
  }
  // Casaca, com botões de osso e abas compridas.
  layer.polygon(
    [
      [neck[0] - 9, neck[1]],
      [neck[0] + 9, neck[1]],
      [neck[0] + 25, neck[1] + 8],
      [neck[0] + 17, neck[1] + 32],
      [hips[0] + 13, hips[1] - 6],
      [hips[0] + 25, Math.min(FLOOR - 8, hips[1] + 50)],
      [hips[0] + 11, Math.min(FLOOR - 14, hips[1] + 34)],
      [hips[0], hips[1] + 8],
      [hips[0] - 11, Math.min(FLOOR - 14, hips[1] + 34)],
      [hips[0] - 25, Math.min(FLOOR - 8, hips[1] + 50)],
      [hips[0] - 13, hips[1] - 6],
      [neck[0] - 17, neck[1] + 32],
      [neck[0] - 25, neck[1] + 8],
    ],
    (x, y) => {
      const u = x - neck[0] - ((y - neck[1]) / (hips[1] - neck[1] || 1)) * (hips[0] - neck[0]);
      if (Math.abs(Math.abs(u) - 10) < 0.9 && y < hips[1]) return MASK[2];
      return pick(
        SHADE,
        2 + u / 15 + Math.sin(y / 6 + u / 3) * 0.3 + (fractalNoise(x / 5, y / 7) - 0.5) * 1.2,
      );
    },
  );
  for (let i = 0; i < 5; i++) {
    const t = i / 5;
    const [x, y] = [neck[0] + (hips[0] - neck[0]) * t, neck[1] + 18 + (hips[1] - neck[1] - 22) * t];
    for (const s of [-1, 1]) layer.ellipse(x + s * 5, y, 1.5, 1.5, MASK[0]);
  }
  // Babado e o rubi.
  for (let i = 0; i < 4; i++)
    layer.ellipse(
      neck[0] + (i % 2 ? 1.5 : -1.5),
      neck[1] + 4 + i * 4,
      7 - i,
      3.4,
      MASK[i % 2 ? 1 : 0],
    );
  layer.ellipse(neck[0], neck[1] + 2, 3, 3, WINE[1]);
  layer.ellipse(neck[0] - 0.8, neck[1] + 1.2, 1, 1, WINE[0]);
  // Gola alta em ponta.
  for (const s of [-1, 1])
    layer.polygon(
      [
        [neck[0] + s * 4, neck[1] + 6],
        [neck[0] + s * 22, neck[1] + 9],
        [neck[0] + s * 30, neck[1] - 26],
        [neck[0] + s * 13, neck[1] - 7],
      ],
      (x, y) =>
        pick(
          s * (x - neck[0]) > 21 + (y - neck[1]) * -0.1 ? SHADE : WINE,
          1.8 + (y - neck[1] + 26) / 30,
        ),
    );
  for (const [s, to] of [
    [-1, p.left],
    [1, p.right],
  ]) {
    const from = [neck[0] + s * 21, neck[1] + 13];
    const at = [MID + to[0], to[1]];
    const elbow = [(from[0] + at[0]) / 2 + s * 10, (from[1] + at[1]) / 2 + 8];
    layer.stroke(
      bezier(from, elbow, elbow, at),
      (t) => 7 - t * 2,
      (t, u) => (t > 0.78 ? pick(MASK, 0.6 + ((t * 40) % 2)) : pick(SHADE, 1.6 + u * 1.3)),
    );
    layer.ellipse(from[0], from[1] - 3, 8.4, 6, (_x, _y, u, v) => pick(WINE, 1.7 + u + v));
    if (s > 0 && p.sword) {
      const [angle, long] = p.sword;
      const end = [at[0] + Math.cos(angle) * long, at[1] + Math.sin(angle) * long];
      line(
        layer,
        at,
        end,
        (t) => 1.7 - t * 1.1,
        (_t, u) => (u < 0 ? MASK[0] : MASK[2]),
      );
      layer.ellipse(at[0] + Math.cos(angle) * 4, at[1] + Math.sin(angle) * 4, 5.4, 5.4, WINE[2]);
    }
    const dir = p.grab && s > 0 ? -1.1 : p.wing > 1 ? (s > 0 ? -0.2 : Math.PI + 0.2) : Math.PI / 2;
    hand(layer, at, dir, p.grab || p.wing > 1 ? 0.46 : 0.2);
  }
  head(layer, neck[0] + p.lean * 0.25, neck[1] - 20 + (p.down ? 6 : 0), p);
}

/** Metade rosto, metade máscara. A máscara sorri. */
function head(layer, x, y, p) {
  // Cabelo prateado comprido, preso atrás.
  layer.stroke(
    bezier([x - 8, y - 6], [x - 22, y + 10], [x - 18, y + 30], [x - 27, y + 48]),
    (t) => 7 - t * 5,
    (_t, u) => pick(MASK, 1.7 + u * 1.3),
  );
  layer.ellipse(x, y - 4, 15, 17, (px, _y, u) =>
    pick(MASK, 2 + u + (Math.floor(px) % 4 === 0 ? 0.8 : 0)),
  );
  for (const s of [-1, 1])
    layer.polygon(
      [
        [x + s * 11, y - 4],
        [x + s * 25, y - 12],
        [x + s * 12, y + 5],
      ],
      (px) => pick(MASK, 1.7 + (s * (px - x) - 11) / 14),
    );
  layer.ellipse(x, y + 1, 11.6, 16, (_x, _y, u, v) => pick(MASK, 1.2 + u * 0.9 + v * 0.8));
  layer.polygon(
    [
      [x - 12, y - 6],
      [x - 10, y - 17],
      [x, y - 21],
      [x + 10, y - 17],
      [x + 12, y - 6],
      [x + 5, y - 11],
      [x, y - 7],
      [x - 5, y - 11],
    ],
    (px) => pick(MASK, 1.5 + (Math.floor(px - x) % 3 === 0 ? 1.2 : 0) + (px - x) / 18),
  );
  // O lado de verdade: olho vermelho, olheira e um canino.
  layer.ellipse(x - 5, y, 3.6, p.hurt ? 3 : 2.2, LINE);
  layer.ellipse(x - 4.6, y + 0.2, 1.5, 1.5, WINE[1]);
  layer.dot(x - 5, y - 0.6, WINE[0]);
  line(layer, [x - 9, y - 5 + (p.down ? 1 : 0)], [x - 2, y - 3 - (p.down ? 2 : 0)], 0.9, MASK[4]);
  line(layer, [x - 8, y + 4], [x - 4, y + 5], 0.7, MASK[3]);
  // A máscara, com ouro velho não: vinho.
  layer.polygon(
    [
      [x + 0.5, y - 12],
      [x + 11, y - 11],
      [x + 14, y - 2],
      [x + 11, y + 9],
      [x + 4, y + 15],
      [x + 0.5, y + 13],
    ],
    (px, py) =>
      Math.abs(px - x - 1) < 0.8 ? WINE[2] : pick(MASK, 0.3 + (px - x) / 13 + (py - y) / 34),
  );
  layer.polygon(
    [
      [x + 3, y - 1],
      [x + 7, y - 4],
      [x + 11, y - 3],
      [x + 7, y + 1.5],
    ],
    LINE,
  );
  line(layer, [x + 3, y - 7], [x + 11, y - 9], 0.9, WINE[2]);
  layer.polygon(
    [
      [x + 7, y + 2],
      [x + 8.6, y + 7],
      [x + 7, y + 9],
      [x + 5.8, y + 6],
    ],
    WINE[2],
  );
  if (p.hurt || p.down) layer.ellipse(x - 2, y + 9, 3.4, p.down ? 1.4 : 3, LINE);
  else line(layer, [x - 7, y + 9], [x, y + 9.6], 0.9, WINE[3]);
  layer.stroke(
    (t) => [x + 1 + t * 8, y + 9.6 - t * t * 3.4],
    () => 0.9,
    WINE[2],
  );
  layer.dot(x - 4, y + 10, MASK[0]);
  layer.dot(x - 4, y + 11, MASK[0]);
  // Coroa partida.
  for (let i = -2; i <= 2; i++) {
    if (i === 1) continue;
    layer.polygon(
      [
        [x + i * 5 - 2.6, y - 15 + Math.abs(i)],
        [x + i * 5, y - 27 + Math.abs(i) * 3],
        [x + i * 5 + 2.6, y - 15 + Math.abs(i)],
      ],
      (px) => pick(SHADE, px < x + i * 5 ? 0.3 : 1.6),
    );
    layer.ellipse(x + i * 5, y - 16 + Math.abs(i), 1.2, 1.2, WINE[1]);
  }
}

export const morvan = () => sheet(FRAME.width, FRAME.height, FRAME.count, draw, LINE, 0, 0.84);
export { face };
