import { Layer } from '../layer.mjs';
import { createRandom, fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { pick } from '../roots/props.mjs';

// As cores de Páginara: tinta #2E2620, papel velho #C9B28F e página #F6EEDC. Do claro ao escuro.
const PAPER = ['#f6eedc', '#e4d4b4', '#c9b28f', '#a48d70', '#7b6753'];
const WOOD = ['#a8805a', '#805c42', '#604333', '#452f29', '#2e2620'];
const INK = ['#6a5a5c', '#4a3d45', '#2e2630', '#211b26'];
const FIRE = ['#fff6c8', '#ffd27a', '#f29a45', '#c8552f'];
const RUBBER = ['#f6d8cf', '#e3aaa0', '#bd7a7c', '#8b5562', '#5e3b4c'];
const SLEEVE = ['#cfd9e0', '#93a7b8', '#65788f', '#475570'];
const SPINES = [
  ['#b8645a', '#8a4448'],
  ['#6f8a78', '#4c635c'],
  ['#c9a24e', '#96743c'],
  ['#6d7a9c', '#4c5576'],
  ['#96708c', '#6c4e68'],
];
const LINE = '#1d1614';

/** Letras de 3 por 5, para as sombras feitas de texto. */
const GLYPHS = [
  '010101111101101',
  '110101110101110',
  '011100100100011',
  '111100110100111',
  '101101111101101',
  '111010010010111',
  '100100100100111',
  '010101101101010',
  '110101110110101',
  '111010010010010',
];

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
const finish = (layer) => {
  const canvas = new Canvas(layer.fullWidth, layer.fullHeight);
  layer.outline(LINE).drawTo(canvas);
  return canvas;
};
const sheet = (width, height, frames, draw) => {
  const canvas = new Canvas(width * frames, height);
  for (let frame = 0; frame < frames; frame++) {
    const layer = new Layer(width, height);
    draw(layer, frame);
    layer.outline(LINE).drawTo(canvas, frame * width);
  }
  return canvas;
};
const fill = (canvas, x0, y0, x1, y1, color) => {
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++)
      canvas.set(x, y, typeof color === 'function' ? color(x, y) : color);
};

function glyph(canvas, x, y, index, color) {
  const bits = GLYPHS[index % GLYPHS.length];
  for (let i = 0; i < 15; i++)
    if (bits[i] === '1') canvas.set(x + (i % 3), y + Math.floor(i / 3), color);
}

/** Uma sombra oval feita de letras. */
function letterShadow(canvas, random, cx, cy, rx, ry, color) {
  for (let y = cy - ry; y < cy + ry; y += 7)
    for (let x = cx - rx; x < cx + rx; x += 5) {
      const inside = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
      if (inside && random() < 0.82) glyph(canvas, x, y, Math.floor(random() * 10), color);
    }
}

/** Uma estante vista de frente, cheia de lombadas. */
function bookcase(canvas, random, x0, y0, width, height) {
  fill(canvas, x0, y0, x0 + width, y0 + height, WOOD[3]);
  for (let shelf = y0 + 4; shelf + 20 <= y0 + height; shelf += 22) {
    let x = x0 + 4;
    while (x < x0 + width - 7) {
      const wide = 3 + Math.floor(random() * 4);
      const tall = 12 + Math.floor(random() * 6);
      const [light, dark] = SPINES[Math.floor(random() * SPINES.length)];
      if (random() < 0.9) {
        fill(canvas, x, shelf + 18 - tall, x + wide, shelf + 18, light);
        fill(canvas, x + wide - 1, shelf + 18 - tall, x + wide, shelf + 18, dark);
        fill(canvas, x, shelf + 21 - tall, x + wide, shelf + 22 - tall, PAPER[1]);
      }
      x += wide + 1;
    }
    fill(canvas, x0, shelf + 18, x0 + width, shelf + 20, WOOD[1]);
  }
  fill(canvas, x0, y0, x0 + 3, y0 + height, WOOD[2]);
  fill(canvas, x0 + width - 3, y0, x0 + width, y0 + height, WOOD[4]);
  fill(canvas, x0, y0, x0 + width, y0 + 3, WOOD[0]);
}

