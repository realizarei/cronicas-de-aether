import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { finish, pick } from '../roots/props.mjs';
import { sheet } from '../sea/creatures.mjs';
import { INK } from '../world/palette.mjs';
import { COPPER, GOLD, IRON, LAVA } from './palette.mjs';

const COAL = ['#8a7f92', '#5e5468', '#403848', '#2a2434', '#181420'];
const rock =
  (seed, heat = 0.02, drop = 0) =>
  (x, wet, u, v) => {
    // As rachaduras andam com o corpo, em vez de trocar de lugar a cada quadro.
    const y = wet - drop;
    const vein = Math.abs(fractalNoise(x / 8 + seed, y / 7 + seed) - 0.5);
    return vein < heat
      ? LAVA[vein < heat * 0.45 ? 1 : 3]
      : pick(COAL, 1.5 + u * 1.1 + v * 1.2 + (fractalNoise(x / 5, y / 5 + seed) - 0.5) * 1.4);
  };

/**
 * Carvão. 0-7 correndo, 8-9 sentado abanando, 10-11 abaixado para brincar, 12-13 rosnando, 14 deitado,
 * 15 mordendo, 16-17 em pé.
 */
function hound(layer, frame) {
  const isRun = frame < 8;
  const isSit = frame === 8 || frame === 9;
  const isBow = frame === 10 || frame === 11;
  const isGrowl = frame === 12 || frame === 13;
  const isLying = frame === 14;
  const isBite = frame === 15;
  const t = (frame / 8) * Math.PI * 2;
  // O corpo sobe duas vezes por passada, uma para cada par de patas.
  const hop = isRun ? Math.round(Math.cos(t * 2 + 0.6) * 1.2) : 0;
  const chest = [46, (isLying ? 45 : isBow ? 42 : 33) + hop];
  const hip = [24, (isLying ? 46 : isSit ? 42 : 33) + hop];
  const head = [
    chest[0] + (isSit ? 6 : 13),
    chest[1] - (isLying ? 3 : isGrowl || isBite ? 5 : isBow ? 6 : 14),
  ];
  // Rabo de brasa.
  const wag = isSit
    ? frame === 8
      ? -9
      : 7
    : isBow
      ? frame === 10
        ? -8
        : 8
      : isRun
        ? Math.sin(t + 1) * 4
        : frame === 17
          ? 4
          : 0;
  layer.stroke(
    bezier(
      [hip[0] - 9, hip[1] - 3],
      [hip[0] - 18, hip[1] - 8],
      [hip[0] - 18 + wag * 0.4, hip[1] - 16],
      [hip[0] - 13 + wag, hip[1] - (isLying ? 2 : 24)],
    ),
    (k) => 4 - k * 2,
    (k) => (k > 0.7 ? LAVA[1] : k > 0.5 ? LAVA[3] : COAL[2]),
  );
  const leg = (x, y, [reach, lift], near) => {
    if (isLying) return layer.ellipse(x + 7, 50, 9, 3.4, COAL[near ? 2 : 3]);
    layer.stroke(
      bezier(
        [x, y],
        [x + reach * 0.3 + lift * 0.7, y + 8 - lift * 0.3],
        [x + reach + lift * 0.3, 46 - lift],
        [x + reach, 52 - lift],
      ),
      (k) => 4.6 - k * 1.2,
      (k, u) => (k > 0.86 ? LAVA[3] : pick(COAL, (near ? 1.4 : 2.6) + u)),
    );
  };
  // A pata vai para trás no chão e volta para a frente no ar.
  const step = (rest, phase) =>
    isRun ? [Math.cos(t + phase) * 9, Math.max(0, -Math.sin(t + phase)) * 6] : [rest, 0];
  leg(chest[0] - 1, chest[1] + 5, step(isBow ? 12 : 0, Math.PI), false);
  leg(hip[0] + 1, hip[1] + 5, step(isSit ? 9 : 0, 0.35), false);
  layer.stroke(
    (k) => [
      hip[0] + (chest[0] - hip[0]) * k,
      hip[1] + (chest[1] - hip[1]) * k - Math.sin(k * Math.PI) * 2,
    ],
    (k) => 9 + k * 2,
    (k, u) => rock(2, 0.03)(k * 30, u * 9, 0, u),
  );
  layer.ellipse(chest[0], chest[1] + 1, 11, 11, rock(5, 0.03, hop));
  layer.ellipse(hip[0], hip[1] + 1, 10, 9, rock(9, 0.02, hop));
  leg(chest[0] + 4, chest[1] + 6, step(isBow ? 13 : 0, 0), true);
  leg(hip[0] - 3, hip[1] + 6, step(isSit ? 12 : 0, Math.PI + 0.35), true);
  // Cabeça grande, orelhas em pé e olhos acesos.
  layer.stroke(
    (k) => [
      chest[0] + 4 + (head[0] - chest[0] - 4) * k,
      chest[1] - 5 + (head[1] - chest[1] + 5) * k,
    ],
    () => 7,
    (_k, u) => pick(COAL, 1.8 + u),
  );
  for (const [dx, lean] of [
    [-6, -3],
    [2, 1],
  ])
    layer.polygon(
      [
        [head[0] + dx - 3, head[1] - 5],
        [head[0] + dx + 4, head[1] - 6],
        [head[0] + dx + lean - (isGrowl ? 5 : 0), head[1] - (isGrowl ? 11 : 18)],
      ],
      (x) => COAL[x < head[0] + dx ? 1 : 3],
    );
  layer.ellipse(head[0], head[1], 10, 9, rock(12, 0.02, hop));
  layer.ellipse(head[0] + 9, head[1] + 3, 8, isGrowl || isBite ? 4 : 5, rock(15, 0.01, hop));
  layer.ellipse(head[0] + 16, head[1] + 1, 2.4, 2, INK);
  if (isGrowl || isBite) {
    layer.ellipse(head[0] + 9, head[1] + 8, 7, 3, LAVA[4]);
    for (let i = 0; i < 4; i++)
      layer.polygon(
        [
          [head[0] + 4 + i * 3.4, head[1] + 5],
          [head[0] + 7 + i * 3.4, head[1] + 5],
          [head[0] + 5.6 + i * 3.4, head[1] + 9],
        ],
        '#fff6dc',
      );
  } else if (isSit || isBow) layer.ellipse(head[0] + 12, head[1] + 10, 2.8, 4.6, '#ff7a6a');
  layer.ellipse(head[0] + 3, head[1] - 2, 2.6, isGrowl ? 1.6 : 2.6, LAVA[isGrowl ? 2 : 0]);
  layer.set(Math.round(head[0] + 3), Math.round(head[1] - 2), isGrowl ? LAVA[0] : INK);
  // Coleira velha, com uma plaquinha.
  layer.stroke(
    (k) => [chest[0] + 2 + k * 9, chest[1] - 9 + k * 7],
    () => 2,
    COPPER[2],
  );
  layer.ellipse(chest[0] + 11, chest[1], 2.6, 3, GOLD[1]);
}

