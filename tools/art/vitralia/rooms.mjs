import { hash2, mosaic } from '../cells.mjs';
import { createRandom, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { BLUE, DEEP, fill, GLASS, LINE, ROSE, STAINS, VIOLET } from './palette.mjs';

/** Um pedaço de vidro com chanfro: claro em cima à esquerda, escuro embaixo à direita. */
function pane(x, y, { size, seed, base, light = 0, stain = 0.1, ramp = GLASS, only }) {
  const cell = mosaic(x, y, size, seed);
  if (cell.edge < 1.1) return rampColor(DEEP, 1.4 - light * 0.8, x, y);
  const tilt = (x - cell.x + (y - cell.y) * 1.3) / size;
  const isStained = only || hash2(Math.floor(cell.id * 999), seed) < stain;
  const colors = only ?? (isStained ? STAINS[Math.floor(cell.id * 97) % 3] : ramp);
  const rim = cell.edge < 2.6 ? (tilt < 0 ? -0.9 : 0.6) : 0;
  const sheen = Math.abs(((x + y * 0.8 + cell.id * 60) % 46) - 6) < 1.6 ? -0.8 : 0;
  const tone = isStained ? 1.2 + (cell.id - 0.5) : base + (cell.id - 0.5) * 1.1;
  return rampColor(colors, tone + tilt * 0.55 + rim + sheen - light, x, y);
}

/** O vazio embaixo da cidade: escuro, com reflexos em pé. */
function below(x, y) {
  const streak = fractalNoise(x / 3, y / 60);
  return streak > 0.72
    ? DEEP[1]
    : rampColor(DEEP, 2.4 + (fractalNoise(x / 34, y / 50) - 0.5) * 3, x, y);
}

/** Rosácea: anéis de pétalas em torno de um centro. */
function rosette(x, y, cx, cy, rx, ry, light = 0) {
  const [u, v] = [(x - cx) / rx, (y - cy) / ry];
  const far = Math.hypot(u, v);
  if (far > 1) return null;
  const angle = Math.atan2(v, u) + Math.PI;
  const rings = [0.16, 0.36, 0.62, 0.86, 1];
  const ring = rings.findIndex((at) => far <= at);
  const count = [1, 8, 16, 16, 32][ring];
  const inner = ring ? rings[ring - 1] : 0;
  const deep = (far - inner) / (rings[ring] - inner);
  const turn = (angle / (Math.PI * 2)) * count + (ring % 2 ? 0.5 : 0);
  const [slice, along] = [Math.floor(turn) % count, (turn % 1) - 0.5];
  const narrow = ((far * Math.min(rx, ry) * Math.PI * 2) / count) * (0.5 - Math.abs(along));
  const petal =
    ring === 2 || ring === 1
      ? Math.abs(along) * 2 >
        1.05 - (deep - 0.72) ** 2 * 2.4 - (deep > 0.72 ? (deep - 0.72) * 2 : 0)
      : false;
  if (deep < 0.055 || (ring && narrow < 0.9)) return rampColor(DEEP, 1.6 - light, x, y);
  if (petal) return rampColor(GLASS, 3.6 - light, x, y);
  const ramp = [
    GLASS,
    ROSE,
    slice % 2 ? BLUE : VIOLET,
    GLASS,
    slice % 4 ? GLASS : STAINS[(slice >> 2) % 3],
  ][ring];
  const tone = ramp === GLASS ? 1.9 + (slice % 2) * 0.7 : 1.1 + (slice % 2) * 0.4;
  return rampColor(
    ramp,
    tone + (deep - 0.5) * 0.9 + (fractalNoise(x / 7, y / 7) - 0.5) - light,
    x,
    y,
  );
}

/** Janela ogival de vitral. `figure` devolve a cor de quem está desenhado nela. */
function lancet(canvas, cx, y0, y1, half, seed, figure) {
  fill(canvas, cx - half - 4, y0 - 4, cx + half + 5, y1 + 3, (x, y) => {
    const rise = Math.max(0, (y0 + half * 1.7 - y) / (half * 1.7));
    const wide = half * (1 - rise * rise);
    const u = Math.abs(x - cx);
    if (u > wide + 3 || y < y0 - 2) return null;
    if (u > wide || y > y1) return x < cx ? GLASS[1] : GLASS[3];
    const drawn = figure?.((x - cx) / half, (y - y0) / (y1 - y0), x, y);
    if (drawn) return drawn;
    const cell = mosaic(x, y, 8, seed);
    if (cell.edge < 1) return LINE;
    const ramp = STAINS[Math.floor(cell.id * 31 + seed) % 3];
    return rampColor(
      cell.id > 0.72 ? GLASS : ramp,
      0.5 + cell.id + ((y - y0) / (y1 - y0)) * 0.7,
      x,
      y,
    );
  });
}

/** A luz do vitral caída no chão: devolve a cor da mancha, ou nada. */
function stained(x, y, windows, top, reach, lean) {
  for (const [i, cx] of windows.entries()) {
    const deep = y - top;
    if (deep < 4 || deep > reach) continue;
    const u = x - cx - deep * lean * (i % 2 ? 1 : -1);
    const wide = 13 + deep * 0.09;
    if (Math.abs(u) > wide || Math.abs(u) < 1 || Math.floor(deep) % 34 < 2) continue;
    const part = Math.floor(deep / 34) + (u > 0 ? 1 : 0) + i;
    return { ramp: STAINS[part % 3], fade: deep / reach };
  }
  return null;
}

/** Agulhas de cristal na beirada, umas na frente das outras. */
function spires(canvas, x0, x1, base, seed, tall) {
  for (const [layer, dim] of [
    [0, 1.7],
    [1, 0.8],
    [2, 0],
  ])
    for (let x = x0 - 10; x < x1 + 10; x += 13 + layer * 4) {
      const n = hash2(Math.floor(x), layer, seed);
      const half = 5 + n * 6;
      const top = base - tall * (0.4 + n * 0.6) + layer * tall * 0.2;
      const cx = x + n * 8;
      fill(canvas, Math.max(x0, cx - half), top, Math.min(x1, cx + half), base, (px, y) => {
        const cut = Math.min(1, (y - top) / (half * 2.6));
        const u = (px - cx) / half;
        if (Math.abs(u) > cut) return null;
        const face = u < -0.25 ? 1.2 : u < 0.4 ? 2.1 : 3.2;
        if (Math.abs(u + 0.25) < 0.09) return rampColor(GLASS, 0.9 + dim, px, y);
        return rampColor(
          n > 0.86 ? [...STAINS[Math.floor(n * 90) % 3], DEEP[2]] : GLASS,
          face - (n > 0.86 ? 0.8 : 0) + dim + (y - top) / (tall * 2.2),
          px,
          y,
        );
      });
    }
}

export function cityFloor({ width, height, floor, canal, bridge, door, spawn }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(31);
  const windows = [door.x - 76, door.x - 48, door.x + 48, door.x + 76];
  const edge = (x, y) =>
    Math.min(x - 10, width - 11 - x, height - 13 - y) + (fractalNoise(x / 24, y / 24) - 0.5) * 9;
  fill(canvas, 0, floor.top, width, height, (x, y) => {
    const inside = edge(x, y);
    if (inside < 0) return inside > -4 && y > floor.top + 30 ? GLASS[1] : below(x, y);
    if (inside < 2) return GLASS[0];
    const street = Math.abs(x - door.x) - 41;
    const spot = stained(x, y, windows, floor.top, 96, 0.34);
    const glow =
      0.5 * Math.max(0, 1 - Math.abs(y - (canal.top + canal.bottom) / 2) / 90) +
      (y < floor.top + 8 ? -0.8 : 0);
    const plaza =
      rosette(x, y, spawn.x, spawn.y - 34, 96, 58, 0.3) ??
      rosette(x, y, door.x, floor.top + 46, 74, 36, 0.35);
    if (plaza) return plaza;
    if (street < 0) {
      if (street > -4) return street > -2 ? DEEP[1] : GLASS[0];
      return pane(x, y, { size: 15, seed: 3, base: 1.2, light: glow, stain: 0.05 });
    }
    if (spot)
      return pane(x, y, {
        size: 24,
        seed: 8,
        base: 2,
        light: 0.6 - spot.fade * 0.8,
        only: spot.ramp,
      });
    return pane(x, y, { size: 24, seed: 8, base: 2.7, light: glow, stain: 0.14 });
  });
  // O canal: fundo escuro, água que risca de luz, e as cores da margem.
  fill(canvas, 11, canal.top - 4, width - 11, canal.bottom + 4, (x, y) => {
    if (y < canal.top - 1 || y >= canal.bottom + 1) return y < canal.top ? GLASS[0] : GLASS[1];
    if (y < canal.top + 6) return rampColor(GLASS, 3 + (y - canal.top) / 4, x, y);
    const wave = Math.sin(x / 11 + Math.sin(y / 3.4) * 1.8) + Math.sin(x / 29 - y / 5);
    if (wave > 1.55) return GLASS[0];
    if (wave > 1.2) return GLASS[2];
    const tint = STAINS[Math.floor(fractalNoise(x / 44, 3) * 9) % 3];
    return fractalNoise(x / 17, y / 5) > 0.57
      ? tint[3]
      : rampColor(DEEP, 1.6 + (y - canal.top) / 22, x, y);
  });
  // Ponte arqueada: a sombra dela na água, as tábuas de vidro e os corrimões.
  fill(canvas, bridge.left - 6, canal.top + 4, bridge.right + 9, canal.bottom + 2, DEEP[4]);
  fill(canvas, bridge.left - 4, canal.top - 9, bridge.right + 4, canal.bottom + 9, (x, y) => {
    if (x < bridge.left || x >= bridge.right)
      return (y + 3) % 12 < 3 ? GLASS[0] : x % 2 ? GLASS[1] : GLASS[2];
    const arc = Math.abs(x - door.x) / 28;
    return (y + Math.floor(arc * 3)) % 8 === 0
      ? GLASS[0]
      : rampColor(GLASS, 1 + arc * 0.9 + ((x + y) % 31 < 2 ? -1 : 0), x, y);
  });
  // O céu, a cidade ao longe e o museu, que parece uma catedral.
  fill(canvas, 0, 0, width, floor.top, (x, y) =>
    rampColor(DEEP, 4.2 - y / 48 + (fractalNoise(x / 60, y / 24) - 0.5) * 1.3, x, y),
  );
  for (let i = 0; i < 90; i++)
    canvas.set(
      Math.floor(random() * width),
      Math.floor(random() * 64),
      i % 3 ? GLASS[3] : GLASS[0],
    );
  spires(canvas, 0, width, floor.top, 4, 104);
  cathedral(canvas, door, floor.top, windows);
  glitter(canvas, random, floor.left, floor.top + 8, floor.right - floor.left, 270, 120);
  return canvas;
}

function cathedral(canvas, door, base, windows) {
  const cx = door.x;
  const stone = (x, y) => {
    const row = Math.floor(y / 9);
    const seam = y % 9 === 0 || (x + (row % 2) * 9) % 18 === 0;
    return rampColor(
      GLASS,
      (seam ? 1.9 : 3) + Math.abs(x - cx) / 130 + (fractalNoise(x / 13, y / 13) - 0.5) * 1.2,
      x,
      y,
    );
  };
  for (const s of [-1, 1]) {
    const tx = cx + s * 106;
    fill(canvas, tx - 15, 28, tx + 15, base, stone);
    for (let y = -4; y < 28; y++)
      fill(canvas, tx - (y + 4) * 0.5, y, tx + (y + 4) * 0.5, y + 1, (x) =>
        rampColor(GLASS, x < tx ? 1.3 : 3.2, x, y),
      );
    lancet(canvas, tx, 42, 72, 6, 12 + s);
    lancet(canvas, tx, 90, 122, 6, 15 + s);
  }
  fill(canvas, cx - 92, 36, cx + 92, base, stone);
  for (let y = 0; y < 38; y++) {
    const wide = 14 + y * 2.1;
    fill(canvas, cx - wide, y, cx + wide, y + 1, (x) =>
      Math.abs(x - cx) > wide - 3 ? GLASS[0] : stone(x, y),
    );
  }
  fill(canvas, cx - 95, 38, cx + 95, 42, (_x, y) => GLASS[y < 40 ? 0 : 3]);
  for (const x of windows) lancet(canvas, x, 54, 118, 10, x);
  for (const x of [-92, -62, -34, 31, 59, 89])
    fill(
      canvas,
      cx + x,
      42,
      cx + x + 4,
      base,
      (px) => GLASS[px === cx + x ? 0 : px === cx + x + 3 ? 4 : 2],
    );
  fill(canvas, cx - 27, 2, cx + 28, 57, (x, y) => {
    const far = Math.hypot(x - cx, y - 29);
    if (far > 26) return null;
    if (far > 23.5) return x + y < cx + 29 ? GLASS[0] : GLASS[3];
    return rosette(x, y, cx, 29, 23.5, 23.5, 0.7);
  });
  fill(canvas, cx - 27, 58, cx + 27, base, (x, y) => {
    const rise = Math.max(0, (84 - y) / 26);
    const wide = 26 * Math.sqrt(1 - rise * rise);
    const u = Math.abs(x - cx);
    if (u > wide) return null;
    if (u > wide - 3) return x < cx ? GLASS[0] : GLASS[2];
    if (u > wide - 6) return GLASS[4];
    if (u < 1) return GLASS[1];
    if (u > 4 && u < 7 && y > 98 && y < 108) return GLASS[0];
    return (y - 62) % 17 === 0 || Math.floor(u) === 11
      ? DEEP[0]
      : rampColor(DEEP, 1.8 + (y - 60) / 40, x, y);
  });
  fill(
    canvas,
    cx - 40,
    base - 3,
    cx + 40,
    base + 4,
    (_x, y) => GLASS[(y - base + 3) % 4 === 0 ? 0 : 2],
  );
}

function glitter(canvas, random, x0, y0, width, height, amount) {
  for (let i = 0; i < amount; i++) {
    const [x, y] = [x0 + Math.floor(random() * width), y0 + Math.floor(random() * height)];
    canvas.set(x, y, GLASS[0]);
    if (i % 5 === 0)
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        canvas.set(x + dx, y + dy, GLASS[1]);
  }
}

/** Gente guardada: só a silhueta, atrás de um vidro. */
const keepsake = (u, v, x, y) => {
  const head = Math.hypot(u / 0.34, (v - 0.4) / 0.1) < 1;
  const body = v > 0.5 && Math.abs(u) < 0.32 + (v - 0.5) * 0.5;
  return head || body ? rampColor(DEEP, 1.6 + v, x, y) : null;
};

export function museumFloor({ width, height, floor, door, chimes, chimeRadius }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(32);
  const windows = [80, 176, 464, 560];
  fill(canvas, 0, 0, width, height, (x, y) => {
    // Piso encerado, em xadrez: dá para ver as janelas nele.
    const [i, j] = [Math.floor(x / 32), Math.floor(y / 32)];
    const [u, v] = [x % 32, y % 32];
    const spot = stained(x, y, windows, floor.top, 230, 0.3);
    const far = Math.hypot((x - 320) / 380, (y - 270) / 270);
    const dark = (i + j) % 2;
    if (!u || !v) return rampColor(GLASS, 3.4 - (spot ? 0.8 : 0), x, y);
    const veil = (fractalNoise(x / 40, y / 14) - 0.5) * 1.1 - (u + v < 6 ? 0.7 : 0);
    if (spot) return rampColor(spot.ramp, 1.35 + spot.fade * 1.5 + dark * 0.4 + veil, x, y);
    return rampColor(
      [...GLASS.slice(2), ...DEEP.slice(1)],
      1.7 + dark * 1.1 + veil + far * far,
      x,
      y,
    );
  });
  // Feltro: aqui ninguém faz barulho.
  fill(canvas, 290, floor.top, 350, height, (x, y) => {
    const u = Math.abs(x - 319.5);
    if (u > 28) return y % 4 < 2 ? ROSE[1] : null;
    if (u > 26 || (u > 20 && u < 22)) return ROSE[1];
    const motif = u / 15 + Math.abs((y % 44) - 22) / 20;
    return motif < 0.95 && motif > 0.7
      ? ROSE[1]
      : rampColor(ROSE, 2.5 + ((x * 3 + y * 5) % 7) / 12 + (motif < 0.7 ? -0.35 : 0), x, y);
  });
  // A parede do fundo: vitrais altos, colunas e gente em nichos.
  fill(canvas, 0, 0, width, floor.top, (x, y) =>
    rampColor(
      DEEP,
      1.1 +
        (y < 14 ? 1.5 : 0) +
        (y % 13 === 0 || (x + Math.floor(y / 13) * 17) % 34 === 0 ? -0.9 : 0) +
        (fractalNoise(x / 20, y / 16) - 0.5) * 1.4,
      x,
      y,
    ),
  );
  for (const x of windows)
    lancet(canvas, x, 12, 88, 20, x, (u, v, px, y) => (v > 0.36 ? keepsake(u, v, px, y) : null));
  for (const x of [28, 128, 226, 414, 512, 612])
    fill(canvas, x - 8, 6, x + 8, floor.top + 4, (px, y) =>
      y < 14 || y > floor.top - 6
        ? GLASS[y % 5 ? 1 : 0]
        : Math.abs(px - x) > 6
          ? null
          : rampColor(GLASS, 1 + (px - x + 6) / 4 + ((px - x + 6) % 4 === 0 ? 0.8 : 0), px, y),
    );
  fill(canvas, door.x - 34, 10, door.x + 34, floor.top + 2, (x, y) => {
    const u = Math.abs(x - door.x);
    const rise = Math.max(0, (46 - y) / 34);
    const wide = 31 * Math.sqrt(Math.max(0, 1 - rise * rise));
    if (u > wide) return null;
    if (u > wide - 4) return x < door.x ? GLASS[0] : GLASS[2];
    // Um sorriso no alto da porta, e o escuro atrás.
    return u < 1
      ? GLASS[3]
      : (y - 20) % 22 === 0
        ? DEEP[0]
        : rampColor(DEEP, 2.6 + (y % 22) / 16, x, y);
  });
  fill(canvas, 0, floor.top - 3, 286, floor.top + 3, (_x, y) => GLASS[y < floor.top ? 1 : 4]);
  fill(canvas, 354, floor.top - 3, width, floor.top + 3, (_x, y) => GLASS[y < floor.top ? 1 : 4]);
  // Prateleiras laterais, com coisas pequenas de gente que ele guardou.
  for (const [x0, x1] of [
    [0, floor.left - 6],
    [floor.right + 6, width],
  ])
    fill(canvas, x0, floor.top, x1, height, (x, y) => {
      const v = (y - floor.top) % 30;
      if (v > 26) return GLASS[v === 27 ? 0 : 3];
      if (x === x1 - 1 || x === x0) return GLASS[2];
      const n = hash2(Math.floor((y - floor.top) / 30), x0);
      return Math.hypot((x - (x0 + x1) / 2) / (4 + n * 4), (v - 18) / (5 + n * 4)) < 1
        ? STAINS[Math.floor(n * 30) % 3][v < 16 ? 1 : 2]
        : DEEP[3];
    });
  fill(canvas, 0, floor.bottom + 8, 290, height, (x, y) =>
    rampColor(DEEP, 1 + (y - floor.bottom) / 9, x, y),
  );
  fill(canvas, 350, floor.bottom + 8, width, height, (x, y) =>
    rampColor(DEEP, 1 + (y - floor.bottom) / 9, x, y),
  );
  // Os pisos finos: claros e trincados, para ninguém pisar sem querer.
  for (const { x: cx, y: cy } of chimes)
    fill(
      canvas,
      cx - chimeRadius - 2,
      cy - chimeRadius,
      cx + chimeRadius + 3,
      cy + chimeRadius,
      (x, y) => {
        const [u, v] = [(x - cx) / chimeRadius, (y - cy) / (chimeRadius * 0.78)];
        const far = Math.hypot(u, v);
        if (far > 1.04) return null;
        if (far > 0.94) return x + y < cx + cy ? GLASS[0] : GLASS[2];
        const angle = Math.atan2(v, u) * 2.2 + cx;
        const crack =
          Math.abs(Math.sin(angle + fractalNoise(far * 5, cx) * 2)) * far < 0.075 ||
          Math.abs(far - 0.5 - Math.sin(angle * 2) * 0.06) < 0.03;
        return crack ? DEEP[0] : rampColor(GLASS, 0.5 + far * 1.3 + (u + v) * 0.4, x, y);
      },
    );
  glitter(canvas, random, floor.left, floor.top, floor.right - floor.left, 340, 50);
  return canvas;
}

export function reliquaryFloor({ width, height, arena, corridor, deep }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(33);
  fill(canvas, 0, 0, width, height, below);
  const slab = ({ left, right, top, bottom }, paint) => {
    fill(canvas, left - 9, top - 9, right + 9, bottom + 22, (x, y) =>
      y > bottom + 9
        ? rampColor(GLASS, 2.6 + (y - bottom - 9) / 5, x, y)
        : x < left - 7 || y < top - 7 || x > right + 6 || y > bottom + 6
          ? GLASS[0]
          : paint(x, y),
    );
  };
  const [cx, cy] = [(arena.left + arena.right) / 2, (arena.top + arena.bottom) / 2 + 6];
  slab(corridor, (x, y) => {
    const u = Math.abs(x - 240);
    if (u < 23) return pane(x, y, { size: 12, seed: 4, base: 1.4, stain: 0.04 });
    if (u < 26) return LINE;
    const part = Math.floor(y / 92);
    const band = (y % 92) - 18;
    return pane(x, y, {
      size: 20,
      seed: 6,
      base: 3,
      light: 0,
      stain: 0.1,
      only: band > 0 && band < 42 && (x < 240 ? part : part + 1) % 2 ? STAINS[part % 3] : undefined,
    });
  });
  slab(arena, (x, y) => {
    const face = trapped(x, y);
    const color =
      rosette(x, y, cx, cy, 212, 142) ?? pane(x, y, { size: 22, seed: 7, base: 3, stain: 0.16 });
    return face && (x + y) % 2 ? face : color;
  });
  slab(
    deep,
    (x, y) =>
      rosette(x, y, 240, 178, 78, 46, 0.2) ??
      pane(x, y, { size: 24, seed: 9, base: 3.3, stain: 0.2 }),
  );
  for (const y of [arena.top, corridor.top])
    fill(canvas, corridor.left - 6, y - 16, corridor.right + 6, y + 16, (px, py) =>
      pane(px, py, { size: 20, seed: 6, base: 2.9, stain: 0.1 }),
    );
  // Vitrines dos dois lados do corredor, todas ocupadas.
  for (let y = 292; y < 742; y += 96)
    for (const x of [92, 388]) {
      fill(canvas, x - 24, y + 66, x + 24, y + 78, (_px, py) => GLASS[py < y + 68 ? 0 : 3]);
      lancet(
        canvas,
        x,
        y,
        y + 64,
        18,
        y + x,
        (u, v, px, py) =>
          keepsake(u, v, px, py) ??
          (v > 0.24
            ? rampColor(GLASS, 1.6 + v * 1.6 + (Math.abs(u - v + 0.5) < 0.08 ? -1.4 : 0), px, py)
            : null),
      );
    }
  // No fundo de tudo, o vitral de alguém cortado ao meio.
  fill(canvas, deep.left - 9, 0, deep.right + 9, deep.top - 6, (x, y) =>
    rampColor(DEEP, 1.5 + (y % 12 === 0 ? -0.8 : 0) + (fractalNoise(x / 15, y / 15) - 0.5), x, y),
  );
  for (const x of [108, 164, 316, 372]) lancet(canvas, x, 14, 82, 15, x);
  lancet(canvas, 240, 4, 86, 34, 50, (u, v, x, y) => {
    if (u > 0.03) return v > 0.3 && keepsake(u, v, x, y) ? GLASS[0] : null;
    if (u > -0.03) return LINE;
    return keepsake(u, v, x, y);
  });
  fill(
    canvas,
    deep.left - 9,
    deep.top - 8,
    deep.right + 9,
    deep.top - 3,
    (_x, y) => GLASS[y < deep.top - 6 ? 0 : 3],
  );
  glitter(canvas, random, corridor.left, corridor.top, 188, 560, 60);
  glitter(canvas, random, arena.left, arena.top, 432, 290, 46);
  return canvas;
}

/** Embaixo do vidro da arena, quem já passou por ali olhando para cima. */
function trapped(x, y) {
  for (const [cx, cy, size] of [
    [84, 812, 1],
    [396, 826, 1.2],
    [70, 1004, 1.1],
    [410, 1000, 0.9],
    [168, 1022, 0.9],
    [318, 800, 0.9],
  ]) {
    const [u, v] = [(x - cx) / size, (y - cy) / size];
    const head = Math.hypot(u / 11, v / 13);
    if (head < 1) {
      if (Math.hypot(Math.abs(u) - 4.5, v + 1) < 2.2 || Math.hypot(u / 2.6, (v - 6.5) / 3) < 1)
        return LINE;
      return head > 0.84 ? DEEP[1] : GLASS[0];
    }
    for (const s of [-1, 1]) if (Math.hypot((u - s * 19) / 5, (v - 5) / 7) < 1) return GLASS[1];
  }
  return null;
}