const boards = (x, y) => {
  const row = Math.floor(y / 16);
  if (y % 16 === 0 || (x + row * 37) % 64 === 0) return WOOD[3];
  return pick(WOOD, 1.4 + (fractalNoise(x / 14 + row * 7, y / 2.5) - 0.5) * 1.8);
};

const pages = (x, y) => {
  const grain = fractalNoise(x / 5, y / 5) - 0.5;
  if (y % 12 === 0 && fractalNoise(x / 40, y) > 0.38) return PAPER[3];
  return pick(PAPER, 1.5 + grain * 1.5);
};

export function libraryFloor({ width, height, floor, barriers }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(11);
  fill(canvas, 0, 0, width, height, boards);
  for (let x = 0; x < width; x += 112) bookcase(canvas, random, x, 4, 104, 92);
  for (let x = 104; x < width; x += 112) fill(canvas, x, 0, x + 8, 100, INK[2]);
  fill(canvas, 0, 0, width, 4, INK[3]);
  fill(canvas, 0, 96, width, 100, INK[2]);
  // Passadeira de página no meio do salão.
  fill(canvas, 24, 176, width - 24, 236, pages);
  fill(canvas, 24, 176, width - 24, 179, PAPER[4]);
  fill(canvas, 24, 233, width - 24, 236, PAPER[4]);
  for (let x = 60; x < width; x += 112) letterShadow(canvas, random, x, 116, 34, 14, INK[1]);
  for (let x = 130; x < width; x += 190) letterShadow(canvas, random, x, 270, 26, 16, WOOD[4]);
  const river = barriers.find(({ id }) => id === 'bridge');
  fill(canvas, river.from, 100, river.to, height, (x, y) =>
    Math.sin(x / 5 + Math.sin(y / 11) * 3) > 0.86
      ? INK[0]
      : pick(INK, 2.4 + (fractalNoise(x / 8, y / 8) - 0.5) * 2),
  );
  fill(canvas, river.from - 3, 100, river.from, height, PAPER[3]);
  fill(canvas, river.to, 100, river.to + 3, height, PAPER[3]);
  for (let i = 0; i < 40; i++)
    glyph(
      canvas,
      river.from + 4 + Math.floor(random() * (river.to - river.from - 10)),
      104 + Math.floor(random() * (height - 112)),
      i,
      PAPER[4],
    );
  // Parede de baixo e a passagem para Rascunho.
  fill(canvas, 0, floor.bottom + 8, river.from - 3, height, INK[2]);
  fill(canvas, river.to + 3, floor.bottom + 8, width, height, INK[2]);
  for (let x = 6; x < width; x += 12)
    if (x < river.from - 8 || x > river.to + 4) glyph(canvas, x, floor.bottom + 13, x, INK[0]);
  fill(canvas, 0, 96, 14, height, INK[3]);
  fill(canvas, width - 14, 96, width, 130, INK[3]);
  fill(canvas, width - 14, 270, width, height, INK[3]);
  return canvas;
}

