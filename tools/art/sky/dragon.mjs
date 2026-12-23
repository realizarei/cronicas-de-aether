import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { finish, pick } from '../roots/props.mjs';
import { sheet } from '../sea/creatures.mjs';
import { INK } from '../world/palette.mjs';
import { BOLT, ROCK, SCALE, TURF } from './palette.mjs';

const hide =
  (base, seed = 0) =>
  (x, y, u = 0, v = 0) => {
    const vein = Math.abs(fractalNoise(x / 13 + seed, y / 11 + seed) - 0.5);
    // Escamas: meias-luas em fileiras desencontradas.
    const row = Math.floor(y / 5);
    const [sx, sy] = [((x + (row % 2) * 4) % 8) - 4, y - row * 5];
    const rim = Math.abs(Math.hypot(sx, sy) - 4) < 0.7;
    return vein < 0.012
      ? BOLT[1]
      : pick(SCALE, base + 0.7 + u * 0.8 + v * 1.4 + (rim ? 1.2 : 0) - (sy < 2 && !rim ? 0.4 : 0));
  };

/** Cabeça virada para a direita. 0 fechada, 1 aberta, 2 carregando o raio, 3 tonto, 4 manso. */
function head(layer, frame) {
  const open = [2, 20, 13, 9, 1][frame];
  const isCalm = frame === 4;
  // Crina de nuvem elétrica.
  for (const [i, [x, y, long]] of [
    [44, 30, 34],
    [36, 44, 38],
    [34, 60, 34],
    [40, 76, 28],
    [56, 22, 26],
  ].entries())
    layer.stroke(
      bezier(
        [x + 12, y],
        [x - long * 0.3, y - 9 + i * 2],
        [x - long * 0.7, y + 3],
        [x - long, y - 5 + i * 4],
      ),
      (t) => 9 * (1 - t) ** 0.7,
      (t, u) =>
        ['#ffffff', '#d8e4f4', '#a8b8dc', '#7486b8'][Math.min(3, Math.floor(1 + t * 1.6 + u))],
    );
  // Queixo.
  layer.polygon(
    [
      [52, 66],
      [118, 62 + open],
      [132, 58 + open],
      [122, 74 + open],
      [84, 86 + open * 0.6],
      [52, 84],
    ],
    hide(2.4, 5),
  );
  if (open > 5) {
    layer.polygon(
      [
        [70, 58],
        [128, 50],
        [118, 64 + open],
        [74, 72 + open * 0.4],
      ],
      frame === 2 ? BOLT[1] : '#4c2450',
    );
    layer.ellipse(94, 62 + open * 0.6, 17, 5, frame === 2 ? BOLT[2] : '#c05a78');
  }
  layer.ellipse(58, 56, 27, 27, hide(1.7));
  layer.polygon(
    [
      [58, 30],
      [86, 32],
      [122, 40],
      [138, 50],
      [132, 60],
      [96, 63],
      [62, 74],
    ],
    hide(1.3, 2),
  );
  for (let i = 0; i < 6; i++) {
    const x = 84 + i * 9;
    layer.polygon(
      [
        [x, 58 - i * 0.4],
        [x + 6, 57 - i * 0.4],
        [x + 3, 68 + (i === 4 ? 5 : 0)],
      ],
      '#fff6e4',
    );
    if (open > 5)
      layer.polygon(
        [
          [x - 2, 68 + open - i],
          [x + 4, 67 + open - i],
          [x + 1, 59 + open - i],
        ],
        '#e4dcd8',
      );
  }
  for (let i = 0; i < 4; i++)
    layer.polygon(
      [
        [92 + i * 9, 38 + i * 2.4],
        [90 + i * 9, 27 + i * 3.4],
        [99 + i * 9, 40 + i * 2.4],
      ],
      BOLT[i % 2 ? 2 : 3],
    );
  // Chifres em forma de raio.
  for (const [x, y, k] of [
    [62, 32, 1],
    [48, 34, 0.8],
  ])
    layer.polygon(
      [
        [x, y],
        [x - 8 * k, y - 14 * k],
        [x - 3 * k, y - 15 * k],
        [x - 18 * k, y - 31 * k],
        [x + 5 * k, y - 18 * k],
        [x + 1 * k, y - 16 * k],
        [x + 11 * k, y + 1],
      ],
      (px, py) => BOLT[py < y - 20 ? 0 : px < x - 2 ? 2 : 1],
    );
  if (!isCalm && frame !== 3) layer.ellipse(82, 45, 11, 8, BOLT[3]);
  layer.ellipse(82, 45, 8, isCalm ? 7 : 5.4, INK);
  layer.ellipse(83, 45, 6, isCalm ? 5.6 : 4, frame === 3 ? SCALE[1] : isCalm ? '#ffe27a' : BOLT[1]);
  layer.ellipse(84, 45, isCalm ? 3 : 1.2, isCalm ? 4 : 4, INK);
  if (!isCalm)
    layer.stroke(
      (t) => [72 + t * 22, 35 + t * 6],
      () => 3.4,
      SCALE[5],
    );
  layer.ellipse(130, 48, 2.4, 1.8, INK);
  layer.stroke(bezier([124, 58], [140, 66], [132, 82], [148, 88]), (t) => 1.8 - t, BOLT[2]);
}