/** O corpo de metal derretido. 0-1 respira, 2 levanta, 3 bate. */
function slag(layer, frame) {
  const up = frame === 1 ? 3 : frame === 2 ? -8 : frame === 3 ? 10 : 0;
  const molten = (seed) => (x, y, u, v) => {
    const vein = fractalNoise(x / 14 + seed, y / 12);
    return vein > 0.6
      ? pick(LAVA, 1 + (0.8 - vein) * 9)
      : pick(
          ['#8a7480', '#5e4a5c', '#403246', '#2a2032', '#181220'],
          1.2 + u * 1.2 + v * 1.1 + (vein - 0.4) * 2,
        );
  };
  for (const side of [-1, 1]) {
    const to =
      frame === 2
        ? [90 + side * 62, 34]
        : frame === 3
          ? [90 + side * 44, 142]
          : [90 + side * 66, 122 + up];
    layer.stroke(
      bezier(
        [90 + side * 34, 74 + up],
        [90 + side * 74, 66 + up],
        [to[0] + side * 8, to[1] - 26],
        to,
      ),
      (t) => 17 - t * 3,
      (t, u) => molten(3)(t * 60, u * 12, u, t - 0.4),
    );
    layer.ellipse(to[0], to[1], 17, 15, molten(7));
  }
  for (const side of [-1, 1])
    layer.stroke(
      (t) => [90 + side * (18 + t * 7), 118 + up * 0.5 + t * 40],
      (t) => 15 - t * 2,
      (t, u) => molten(11)(t * 40, u * 12, u, 0),
    );
  layer.ellipse(90, 92 + up, 46, 44, molten(1));
  layer.ellipse(90, 94 + up, 17, 18, (x, y, u, v) =>
    pick(LAVA, Math.hypot(u, v) * 3 + fractalNoise(x / 5, y / 5) - 0.3),
  );
  layer.ellipse(90, 44 + up, 22, 20, molten(4));
  for (const side of [-1, 1]) layer.ellipse(90 + side * 8, 43 + up, 4.6, 3.4, LAVA[0]);
  for (let i = 0; i < 6; i++)
    layer.polygon(
      [
        [79 + i * 4, 54 + up],
        [83 + i * 4, 54 + up],
        [81 + i * 4, 61 + up],
      ],
      LAVA[1],
    );
  for (const [dx, tall] of [
    [-14, 15],
    [-5, 21],
    [5, 21],
    [14, 15],
  ])
    layer.polygon(
      [
        [90 + dx - 4, 28 + up],
        [90 + dx + 4, 28 + up],
        [90 + dx, 28 + up - tall],
      ],
      (x) => pick(GOLD, 1 + (x - 86 - dx) / 4),
    );
}