export function draftFloor({ width, height, book, houses }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(23);
  fill(canvas, 0, 0, width, height, pages);
  // Margem vermelha de caderno e rabiscos.
  fill(canvas, 58, 0, 60, height, SPINES[0][0]);
  for (let i = 0; i < 130; i++) {
    const x = 30 + Math.floor(random() * (width - 70));
    const y = 90 + Math.floor(random() * (height - 120));
    const long = 3 + Math.floor(random() * 6);
    for (let n = 0; n < long; n++) glyph(canvas, x + n * 4, y, Math.floor(random() * 10), PAPER[3]);
    if (random() < 0.3) fill(canvas, x - 1, y + 2, x + long * 4, y + 3, PAPER[4]);
  }
  for (const house of houses) letterShadow(canvas, random, house.x, house.y + 10, 66, 20, INK[0]);
  // A clareira do livro: um tapete de tinta.
  for (let y = book.y - 46; y < book.y + 54; y++)
    for (let x = book.x - 90; x < book.x + 90; x++) {
      const d = ((x - book.x) / 90) ** 2 + ((y - book.y - 4) / 50) ** 2;
      if (d < 1) canvas.set(x, y, d > 0.86 ? PAPER[4] : PAPER[2]);
    }
  letterShadow(canvas, random, book.x, book.y + 12, 52, 22, INK[1]);
  for (let x = 0; x < width; x += 112) bookcase(canvas, random, x, 0, 104, 70);
  fill(canvas, 0, 68, width, 72, INK[2]);
  // Bordas rasgadas.
  for (let y = 72; y < height; y++) {
    const tear = 14 + Math.floor(fractalNoise(y / 9, 3) * 10);
    fill(canvas, 0, y, tear, y + 1, INK[3]);
    fill(canvas, width - tear, y, width, y + 1, INK[3]);
  }
  for (let x = 0; x < width; x++) {
    if (Math.abs(x - width / 2) < 44) continue;
    const tear = 8 + Math.floor(fractalNoise(x / 9, 8) * 10);
    fill(canvas, x, height - tear, x + 1, height, INK[3]);
  }
  return canvas;
}

export function arenaFloor({ width, height, floor, cell }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(31);
  fill(canvas, 0, 0, width, height, INK[3]);
  for (let x = 0; x < width; x += 112) bookcase(canvas, random, x, 0, 104, floor.top - 6);
  fill(canvas, floor.left, floor.top, floor.right, floor.bottom, (x, y) => {
    const u = (x - floor.left) % cell;
    const v = (y - floor.top) % cell;
    if (u === 0 || v === 0) return PAPER[3];
    return pick(PAPER, 1.3 + (fractalNoise(x / 6, y / 6) - 0.5) * 1.2);
  });
  for (let y = floor.top; y < floor.bottom; y += cell)
    for (let x = floor.left; x < floor.right; x += cell)
      for (let line = 0; line < 3; line++)
        for (let n = 0; n < 5; n++)
          if (random() < 0.7)
            glyph(canvas, x + 5 + n * 5, y + 5 + line * 9, Math.floor(random() * 10), PAPER[2]);
  return canvas;
}

function soldier(layer, frame, hat) {
  const action = Math.floor(frame / 4);
  const step = frame % 4;
  const fall = action === 2 ? step : 0;
  const lean = action === 1 ? [-3, -4, 5, 3][step] : 0;
  const bob = action === 0 ? step % 2 : 0;
  const top = 8 + bob + fall * 7;
  if (fall >= 3) {
    layer.polygon(
      [
        [5, 36],
        [13, 31],
        [21, 35],
        [27, 32],
        [28, 38],
        [6, 39],
      ],
      PAPER[1],
    );
    return;
  }
  const legs = action === 0 ? [-2, 0, 2, 0][step] : 0;
  rect(layer, 11 - legs, 30, 14 - legs, 39, INK[1]);
  rect(layer, 18 + legs, 30, 21 + legs, 39, INK[1]);
  // Corpo de folha dobrada.
  layer.polygon(
    [
      [9 + lean, top + 9],
      [23 + lean, top + 9],
      [25, 32],
      [7, 32],
    ],
    (x, y) => (y % 4 === 0 && x % 7 !== 0 ? PAPER[3] : x > 17 ? PAPER[1] : PAPER[0]),
  );
  layer.ellipse(16 + lean, top + 6, 6, 6, (x) => (x > 17 + lean ? PAPER[1] : PAPER[0]));
  rect(layer, 13 + lean, top + 5, 15 + lean, top + 7, INK[2]);
  rect(layer, 18 + lean, top + 5, 20 + lean, top + 7, INK[2]);
  hat(layer, lean, top);
}

