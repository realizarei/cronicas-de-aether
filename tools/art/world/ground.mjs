import { createRandom, dither, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { DIRT, GOLD, STONE, shaded, WATER } from './palette.mjs';

const TAU = Math.PI * 2;
/** Fica verdadeiro ao descer por `middle`, com uma transição pontilhada em vez de um corte. */
const below = (x, y, middle) => (y - middle) / 16 + 0.5 > dither(x, y);

// Meia largura da sombra de cada coisa no chão.
const SHADOWS = {
  'tree-round': 17,
  'tree-pine': 13,
  'tree-blossom': 17,
  bush: 11,
  fountain: 34,
  well: 15,
  stall: 34,
  lamp: 5,
  barrel: 7,
  crate: 8,
  anvil: 9,
  dummy: 8,
  'dark-oak': 17,
  'teal-oak': 17,
  'dark-pine': 13,
  rock: 12,
  stump: 10,
  log: 19,
  mushroom: 9,
  'mushroom-small': 6,
  fern: 9,
  signpost: 6,
};

function distanceToPath(paths, x, y) {
  let best = Infinity;
  for (const { width, points } of paths) {
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1];
      const [bx, by] = points[i];
      const k = Math.max(
        0,
        Math.min(
          1,
          ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2),
        ),
      );
      best = Math.min(best, Math.hypot(x - ax - (bx - ax) * k, y - ay - (by - ay) * k) - width / 2);
    }
  }
  return best;
}

const reach = (x, y, area, grow = 0) =>
  Math.hypot((x - area.x) / (area.rx + grow), (y - area.y) / (area.ry + grow));

function plazaColor(plaza, grass, x, y) {
  const r = reach(x, y, plaza);
  if (r > 1) return null;
  if (r > 0.955) return !below(x, y, plaza.y) ? STONE[1] : STONE[3];
  if (r > 0.86 && r < 0.885) return GOLD[!below(x, y, plaza.y) ? 2 : 1];
  const ring = Math.floor(r * 7);
  const angle = Math.atan2((y - plaza.y) / plaza.ry, (x - plaza.x) / plaza.rx) + Math.PI;
  const count = 6 + ring * 5;
  const position = (angle / TAU) * count + ring * 0.4;
  const along = (position - Math.floor(position)) * ((TAU / count) * r * plaza.rx * 0.8);
  const across = (r * 7 - ring) * (plaza.ry / 7) * (0.8 + Math.abs(Math.cos(angle)) * 0.7);
  if (along < 1.1 || across < 1.1) return STONE[4];
  const tone = fractalNoise(Math.floor(position) * 6.1 + 9, ring * 7.7);
  if (along < 2.2 || across < 2.2) return STONE[1];
  if (fractalNoise(x / 7, y / 5) < 0.24) return grass[3];
  return STONE[tone > 0.6 ? 1 : tone > 0.36 ? 2 : 3 - (dither(x, y) > 0.5 ? 1 : 0)];
}

function pondColor(pond, x, y) {
  const wobble = (fractalNoise(x / 16, y / 12) - 0.5) * 0.16;
  const r = reach(x, y, pond) + wobble;
  if (r > 1.12) return null;
  if (r > 1) return !below(x, y, pond.y) ? DIRT[3] : DIRT[1];
  if (r > 0.94) return !below(x, y, pond.y) ? WATER[4] : WATER[0];
  const ripple = Math.sin(y * 0.9 + Math.sin(x / 9) * 2) > 0.93 && fractalNoise(x / 8, y / 3) > 0.5;
  if (ripple) return WATER[0];
  return rampColor(WATER, 1.2 + (1 - r) * 2.6 + (fractalNoise(x / 20, y / 9) - 0.5), x, y);
}