/** Sem armadura, sobra pouco. 0-3 corre, 4 investe, 5-6 preso, 7 no fim. */
function cinder(layer, frame) {
  const t = (frame / 4) * Math.PI * 2;
  const held = frame === 5 || frame === 6;
  const [cx, cy] = [28, frame === 7 ? 50 : 36 + (frame < 4 ? Math.sin(t) * 2 : 0)];
  const lean = frame === 4 ? 9 : held ? (frame === 5 ? -4 : 4) : 0;
  for (const [dx, tall, wide, tone] of [
    [-9, 26, 7, 4],
    [9, 28, 7, 4],
    [0, 38, 12, 3],
    [-4, 28, 8, 2],
    [4, 24, 7, 1],
  ])
    layer.stroke(
      (k) => [
        cx + dx + lean * k + Math.sin(k * 4 + t + dx) * 4 * k,
        cy + 13 - k * (frame === 7 ? tall * 0.35 : tall),
      ],
      (k) => wide * (1 - k) ** 0.6,
      LAVA[tone],
    );
  if (frame !== 7)
    for (const side of [-1, 1])
      layer.stroke(
        (k) => [
          cx + side * (5 + k * 3) + (frame < 4 ? Math.sin(t + side) * 5 * k : 0),
          cy + 11 + k * 12,
        ],
        (k) => 3.4 - k * 1.4,
        LAVA[3],
      );
  for (const side of [-1, 1])
    layer.ellipse(cx + side * 4 + lean * 0.3, cy + 2, 2.2, held ? 3.6 : 2.6, INK);
  layer.ellipse(cx + lean * 0.3, cy + 9, held ? 3 : 2, held ? 3 : 1.2, INK);
}

const worn = (base) => (x, y) =>
  pick(
    IRON,
    base +
      (fractalNoise(x / 8, y / 7) - 0.5) * 1.8 +
      (Math.abs(fractalNoise(x / 10, y / 9) - 0.5) < 0.02 ? -1.4 : 0),
  );