const paperSoldier = (layer, frame) => {
  soldier(layer, frame, (target, lean, top) => {
    target.polygon(
      [
        [9 + lean, top + 2],
        [16 + lean, top - 6],
        [23 + lean, top + 2],
      ],
      SPINES[0][0],
    );
  });
  if (frame >= 8) return;
  const thrust = frame >= 4 ? [-4, -5, 8, 6][frame - 4] : 0;
  rect(layer, 22 + thrust / 2, 21, 30 + Math.min(1, thrust), 23, INK[0]);
  layer.polygon(
    [
      [27 + thrust / 4, 14],
      [31, 18],
      [28 + thrust / 4, 21],
    ],
    PAPER[0],
  );
};

const paperThrower = (layer, frame) => {
  soldier(layer, frame, (target, lean, top) => {
    rect(target, 10 + lean, top - 1, 22 + lean, top + 2, SPINES[3][0]);
    target.polygon(
      [
        [20 + lean, top - 1],
        [28 + lean, top - 7],
        [23 + lean, top + 1],
      ],
      PAPER[0],
    );
  });
  if (frame >= 8) return;
  const step = frame >= 4 ? frame - 4 : 0;
  const [x, y] =
    frame >= 4
      ? [
          [5, 14],
          [3, 11],
          [27, 17],
          [26, 22],
        ][step]
      : [25, 24];
  layer.ellipse(x, y, 3.5, 3.5, INK[1]).ellipse(x - 1, y - 1, 1.2, 1.2, INK[0]);
};

/** 0-1 parada, 2 armando, 3 investida, 4 no alto, 5 batendo, 6 assoprando, 7 gasta. */
function eraser(layer, frame) {
  const pose = [
    { dx: 0, dy: 0, lean: 0, w: 26, h: 56 },
    { dx: 0, dy: 2, lean: 0, w: 27, h: 54 },
    { dx: -5, dy: 0, lean: -11, w: 26, h: 56 },
    { dx: 5, dy: 6, lean: 18, w: 28, h: 50 },
    { dx: 0, dy: -14, lean: 0, w: 23, h: 60 },
    { dx: 0, dy: 14, lean: 0, w: 33, h: 40 },
    { dx: 0, dy: 2, lean: -5, w: 30, h: 53 },
    { dx: 2, dy: 12, lean: 13, w: 28, h: 46 },
  ][frame];
  const cx = 48 + pose.dx;
  const base = 88 + Math.min(0, pose.dy);
  const top = base - pose.h + Math.max(0, pose.dy) * 0.2;
  const at = (y) => (pose.lean * (base - y)) / pose.h;
  const body = (y0, y1, ramp) =>
    layer.polygon(
      [
        [cx - pose.w + at(y0) + 5, y0],
        [cx + pose.w + at(y0) - 5, y0],
        [cx + pose.w + at(y1), y1],
        [cx - pose.w + at(y1), y1],
      ],
      (x, y) =>
        pick(ramp, 1.2 + ((x - cx - at(y)) / pose.w) * 1.5 + (fractalNoise(x / 5, y / 5) - 0.5)),
    );
  const middle = top + pose.h * 0.52;
  // Braços.
  const reach = { 2: -16, 3: 14, 4: -18, 5: 10, 6: 4, 7: 8 }[frame] ?? 0;
  for (const side of [-1, 1]) {
    const sx = cx + side * (pose.w - 2) + at(middle);
    const hx = sx + side * 11;
    const hy = middle + 14 + reach;
    layer.stroke(
      (t) => [sx + (hx - sx) * t, middle + (hy - middle) * t + Math.sin(t * Math.PI) * 4],
      () => 3.5,
      RUBBER[3],
    );
    layer.ellipse(hx, hy, 6, 6, RUBBER[2]);
  }
  body(top, middle, RUBBER);
  body(middle, base, SLEEVE);
  rect(layer, cx - pose.w + at(middle), middle - 1, cx + pose.w + at(middle), middle + 3, PAPER[1]);
  for (let n = -3; n <= 2; n++) {
    const y = Math.round(middle + pose.h * 0.22);
    rect(layer, cx + n * 7 + at(y), y, cx + n * 7 + 4 + at(y), y + 2, SLEEVE[0]);
  }
  // Topo gasto: roído dos dois lados.
  layer.ellipse(cx + at(top), top + 2, pose.w - 5, 5, RUBBER[0]);
  const eyes = top + 15;
  for (const side of [-1, 1]) {
    const x = cx + side * 10 + at(eyes);
    if (frame === 7) rect(layer, x - 5, eyes, x + 5, eyes + 3, INK[2]);
    else {
      layer.ellipse(x, eyes, 6, frame === 5 ? 3 : 7, '#ffffff');
      layer.ellipse(x + side * -1, eyes + 1, 2.5, frame === 5 ? 2 : 3.5, INK[3]);
    }
  }
  if (frame === 6) layer.ellipse(cx + at(eyes) + 2, eyes + 13, 7, 6, INK[3]);
  else rect(layer, cx - 7 + at(eyes), eyes + 12, cx + 7 + at(eyes), eyes + 14, INK[2]);
  // Farelos.
  const random = createRandom(frame + 5);
  for (let i = 0; i < (frame === 3 || frame === 5 ? 18 : 7); i++) {
    const x = cx + (random() - 0.5) * (pose.w * 3);
    const y = 86 + random() * 7;
    layer.ellipse(x, y, 2.2, 1.4, RUBBER[1]);
  }
}