/** Gomo do corpo. O 1 tem as cicatrizes de onde seriam as asas. */
function coil(layer, frame) {
  layer.ellipse(24, 26, 21, 20, hide(1.6, 7 + frame));
  layer.ellipse(24, 38, 15, 8, (x) =>
    pick(['#f0e4d8', '#c8b4c0', '#94829c'], 0.6 + (x % 6 < 1 ? 1 : 0)),
  );
  layer.polygon(
    [
      [15, 10],
      [24, -1 + frame],
      [33, 10],
    ],
    BOLT[2],
  );
  if (frame !== 1) return;
  for (const [x, lean] of [
    [15, 3],
    [31, -3],
  ])
    layer.stroke(
      (t) => [x + lean * t, 17 + t * 14],
      () => 2.6,
      (t) => ['#ffd0d8', '#c06a80'][t > 0.5 ? 1 : 0],
    );
}

function tail() {
  const layer = new Layer(66, 44);
  layer.polygon(
    [
      [64, 14],
      [64, 32],
      [26, 28],
      [2, 40],
      [14, 24],
      [0, 6],
      [28, 18],
    ],
    hide(1.8, 4),
  );
  for (const y of [8, 36])
    layer.stroke(
      (t) => [26 - t * 24, 22 + (y - 22) * t],
      (t) => 2 - t,
      BOLT[1],
    );
  return finish(layer);
}

/** Pedaço de ilha: os que têm capim aguentam um pé. */
const chunk = (size, seed, isFirm) => () => {
  const layer = new Layer(size * 2 + 8, size * 2 + 8);
  const c = size + 4;
  layer.ellipse(c, c, size, size * (isFirm ? 0.72 : 0.9), (x, y, u, v) =>
    Math.hypot(u, v) > 0.72 + fractalNoise(x / 7 + seed, y / 7) * 0.42
      ? null
      : pick(
          ROCK,
          (isFirm ? 1.8 : 3) + u + v * 1.4 + (fractalNoise(x / 6, y / 6 + seed) - 0.5) * 2,
        ),
  );
  if (isFirm)
    layer.ellipse(c, c - size * 0.3, size * 0.86, size * 0.3, (x, y) =>
      pick(TURF, 0.9 + (fractalNoise(x / 6, y / 4) - 0.5) * 2),
    );
  return finish(layer);
};

function shard() {
  const layer = new Layer(24, 34);
  layer.polygon(
    [
      [12, 2],
      [21, 14],
      [13, 32],
      [3, 15],
    ],
    (x, y) => ['#ffffff', '#c9fff8', '#6ef3e0', '#35a8b8'][Math.min(3, Math.floor((x + y) / 13))],
  );
  return finish(layer);
}

export const DRAGON_ART = {
  dragon: () => sheet(152, 112, 5, head),
  coil: () => sheet(48, 50, 3, coil),
  tail,
  firm: chunk(34, 3, true),
  rock: chunk(17, 8, false),
  'rock-big': chunk(25, 14, false),
  shard,
};