/** Pinta o chão de um mapa. `things` são as coisas que fazem sombra; `houses`, as que fazem sombra de casa. */
export function drawGround({ plan, paths, things, houses = [], grass, petals }) {
  const { width: W, height: H, plaza, pond } = plan;
  const canvas = new Canvas(W, H);
  const colors = new Array(W * H);
  const random = createRandom(21);
  const isGrass = new Uint8Array(W * H);

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const index = y * W + x;
      let color = (plaza && plazaColor(plaza, grass, x, y)) ?? (pond && pondColor(pond, x, y));
      if (!color) {
        const edge = distanceToPath(paths, x, y) + (fractalNoise(x / 9, y / 9) - 0.5) * 13;
        if (edge < 0) {
          const pebble = fractalNoise(x / 2.6, y / 2.2);
          color =
            edge > -2
              ? DIRT[3]
              : pebble > 0.77
                ? DIRT[0]
                : pebble < 0.2
                  ? DIRT[2]
                  : rampColor(
                      [DIRT[0], DIRT[1], DIRT[1], DIRT[2]],
                      0.6 + fractalNoise(x / 22, y / 15) * 2.2,
                      x,
                      y,
                    );
        } else {
          isGrass[index] = 1;
          const light = fractalNoise(x / 60, y / 48) * 3.4 + fractalNoise(x / 12, y / 10) * 0.9;
          color = rampColor(grass, 3.4 - light + (edge < 4 ? 0.6 : 0), x, y);
        }
      }
      colors[index] = color;
    }
  }

  const plant = (x, y, cells) => {
    for (const [dx, dy, color] of cells) {
      const index = (y + dy) * W + x + dx;
      if (x + dx >= 0 && x + dx < W && isGrass[index]) colors[index] = color;
    }
  };
  // Tufos de capim e flores em canteiros naturais.
  for (let i = 0; i < W * H * 0.0068; i++) {
    const x = Math.floor(random() * W);
    const y = 4 + Math.floor(random() * (H - 6));
    const light = random() > 0.45;
    plant(
      x,
      y,
      light
        ? [
            [0, 0, grass[1]],
            [0, -1, grass[0]],
            [2, 0, grass[1]],
            [1, 1, grass[3]],
          ]
        : [
            [0, 0, grass[4]],
            [-1, -1, grass[3]],
            [1, -1, grass[3]],
            [1, 0, grass[4]],
          ],
    );
  }
  for (let i = 0; i < W * H * 0.0047; i++) {
    const x = Math.floor(random() * W);
    const y = 4 + Math.floor(random() * (H - 6));
    if (fractalNoise(x / 34 + 40, y / 30) < 0.52) continue;
    const petal = petals[Math.floor(fractalNoise(x / 45, y / 45 + 20) * 9) % petals.length];
    plant(x, y, [
      [-1, 0, petal],
      [1, 0, petal],
      [0, -1, petal],
      [0, 1, petal],
      [0, 0, petal === '#ffd166' ? '#ff9a3d' : '#ffe27a'],
      [0, 2, grass[4]],
    ]);
  }

  // Sombras longas de amanhecer, já pintadas no chão.
  const shade = new Uint8Array(W * H);
  const cast = (cx, cy, rx, ry) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const r = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (r < 0.86 || (r < 1 && dither(x, y) > 0.5)) shade[y * W + x] = 1;
      }
  };
  for (const { kind, x, y } of [...things, ...houses]) {
    const half = SHADOWS[kind];
    if (half) cast(x + half * 0.35, y, half * 1.15, Math.max(3, half * 0.42));
  }
  for (const { x, y } of houses) {
    for (let dy = -44; dy < 5; dy++)
      for (let dx = -50; dx < 66 + dy * 0.1; dx++) shade[(y + dy) * W + x + dx] = 1;
  }
  for (let i = 0; i < colors.length; i++)
    canvas.set(i % W, Math.floor(i / W), shade[i] ? shaded(colors[i]) : colors[i]);

  // Vitórias-régias.
  const lilies = [
    [-24, -10, true],
    [-10, 14, false],
    [24, -12, false],
    [30, 8, true],
  ];
  for (const [ox, oy, flower] of pond ? lilies : []) {
    const [x, y] = [pond.x + ox, pond.y + oy];
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -4; dx <= 4; dx++)
        if ((dx / 4.4) ** 2 + (dy / 2.4) ** 2 < 1 && !(dx > 1 && dy === 0))
          canvas.set(x + dx, y + dy, dy < 0 ? '#8fce7a' : '#4f9a63');
    if (flower)
      for (const [dx, dy, c] of [
        [-1, -1, '#ffd6e8'],
        [0, -2, '#ffffff'],
        [1, -1, '#ff9fc4'],
        [0, -1, '#ffe27a'],
      ])
        canvas.set(x + dx, y + dy, c);
  }
  return canvas;
}