function desk() {
  const layer = new Layer(72, 46);
  rect(layer, 4, 16, 68, 44, (x) => (x % 16 < 2 ? WOOD[3] : WOOD[2]));
  rect(layer, 1, 10, 71, 18, WOOD[0]);
  rect(layer, 10, 4, 28, 10, SPINES[1][0]);
  rect(layer, 12, 1, 26, 4, SPINES[0][0]);
  rect(layer, 40, 7, 58, 10, PAPER[0]);
  rect(layer, 62, 3, 66, 10, INK[1]);
  return finish(layer);
}

function lectern() {
  const layer = new Layer(48, 48);
  rect(layer, 20, 22, 28, 44, WOOD[2]);
  rect(layer, 12, 42, 36, 46, WOOD[1]);
  layer.polygon(
    [
      [3, 14],
      [23, 18],
      [23, 30],
      [3, 25],
    ],
    PAPER[0],
  );
  layer.polygon(
    [
      [45, 14],
      [25, 18],
      [25, 30],
      [45, 25],
    ],
    PAPER[1],
  );
  rect(layer, 23, 17, 25, 31, SPINES[0][1]);
  for (const [x, y] of [
    [9, 19],
    [15, 23],
    [33, 21],
    [38, 18],
  ])
    layer.ellipse(x, y, 2.5, 2, INK[3]);
  return finish(layer);
}

function candle() {
  return sheet(16, 32, 2, (layer, frame) => {
    rect(layer, 6, 14, 10, 28, (x) => (x > 7 ? PAPER[2] : PAPER[0]));
    rect(layer, 3, 27, 13, 31, WOOD[1]);
    layer.ellipse(8 + frame * 0.6, 8, 3, 5 - frame * 0.6, FIRE[2]);
    layer.ellipse(8 + frame * 0.6, 9, 1.4, 2.6, FIRE[0]);
  });
}

function flame() {
  return sheet(32, 40, 2, (layer, frame) => {
    for (const [x, high, wide] of [
      [9, 24, 7],
      [22, 20, 7],
      [16, 34, 9],
    ]) {
      const tip = 38 - high + (frame ? (x % 3) * 3 - 2 : 0);
      layer.polygon(
        [
          [x - wide, 34],
          [x + (frame ? 3 : -3), tip],
          [x + wide, 34],
          [x, 39],
        ],
        FIRE[3],
      );
      layer.polygon(
        [
          [x - wide + 3, 34],
          [x, tip + 10],
          [x + wide - 3, 34],
          [x, 38],
        ],
        FIRE[2],
      );
    }
    layer.ellipse(16, 33, 5, 5, FIRE[1]).ellipse(16, 35, 2.5, 3, FIRE[0]);
  });
}

