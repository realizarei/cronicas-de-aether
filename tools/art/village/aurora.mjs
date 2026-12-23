import { createRandom, dither, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';

const TAU = Math.PI * 2;
const INK = '#241b45';
const GRASS = ['#dcec7c', '#bcdc6a', '#96c95f', '#73b15a', '#529656', '#3a7a53', '#2a5f4e'];
const DIRT = ['#ffe9bf', '#f3cf9a', '#dcae7c', '#b98461', '#8f5f50', '#6a4545'];
const STONE = ['#f8f4fc', '#dcd5ea', '#b9b1d2', '#938bb2', '#6d668e', '#4c4769'];
const CLIFF = ['#ffe3bd', '#dfb494', '#b28778', '#85626c', '#5d4560', '#3f3050'];
const WATER = ['#ffffff', '#c9fbff', '#86e2f0', '#4cb8e0', '#3588c2', '#2d619a'];
const GOLD = ['#fff3b0', '#ffd166', '#dd9a45'];

const pick = (ramp, light) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];
const seeded = (x, y) => fractalNoise(x * 7.31 + 3, y * 5.17 + 9);

function distanceTo(points, x, y) {
  let best = Number.POSITIVE_INFINITY;
  for (let i = 1; i < points.length; i++) {
    const [[ax, ay], [bx, by]] = [points[i - 1], points[i]];
    const k = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2);
    const t = Math.max(0, Math.min(1, k));
    best = Math.min(best, Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t));
  }
  return best;
}

/** Pedras soltas de calçada: a célula mais perto e quanto falta para a junta. */
function cobble(x, y, size) {
  const [cx, cy] = [Math.floor(x / size), Math.floor(y / (size * 0.78))];
  let [first, second, id] = [9e9, 9e9, 0];
  for (let j = cy - 1; j <= cy + 1; j++)
    for (let i = cx - 1; i <= cx + 1; i++) {
      const px = (i + 0.2 + seeded(i, j) * 0.6) * size;
      const py = (j + 0.2 + seeded(j + 40, i) * 0.6) * size * 0.78;
      const d = Math.hypot(x - px, (y - py) * 1.2);
      if (d < first) [second, first, id] = [first, d, i * 57 + j * 131];
      else if (d < second) second = d;
    }
  return { edge: second - first, id, near: first };
}

function plazaColor(plaza, x, y) {
  const [dx, dy] = [(x - plaza.x) / plaza.rx, (y - plaza.y) / plaza.ry];
  const r = Math.hypot(dx, dy);
  if (r > 1) return null;
  const light = -(dx + dy) * 0.35;
  if (r > 0.965) return dy > 0 ? STONE[4] : STONE[1];
  if (r > 0.94) return STONE[5];
  if (r > 0.86) {
    const block = ((Math.atan2(dy, dx) / TAU + 1) * 44) % 1;
    return block < 0.06
      ? STONE[4]
      : pick(
          STONE,
          1.2 - light + (seeded(Math.floor((Math.atan2(dy, dx) / TAU + 1) * 44), 3) - 0.5) * 1.6,
        );
  }
  if (r > 0.835) return dy + dx > 0 ? GOLD[2] : GOLD[1];
  // Estrela de oito pontas embutida no piso, com a fonte no meio.
  const angle = Math.atan2(dy, dx);
  const point = Math.abs((((angle / TAU + 1) * 8) % 1) - 0.5) * 2;
  const reach = 0.44 + point ** 1.5 * 0.36;
  if (Math.abs(r - reach) < 0.013) return GOLD[2];
  const isStar = r < reach;
  const half = ((angle / TAU + 1) * 8) % 1 < 0.5;
  const { edge, id } = cobble(x * 1.02, y * 1.25, isStar ? 13 : 16);
  if (edge < 1.5) return isStar ? '#8f9cd0' : STONE[4];
  const tone = (seeded(id, 1) - 0.5) * 1.7 - light + (edge < 2.8 ? -0.6 : 0);
  if (isStar)
    return pick(['#f2f6ff', '#d3dcfa', '#b3c0ec', '#93a2d8'], 0.7 + tone + (half ? 0 : 1));
  return pick(STONE, 1.7 + tone);
}