function shield() {
  const layer = new Layer(64, 76);
  layer.polygon(
    [
      [6, 8],
      [32, 2],
      [58, 8],
      [56, 44],
      [32, 74],
      [8, 44],
    ],
    worn(1.8),
  );
  layer.polygon(
    [
      [12, 14],
      [32, 9],
      [52, 14],
      [50, 42],
      [32, 65],
      [14, 42],
    ],
    (x, y) =>
      Math.abs(x - 32) < 3 || Math.abs(y - 32) < 3 ? GOLD[1] : pick(COPPER, 1.8 + (x - 12) / 26),
  );
  return finish(layer);
}
function lance() {
  const layer = new Layer(146, 26);
  layer.stroke(
    (t) => [4 + t * 104, 13],
    () => 3,
    (_t, u) => pick(COPPER, 1.8 + u),
  );
  layer.polygon(
    [
      [104, 4],
      [142, 13],
      [104, 22],
      [110, 13],
    ],
    (_x, y) => IRON[y < 13 ? 0 : 2],
  );
  layer.ellipse(100, 13, 5, 9, GOLD[2]);
  return finish(layer);
}
function helm() {
  const layer = new Layer(62, 62);
  for (const side of [-1, 1])
    layer.stroke(
      bezier([31 + side * 17, 26], [31 + side * 30, 24], [31 + side * 30, 8], [31 + side * 23, 3]),
      (t) => 5 - t * 4,
      (t) => (t > 0.6 ? '#fff6dc' : '#c9b098'),
    );
  layer.ellipse(31, 34, 22, 25, worn(1.6));
  layer.polygon(
    [
      [11, 32],
      [51, 32],
      [49, 38],
      [13, 38],
    ],
    INK,
  );
  layer.polygon(
    [
      [29, 32],
      [33, 32],
      [33, 57],
      [29, 57],
    ],
    INK,
  );
  layer.stroke(
    (t) => [31, 11 + t * 18],
    () => 3,
    GOLD[1],
  );
  return finish(layer);
}
function plateBody() {
  const layer = new Layer(104, 84, { side: 8 });
  layer.polygon(
    [
      [8, 10],
      [36, 4],
      [52, 14],
      [68, 4],
      [96, 10],
      [88, 58],
      [66, 82],
      [38, 82],
      [16, 58],
    ],
    worn(1.8),
  );
  layer.stroke(
    (t) => [52, 14 + t * 64],
    () => 2,
    GOLD[2],
  );
  for (const side of [-1, 1])
    layer.ellipse(52 + side * 40, 16, 14, 12, (_x, _y, u, v) => pick(COPPER, 1.2 + u + v));
  layer.ellipse(52, 36, 8, 8, GOLD[1]).ellipse(52, 36, 4, 4, LAVA[3]);
  return finish(layer);
}
function gauntlet() {
  const layer = new Layer(52, 54);
  layer.polygon(
    [
      [8, 2],
      [44, 2],
      [40, 26],
      [12, 26],
    ],
    worn(2),
  );
  layer.ellipse(26, 36, 20, 16, worn(1.6));
  for (let i = 0; i < 4; i++)
    layer.ellipse(11 + i * 10, 45, 5.4, 6, (_x, _y, u, v) => pick(IRON, 1.4 + u + v));
  layer.polygon(
    [
      [8, 20],
      [44, 20],
      [43, 26],
      [9, 26],
    ],
    GOLD[2],
  );
  return finish(layer);
}

export const BEAST_ART = {
  hound: () => sheet(78, 58, 18, hound),
  slag: () => sheet(180, 170, 4, slag),
  cinder: () => sheet(56, 64, 8, cinder),
  'piece-escudo': shield,
  'piece-lanca': lance,
  'piece-elmo': helm,
  'piece-peito': plateBody,
  'piece-manopla': gauntlet,
};