function pile() {
  const layer = new Layer(48, 30);
  for (const [x, y, w, i] of [
    [4, 22, 24, 0],
    [22, 23, 23, 1],
    [10, 16, 26, 2],
    [16, 10, 20, 3],
    [13, 5, 16, 4],
  ]) {
    rect(layer, x, y, x + w, y + 6, SPINES[i][0]);
    rect(layer, x + 2, y + 2, x + w, y + 4, PAPER[1]);
  }
  return finish(layer);
}

function bridge() {
  const layer = new Layer(84, 196);
  for (let y = 4; y < 190; y += 9)
    rect(layer, 2 + (y % 2) * 2, y, 82 - (y % 3), y + 8, (x, py) =>
      py === y + 3 && x % 6 < 3 && x > 14 && x < 70 ? INK[1] : py === y ? PAPER[0] : PAPER[2],
    );
  for (const x of [0, 78]) rect(layer, x, 0, x + 6, 194, WOOD[1]);
  return finish(layer);
}

function stumps() {
  const layer = new Layer(32, 26);
  for (const x of [8, 23]) {
    rect(layer, x - 6, 8, x + 6, 24, (px) => (px > x ? WOOD[2] : WOOD[1]));
    layer.ellipse(x, 8, 6, 3.5, PAPER[2]).ellipse(x, 8, 3, 1.6, WOOD[0]);
  }
  return finish(layer);
}

function knob() {
  const layer = new Layer(20, 28);
  layer.ellipse(10, 10, 5, 5, '#d8b45a').ellipse(8.5, 8.5, 2, 2, FIRE[0]);
  rect(layer, 9, 17, 12, 24, INK[1]);
  return finish(layer);
}

/** A parede que fecha o salão, e a mesma já com a porta. */
function wall(isOpen) {
  const canvas = new Canvas(34, 220);
  const random = createRandom(7);
  bookcase(canvas, random, 0, 0, 34, 220);
  if (isOpen) {
    for (let y = 56; y < 190; y++)
      for (let x = 0; x < 34; x++) canvas.set(x, y, y < 62 ? WOOD[0] : boards(x, y));
    fill(canvas, 0, 62, 34, 70, INK[2]);
  } else {
    fill(canvas, 3, 8, 31, 212, (x, y) =>
      pick(PAPER, 2.2 + (fractalNoise(x / 5, y / 9) - 0.5) * 2),
    );
  }
  return canvas;
}

function house() {
  const layer = new Layer(112, 96);
  rect(layer, 10, 44, 102, 92, (x, y) => (y % 9 === 0 ? PAPER[3] : x > 74 ? PAPER[1] : PAPER[0]));
  layer.polygon(
    [
      [2, 46],
      [56, 6],
      [110, 46],
    ],
    (_x, y) => (y % 7 < 2 ? SPINES[3][1] : SPINES[3][0]),
  );
  rect(layer, 46, 62, 66, 92, WOOD[2]);
  rect(layer, 18, 56, 36, 72, INK[1]);
  // Falta um pedaço: ninguém terminou de desenhar esta casa.
  for (let y = 56; y < 72; y += 4) rect(layer, 76, y, 78, y + 2, INK[0]);
  for (let x = 76; x < 94; x += 4) rect(layer, x, 56, x + 2, 58, INK[0]);
  return finish(layer);
}

export const PAGINARA_ART = {
  soldier: () => sheet(32, 40, 12, paperSoldier),
  thrower: () => sheet(32, 40, 12, paperThrower),
  eraser: () => sheet(96, 96, 8, eraser),
  desk,
  lectern,
  candle,
  flame,
  pile,
  bridge,
  stumps,
  knob,
  wall: () => wall(false),
  'wall-open': () => wall(true),
  house,
};