/** Pinta o chão inteiro de Aurora, com o platô, a escadaria, o riacho e as sombras. */
export function paintAurora({ plan, paths, things, shadows }) {
  const { width: W, height: H, plaza, pond, creek, ledge, stairs } = plan;
  const canvas = new Canvas(W, H);
  const colors = new Array(W * H);
  const isGrass = new Uint8Array(W * H);
  const random = createRandom(21);
  const cliffTop = (x) => Math.round(ledge.top + (fractalNoise(x / 26, 3) - 0.5) * 9);

  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const index = y * W + x;
      const top = cliffTop(x);
      const onStairs = x >= stairs.left && x < stairs.right;
      if (onStairs && y >= top - 6 && y < ledge.bottom + 5) {
        const [dx, dy] = [x - stairs.left, y - top + 6];
        const side = dx < 7 || dx >= stairs.right - stairs.left - 7;
        const step = dy % 9;
        colors[index] = side
          ? pick(STONE, 1 + (dy % 14 === 0 ? 3 : 0) + (dx < 7 ? 0 : 1))
          : step === 8
            ? STONE[5]
            : step < 5
              ? pick(
                  STONE,
                  0.4 +
                    (seeded(Math.floor((dx + Math.floor(dy / 9) * 13) / 21), Math.floor(dy / 9)) -
                      0.4) *
                      1.6,
                )
              : STONE[3];
        continue;
      }
      if (y >= top && y < ledge.bottom) {
        // Penhasco: beirada de capim pendurada, rocha em lascas e pé escuro.
        const lip = 5 + fractalNoise(x / 3, 7) * 9;
        const deep = (y - top) / (ledge.bottom - top);
        if (y - top < lip) {
          colors[index] = pick(
            GRASS,
            1.6 + ((y - top) / lip) * 3 + (fractalNoise(x / 2, y / 3) - 0.5) * 1.6,
          );
          continue;
        }
        // Lascas em pé, mais altas que largas: é parede, não calçada.
        const { edge, id } = cobble(
          x * 1.02 + (fractalNoise(x / 9, y / 12) - 0.5) * 5,
          y * 0.36,
          13,
        );
        const crack = edge < 0.8 && deep > 0.12;
        colors[index] = crack
          ? CLIFF[5]
          : rampColor(
              CLIFF,
              0.6 +
                deep * 3.1 +
                (seeded(id, 5) - 0.5) * 2 +
                (edge < 2 ? 0.8 : -0.2) +
                (y - top < lip + 4 ? 1.6 : 0),
              x,
              y,
            );
        continue;
      }
      const flow =
        distanceTo(creek.points, x, y) - creek.width / 2 + (fractalNoise(x / 13, y / 15) - 0.5) * 9;
      const pool =
        (Math.hypot((x - pond.x) / pond.rx, (y - pond.y) / pond.ry) - 1) * pond.ry +
        (fractalNoise(x / 15, y / 12) - 0.5) * 10;
      const water = y > ledge.bottom - 4 ? Math.min(flow, pool) : pool;
      if (water < 7) {
        if (water > 0)
          colors[index] =
            water > 4
              ? DIRT[4]
              : pick(DIRT, 1.4 + (7 - water) / 4 + (fractalNoise(x / 3, y / 3) - 0.5) * 2);
        else if (water > -2) colors[index] = WATER[1];
        else {
          const wave = fractalNoise(x / 15, y / 6);
          colors[index] =
            Math.abs(wave - 0.55) < 0.018
              ? WATER[1]
              : pick(WATER, 2.6 + Math.min(1.7, -water / 13) + (wave - 0.5) * 1.8);
        }
        continue;
      }
      const stone = plazaColor(plaza, x, y);
      if (stone) {
        colors[index] = stone;
        continue;
      }
      let path = Number.POSITIVE_INFINITY;
      for (const { width, points } of paths)
        path = Math.min(path, distanceTo(points, x, y) - width / 2);
      const worn = path + (fractalNoise(x / 10, y / 9) - 0.5) * 15;
      if (worn < 0) {
        const { edge, id, near } = cobble(x, y, 14);
        // Calçada no meio, terra batida nas beiras.
        const laid = seeded(id, 2) > 0.36 + Math.max(0, 12 + worn) / 22;
        colors[index] =
          worn > -2.5
            ? DIRT[4]
            : laid && edge > 2 && near < 8
              ? pick(
                  STONE,
                  1 + (seeded(id, 8) - 0.5) * 1.6 + (edge < 3.4 ? 1.2 : 0) - (near < 3 ? 0.5 : 0),
                )
              : laid && edge > 0.7
                ? DIRT[3]
                : pick(
                    DIRT,
                    1.3 +
                      (fractalNoise(x / 19, y / 13) - 0.5) * 2.4 +
                      (fractalNoise(x / 2.4, y / 2) > 0.74 ? 1 : 0),
                  );
        continue;
      }
      isGrass[index] = 1;
      // Manchas largas e chapadas, com a borda recortada em folhinhas.
      const blade = (seeded(x / 1.7, y / 4.4) - 0.5) * 0.13;
      const field =
        fractalNoise(x / 74, y / 56) * 0.72 + fractalNoise(x / 21, y / 16) * 0.28 + blade;
      const high = y < ledge.top ? 0.05 : 0;
      const v = field + high;
      colors[index] = GRASS[v > 0.63 ? 1 : v > 0.5 ? 2 : v > 0.37 ? 3 : 4];
      if (worn < 5) colors[index] = GRASS[4];
    }

  const plant = (x, y, cells) => {
    if (!isGrass[y * W + x]) return;
    for (const [dx, dy, color] of cells) {
      const index = (y + dy) * W + x + dx;
      if (x + dx >= 0 && x + dx < W && y + dy >= 0 && isGrass[index]) colors[index] = color;
    }
  };
  const spot = () => [2 + Math.floor(random() * (W - 4)), 8 + Math.floor(random() * (H - 12))];
  const toneAt = (x, y) => GRASS.indexOf(colors[y * W + x]);
  // Tufos em pé: base escura, ponta clara.
  for (let i = 0; i < W * H * 0.0052; i++) {
    const [x, y] = spot();
    const tone = toneAt(x, y);
    if (tone < 0) continue;
    const [light, dark] = [GRASS[Math.max(0, tone - 1)], GRASS[Math.min(6, tone + 1)]];
    plant(x, y, [
      [0, 0, dark],
      [0, -1, light],
      [0, -2, light],
      [-2, 0, dark],
      [-3, -1, light],
      [2, 0, dark],
      [3, -1, light],
      [3, -2, light],
      [-1, 1, dark],
      [1, 1, dark],
    ]);
  }
  // Canteiros naturais, uma cor por mancha.
  const PETALS = [
    ['#ffffff', '#e9e4fb'],
    ['#ffb3d0', '#ee6f9f'],
    ['#ffe27a', '#f5a93c'],
    ['#d4b8ff', '#9a70e0'],
    ['#ffab8a', '#e85c4a'],
  ];
  for (let i = 0; i < W * H * 0.0078; i++) {
    const [x, y] = spot();
    if (fractalNoise(x / 30 + 40, y / 25) < 0.6) continue;
    const [light, dark] =
      PETALS[Math.floor(fractalNoise(x / 60, y / 60 + 20) * 13) % PETALS.length];
    plant(x, y, [
      [0, 2, GRASS[5]],
      [0, 3, GRASS[5]],
      [1, 3, GRASS[4]],
      [-1, 0, light],
      [1, 0, dark],
      [0, -1, light],
      [0, 1, dark],
      [0, 0, light === '#ffe27a' ? '#fff6c0' : '#ffd84f'],
    ]);
  }

  // Sombras compridas de manhã, com o miolo das copas deixando passar luz.
  const shade = new Float32Array(W * H);
  const cast = (cx, cy, rx, ry, holes) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const r =
          Math.hypot((x - cx) / rx, (y - cy) / ry) + (fractalNoise(x / 5, y / 4) - 0.5) * 0.24;
        if (r > 1) continue;
        if (holes && fractalNoise(x / 5 + 9, y / 4) > 0.69) continue;
        shade[y * W + x] = 1;
      }
  };
  for (const { kind, x, y } of things) {
    const cover = shadows[kind];
    if (!cover) continue;
    const { rx, ry, holes = false, dx = 0.4 } = cover;
    cast(x + rx * dx, y + ry * 0.12, rx, ry, holes);
  }
  // Pé do penhasco.
  for (let x = 0; x < W; x++)
    for (let y = ledge.bottom; y < ledge.bottom + 13; y++)
      if (y < ledge.bottom + 9 || dither(x, y) > 0.5)
        shade[y * W + x] = Math.max(shade[y * W + x], x >= stairs.left && x < stairs.right ? 0 : 1);

  const cache = new Map();
  const dark = (hex) => {
    let result = cache.get(hex);
    if (!result) {
      const value = Number.parseInt(hex.slice(1), 16);
      const mix = (shift, cool) => Math.min(255, Math.round(((value >> shift) & 255) * 0.6 + cool));
      result = `#${[mix(16, 6), mix(8, 14), mix(0, 46)].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
      cache.set(hex, result);
    }
    return result;
  };
  for (let i = 0; i < colors.length; i++)
    canvas.set(i % W, Math.floor(i / W), shade[i] ? dark(colors[i]) : colors[i]);

  // Vitórias-régias.
  for (const [ox, oy, flower] of [
    [-38, -14, true],
    [-16, 17, false],
    [34, -14, false],
    [44, 11, true],
    [6, -20, false],
  ]) {
    const [cx, cy] = [pond.x + ox, pond.y + oy];
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -8; dx <= 8; dx++) {
        const r = Math.hypot(dx / 8, dy / 4);
        if (r > 1 || (dx > 2 && Math.abs(dy) < 1)) continue;
        canvas.set(
          cx + dx,
          cy + dy,
          r > 0.8 ? '#2f7a58' : dx + dy * 2 < -2 ? '#b2e088' : '#6cb868',
        );
      }
    if (flower)
      for (const [dx, dy, c] of [
        [-2, -2, '#ffd6e8'],
        [-1, -3, '#ffffff'],
        [0, -4, '#ffffff'],
        [1, -3, '#ffd6e8'],
        [2, -2, '#ff9fc4'],
        [-1, -1, '#ff9fc4'],
        [1, -1, '#f07aa8'],
        [0, -2, '#ffe27a'],
        [0, -1, '#ff9fc4'],
        [0, -3, '#ffd6e8'],
        [-1, -2, '#ffffff'],
        [1, -2, '#ffd6e8'],
      ])
        canvas.set(cx + dx, cy + dy, c);
  }
  // Contorno na beira do platô, para o degrau ler de longe.
  for (let x = 0; x < W; x++)
    if (x < stairs.left || x >= stairs.right) canvas.set(x, ledge.bottom, INK);
  return canvas;
}
