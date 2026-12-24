import { Layer } from '../layer.mjs';
import { createRandom, fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { pick } from '../roots/props.mjs';

// As cores de Vitrália: #1F3B3A, #7CC6B8 e #E3F6F0. Do claro ao escuro.
const GLASS = ['#e3f6f0', '#b4e3d8', '#7cc6b8', '#54998f', '#356662', '#1f3b3a'];
const LINE = '#14292a';
const COAT = ['#3f6b67', '#2c5250', '#1f3b3a', '#16292b'];
const SKIN = ['#f2ded0', '#d9bba8', '#b08f82'];
const GLOVE = ['#ffffff', '#e3f6f0', '#b4cfd0'];
const WOOL = ['#f0e4d4', '#c9a9a6', '#96707a'];

const rect = (layer, x0, y0, x1, y1, color) =>
  layer.polygon(
    [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    color,
  );
const fill = (canvas, x0, y0, x1, y1, color) => {
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const paint = typeof color === 'function' ? color(x, y) : color;
      if (paint) canvas.set(x, y, paint);
    }
};
const sheet = (width, height, frames, draw, line = LINE) => {
  const canvas = new Canvas(width * frames, height);
  for (let frame = 0; frame < frames; frame++) {
    const layer = new Layer(width, height);
    // Os desenhos usam meias medidas; o pixel é sempre inteiro.
    const put = layer.set.bind(layer);
    layer.set = (x, y, color) => put(Math.round(x), Math.round(y), color);
    draw(layer, frame);
    layer.outline(line).drawTo(canvas, frame * width);
  }
  return canvas;
};

/** Placas de vidro grandes, com emendas claras e um reflexo aqui e ali. */
const tiles = (size, base, seam) => (x, y) => {
  const row = Math.floor(y / size);
  const shifted = x + (row % 2) * (size / 2);
  if (y % size === 0 || shifted % size === 0) return seam;
  const column = Math.floor(shifted / size);
  const u = shifted - column * size;
  const v = y - row * size;
  const shine = (column * 7 + row * 13) % 5 === 0;
  if (shine && (u + v === 9 || u + v === 12) && u < 9) return seam;
  return pick(base, 1 + (fractalNoise(x / 46, y / 34) - 0.5) * 1.1);
};

/** Cacos e poeira de vidro espalhados. */
function sparkle(canvas, random, x0, y0, width, height, amount) {
  for (let i = 0; i < amount; i++) {
    const x = x0 + Math.floor(random() * width);
    const y = y0 + Math.floor(random() * height);
    canvas.set(x, y, GLASS[0]);
    if (random() < 0.25) {
      canvas.set(x - 1, y, GLASS[2]);
      canvas.set(x + 1, y, GLASS[2]);
      canvas.set(x, y - 1, GLASS[2]);
      canvas.set(x, y + 1, GLASS[2]);
    }
  }
}

/** Uma parede de tijolos de vidro. */
function wall(canvas, x0, y0, x1, y1) {
  fill(canvas, x0, y0, x1, y1, (x, y) => {
    const row = Math.floor(y / 10);
    const u = (x + (row % 2) * 12) % 24;
    if (y % 10 === 0 || u === 0) return GLASS[2];
    if (y % 10 === 1 && u < 8) return GLASS[3];
    return (x + y) % 61 < 3 ? GLASS[3] : GLASS[4];
  });
  fill(canvas, x0, y1 - 3, x1, y1, GLASS[1]);
}

export function cityFloor({ width, height, floor, canal, bridge, door }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(31);
  fill(canvas, 0, 0, width, height, tiles(32, [GLASS[2], GLASS[3], GLASS[3]], GLASS[1]));
  // A rua principal, mais clara.
  fill(canvas, 280, floor.top, 360, height, tiles(16, [GLASS[1], GLASS[2], GLASS[2]], GLASS[0]));
  // O canal, e a ponte de vidro por cima.
  fill(canvas, 0, canal.top, width, canal.bottom, (x, y) =>
    (y + Math.round(Math.sin(x / 19) * 2)) % 9 === 0 && x % 31 < 18 ? GLASS[2] : GLASS[5],
  );
  fill(canvas, 0, canal.top - 3, width, canal.top, GLASS[0]);
  fill(canvas, 0, canal.bottom, width, canal.bottom + 3, GLASS[4]);
  fill(canvas, bridge.left, canal.top - 3, bridge.right, canal.bottom + 3, (x, y) =>
    y % 6 === 0 ? GLASS[0] : (x + y) % 23 < 2 ? GLASS[0] : GLASS[2],
  );
  for (const x of [bridge.left - 3, bridge.right])
    fill(canvas, x, canal.top - 8, x + 3, canal.bottom + 6, GLASS[1]);
  // O museu, no norte: cornija, colunas e a porta.
  wall(canvas, 0, 0, width, floor.top);
  fill(canvas, door.x - 96, 12, door.x + 96, floor.top, GLASS[3]);
  for (let i = 0; i < 30; i++)
    fill(canvas, door.x - 100 + i * 2, 40 - i, door.x + 100 - i * 2, 41 - i, GLASS[i % 7 ? 2 : 0]);
  fill(canvas, door.x - 104, 40, door.x + 104, 48, GLASS[1]);
  for (const x of [-88, -58, 48, 78])
    fill(canvas, door.x + x, 48, door.x + x + 10, floor.top, (px) =>
      (px - door.x - x) % 4 === 0 ? GLASS[0] : GLASS[1],
    );
  fill(canvas, door.x - 26, 62, door.x + 26, floor.top, GLASS[5]);
  fill(canvas, door.x - 1, 62, door.x + 1, floor.top, GLASS[2]);
  fill(canvas, door.x - 8, 96, door.x - 5, 102, GLASS[0]);
  fill(canvas, door.x + 5, 96, door.x + 8, 102, GLASS[0]);
  // Bordas da cidade.
  wall(canvas, 0, floor.top, floor.left - 6, height);
  wall(canvas, floor.right + 6, floor.top, width, height);
  wall(canvas, 0, floor.bottom + 8, width, height);
  sparkle(canvas, random, floor.left, floor.top, floor.right - floor.left, 270, 150);
  return canvas;
}

export function museumFloor({ width, height, floor, door, chimes, chimeRadius }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(32);
  fill(canvas, 0, 0, width, height, tiles(32, [GLASS[3], GLASS[4], GLASS[4]], GLASS[3]));
  // Passadeira de feltro: aqui ninguém faz barulho.
  fill(canvas, 296, floor.top, 344, height, (x, y) =>
    x < 299 || x > 340 ? GLASS[2] : (x * 3 + y) % 11 === 0 ? COAT[0] : COAT[1],
  );
  wall(canvas, 0, 0, width, floor.top);
  fill(canvas, door.x - 24, 34, door.x + 24, floor.top, GLASS[5]);
  fill(canvas, door.x - 27, 31, door.x + 27, 34, GLASS[0]);
  fill(canvas, door.x - 27, 34, door.x - 24, floor.top, GLASS[1]);
  fill(canvas, door.x + 24, 34, door.x + 27, floor.top, GLASS[1]);
  for (const x of [64, 152, 448, 536]) {
    fill(canvas, x, 22, x + 40, 78, GLASS[1]);
    fill(canvas, x + 3, 25, x + 37, 75, GLASS[5]);
    fill(canvas, x + 14, 44, x + 26, 75, GLASS[3]);
    fill(canvas, x + 16, 36, x + 24, 44, GLASS[3]);
  }
  wall(canvas, 0, floor.top, floor.left - 6, height);
  wall(canvas, floor.right + 6, floor.top, width, height);
  wall(canvas, 0, floor.bottom + 8, width, height);
  // Os pisos finos: mais claros, rachadinhos.
  for (const { x, y } of chimes) {
    const layer = new Layer(width, height);
    layer.ellipse(x, y, chimeRadius, chimeRadius * 0.62, (px, py) =>
      (px + py * 2) % 13 === 0 ? GLASS[0] : (px + py) % 2 ? GLASS[1] : GLASS[2],
    );
    layer.outline(GLASS[0]).drawTo(canvas);
    for (let i = -10; i <= 10; i++)
      canvas.set(x + i, y + Math.round(Math.abs(i % 6) - 3), GLASS[4]);
  }
  sparkle(canvas, random, floor.left, floor.top, floor.right - floor.left, 340, 70);
  return canvas;
}

export function reliquaryFloor({ width, height, arena, corridor, deep }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(33);
  // O vazio em volta: reflexos no escuro.
  fill(canvas, 0, 0, width, height, GLASS[5]);
  for (let i = 0; i < 420; i++) {
    const x = Math.floor(random() * width);
    const y = Math.floor(random() * height);
    const tall = 4 + Math.floor(random() * 22);
    fill(canvas, x, y, x + 1, y + tall, random() < 0.2 ? GLASS[3] : GLASS[4]);
  }
  const slab = (area, size, base, seam) => {
    fill(canvas, area.left - 8, area.top - 10, area.right + 8, area.bottom + 10, GLASS[1]);
    fill(
      canvas,
      area.left - 6,
      area.top - 8,
      area.right + 6,
      area.bottom + 8,
      tiles(size, base, seam),
    );
  };
  slab(corridor, 24, [GLASS[3], GLASS[3], GLASS[4]], GLASS[2]);
  slab(arena, 32, [GLASS[2], GLASS[3], GLASS[3]], GLASS[0]);
  slab(deep, 32, [GLASS[3], GLASS[4], GLASS[4]], GLASS[2]);
  // Fecha as emendas entre as salas.
  for (const y of [arena.top, corridor.top])
    fill(
      canvas,
      corridor.left - 6,
      y - 14,
      corridor.right + 6,
      y + 14,
      tiles(24, [GLASS[3], GLASS[3], GLASS[4]], GLASS[2]),
    );
  wall(canvas, deep.left - 8, 20, deep.right + 8, deep.top - 8);
  sparkle(canvas, random, corridor.left, corridor.top, 188, 560, 80);
  sparkle(canvas, random, arena.left, arena.top, 432, 290, 60);
  return canvas;
}

/** 36x52 por quadro: fechada, aberta, rachada, quase quebrando. O vidro é vazio de verdade. */
function cases() {
  return sheet(36, 52, 4, (layer, frame) => {
    rect(layer, 2, 45, 34, 51, GLASS[3]);
    rect(layer, 3, 45, 33, 46, GLASS[0]);
    rect(layer, 4, 3, 32, 7, GLASS[2]);
    rect(layer, 8, 1, 28, 3, GLASS[1]);
    rect(layer, 4, 7, 6, 45, GLASS[1]);
    rect(layer, 30, 7, 32, 45, GLASS[3]);
    if (frame === 1) {
      // A porta aberta, de lado.
      layer.polygon(
        [
          [30, 8],
          [35, 11],
          [35, 48],
          [30, 45],
        ],
        (x, y) => ((x + y) % 7 < 2 ? GLASS[0] : (x + y) % 2 ? GLASS[2] : null),
      );
      return;
    }
    for (let i = 0; i < 9; i++) {
      layer.set(8 + i, 20 - i, GLASS[0]);
      if (i < 5) layer.set(9 + i, 24 - i, GLASS[0]);
      layer.set(20 + i, 42 - i, GLASS[1]);
    }
    rect(layer, 24, 26, 26, 30, GLASS[0]);
    if (frame >= 2)
      for (let i = 0; i < 14; i++) {
        layer.set(18 + (i % 4) - i / 3, 22 + i, GLASS[0]);
        layer.set(18 + i / 2, 24 + (i % 3), GLASS[0]);
      }
    if (frame === 3)
      for (let i = 0; i < 16; i++) {
        layer.set(12 + i, 34 + ((i * 3) % 5), GLASS[0]);
        layer.set(22 - (i % 3), 8 + i, GLASS[0]);
      }
  });
}

/**
 * O Relicário: alto, magro, de casaca, luvas brancas e monóculo. 64x80 por quadro:
 * parado (0-1), andando (2-3), bengala ao alto (4), arremesso (5), batida (6),
 * deslize (7), caído (8), ferido (9).
 */
function boss() {
  return sheet(64, 80, 10, (layer, frame) => {
    const fallen = frame === 8;
    const lean = frame === 7 ? 7 : frame === 9 ? -4 : 0;
    const bob = frame === 1 ? 1 : fallen ? 16 : frame === 6 ? 5 : 0;
    const step = frame === 2 ? 3 : frame === 3 ? -3 : 0;
    const cx = 32 + lean;
    // Pernas finas, de meias.
    for (const [x, move] of [
      [-6, step],
      [3, -step],
    ]) {
      rect(
        layer,
        cx + x - lean / 2 + move,
        56 + bob / 2,
        cx + x + 4 - lean / 2 + move,
        74,
        COAT[3],
      );
      rect(layer, cx + x - lean / 2 + move - 1, 73, cx + x + 5 - lean / 2 + move, 78, WOOL[0]);
    }
    // Casaca, com as abas.
    layer.polygon(
      [
        [cx - 9, 27 + bob],
        [cx + 9, 27 + bob],
        [cx + 8, 45 + bob],
        [cx + 13 - lean, 66 + bob / 3],
        [cx + 3 - lean / 2, 58 + bob / 2],
        [cx - 3 - lean / 2, 58 + bob / 2],
        [cx - 13 - lean, 66 + bob / 3],
        [cx - 8, 45 + bob],
      ],
      (x) => pick(COAT, 1.2 + (x - cx) / 8),
    );
    layer.polygon(
      [
        [cx - 4, 27 + bob],
        [cx + 4, 27 + bob],
        [cx, 41 + bob],
      ],
      GLASS[0],
    );
    rect(layer, cx - 1, 28 + bob, cx + 1, 32 + bob, GLASS[3]);
    for (const y of [44, 49]) rect(layer, cx - 1, y + bob, cx + 1, y + 2 + bob, GLASS[2]);
    // Cabeça: cabelo penteado, monóculo, sorriso pequeno.
    const hy = 17 + bob;
    layer.ellipse(cx, hy, 8, 10, (_x, _y, u) => pick(SKIN, 0.7 + u));
    layer.ellipse(cx, hy - 7, 9, 5, (_x, _y, u) => (u > -0.6 && u < -0.3 ? GLASS[2] : COAT[3]));
    rect(layer, cx - 9, hy - 7, cx - 7, hy + 1, COAT[3]);
    rect(layer, cx + 7, hy - 7, cx + 9, hy + 1, COAT[3]);
    rect(layer, cx - 5, hy - 1, cx - 3, hy + 1, fallen || frame === 9 ? SKIN[2] : LINE);
    layer.ellipse(cx + 4, hy, 3, 3, GLASS[1]);
    rect(layer, cx + 3, hy - 1, cx + 5, hy + 1, fallen ? GLASS[0] : LINE);
    for (let i = 0; i < 9; i++) layer.set(cx + 7 + i / 4, hy + 2 + i, GLASS[1]);
    rect(layer, cx - 2, hy + 5, cx + 3, hy + 6, frame === 9 ? LINE : SKIN[2]);
    // Braços e luvas.
    const hands = [
      [-13, 46, 14, 45],
      [-13, 47, 14, 46],
      [-14, 44, 13, 47],
      [-12, 47, 15, 43],
      [-17, 30, 14, 12],
      [-22, 26, 18, 30],
      [-10, 48, 10, 50],
      [-20, 40, 22, 34],
      [-20, 62, 18, 62],
      [-19, 24, 19, 27],
    ][frame];
    const [lx, ly, rx, ry] = hands;
    for (const [side, x, y] of [
      [-1, lx, ly],
      [1, rx, ry],
    ]) {
      layer.stroke(
        (t) => [cx + side * 8 + (x - side * 8) * t, 30 + bob + (y - 30) * t + bob * t * 0.3],
        () => 2.4,
        COAT[side < 0 ? 1 : 2],
      );
      layer.ellipse(cx + x, y + bob, 3.5, 3.5, (_px, _py, u) => pick(GLOVE, 0.5 + u));
    }
    // A bengala de castão de vidro.
    const cane =
      frame === 4
        ? [rx, ry, rx - 2, ry - 20]
        : frame === 7
          ? [rx, ry, rx + 8, ry + 2]
          : [rx, ry, rx + 3, 76];
    layer.stroke(
      (t) => [cx + cane[0] + (cane[2] - cane[0]) * t, cane[1] + bob + (cane[3] - cane[1]) * t],
      () => 1,
      GLASS[1],
    );
    const knob = frame === 4 || frame === 7 ? [cane[2], cane[3] + bob] : [rx, ry - 3 + bob];
    layer.ellipse(cx + knob[0], knob[1], 3.5, 3.5, (_px, _py, u, v) =>
      u + v < -0.4 ? GLASS[0] : GLASS[2],
    );
  });
}

/** Uma casa de vidro: só a moldura, o telhado e os reflexos. */
function house() {
  return sheet(72, 72, 1, (layer) => {
    layer.polygon(
      [
        [2, 30],
        [36, 3],
        [70, 30],
      ],
      (x, y) => (y % 6 === 0 ? GLASS[1] : x < 36 ? GLASS[2] : GLASS[3]),
    );
    rect(layer, 2, 29, 70, 32, GLASS[0]);
    for (const x of [6, 34, 64]) rect(layer, x, 32, x + 3, 69, GLASS[1]);
    rect(layer, 6, 66, 67, 70, GLASS[2]);
    rect(layer, 9, 32, 34, 66, (x, y) =>
      (x + y) % 26 < 2 || (x + y) % 26 === 5 ? GLASS[0] : null,
    );
    rect(layer, 44, 40, 58, 66, GLASS[3]);
    rect(layer, 46, 42, 56, 66, (x, y) => ((x + y) % 2 ? GLASS[2] : null));
    rect(layer, 47, 53, 49, 55, GLASS[0]);
    rect(layer, 14, 40, 28, 52, GLASS[2]);
    rect(layer, 16, 42, 26, 50, (x, y) => (x - y > -26 && x - y < -23 ? GLASS[0] : null));
  });
}

function tree() {
  return sheet(40, 52, 1, (layer) => {
    layer.polygon(
      [
        [18, 50],
        [19, 28],
        [22, 28],
        [23, 50],
      ],
      (x) => (x < 20 ? GLASS[0] : GLASS[2]),
    );
    for (const [x, y, w, h] of [
      [20, 14, 9, 12],
      [10, 25, 8, 9],
      [30, 24, 8, 10],
    ])
      layer.polygon(
        [
          [x, y - h],
          [x + w, y],
          [x, y + h],
          [x - w, y],
        ],
        (px, py) => (px < x && py < y ? GLASS[0] : px < x || py < y ? GLASS[1] : GLASS[2]),
      );
  });
}

/** O cesto de meias da entrada. */
function socks() {
  return sheet(24, 20, 1, (layer) => {
    for (const [x, color] of [
      [6, WOOL[0]],
      [12, WOOL[1]],
      [17, WOOL[0]],
    ])
      layer.ellipse(x, 8, 4, 5, color);
    layer.polygon(
      [
        [1, 9],
        [23, 9],
        [20, 19],
        [4, 19],
      ],
      (x, y) => ((x + y) % 4 === 0 ? GLASS[1] : GLASS[3]),
    );
  });
}

/** Cacos que caem do teto: três formas de 16x16. */
function rubble() {
  return sheet(16, 16, 3, (layer, frame) => {
    const shape = [
      [
        [8, 1],
        [14, 13],
        [3, 11],
      ],
      [
        [3, 3],
        [13, 2],
        [10, 14],
        [5, 9],
      ],
      [
        [2, 8],
        [8, 4],
        [14, 9],
        [7, 14],
      ],
    ][frame];
    layer.polygon(shape, (x, y) => (x + y < 14 ? GLASS[0] : x + y < 19 ? GLASS[1] : GLASS[2]));
  });
}

export const VITRALIA_ART = { case: cases, boss, house, tree, socks, rubble };
