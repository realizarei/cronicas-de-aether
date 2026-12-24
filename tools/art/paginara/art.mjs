import { Layer } from '../layer.mjs';
import { createRandom, fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { pick } from '../roots/props.mjs';
import { eraser } from './eraser.mjs';
import { BLUE, FIRE, fill, GREEN, INK, LINE, PAPER, RED, SPINES, WOOD } from './palette.mjs';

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
const boards = (x, y) => {
  const row = Math.floor(y / 16);
  if (y % 16 === 0 || (x + row * 37) % 64 === 0) return WOOD[3];
  return pick(WOOD, 1.4 + (fractalNoise(x / 14 + row * 7, y / 2.5) - 0.5) * 1.8);
};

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

/** Casa de papel dobrado: metade pintada, metade ainda só a lápis. */
function house() {
  const layer = new Layer(128, 116);
  const cut = (y) => 74 + Math.sin(y / 6) * 5;
  // A parte que ficou só no traço.
  for (const [a, b] of [
    [
      [74, 60],
      [114, 60],
    ],
    [
      [114, 60],
      [114, 112],
    ],
    [
      [74, 112],
      [116, 112],
    ],
    [
      [64, 10],
      [124, 60],
    ],
    [
      [86, 74],
      [86, 94],
    ],
    [
      [86, 74],
      [104, 74],
    ],
    [
      [104, 74],
      [104, 94],
    ],
    [
      [86, 94],
      [104, 94],
    ],
    [
      [86, 84],
      [104, 84],
    ],
  ])
    layer.stroke(
      (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
      () => 0.9,
      (t) => (Math.floor(t * 16) % 5 === 4 ? null : INK[0]),
    );
  rect(layer, 14, 58, 82, 113, (x, y) =>
    x > cut(y)
      ? null
      : y % 11 === 0
        ? PAPER[3]
        : x > 58
          ? PAPER[1]
          : pick(PAPER, 0.4 + (fractalNoise(x / 6, y / 6) - 0.5) * 2 + (y < 66 ? 1.5 : 0)),
  );
  layer.polygon(
    [
      [4, 62],
      [60, 8],
      [66, 8],
      [96, 62],
    ],
    (x, y) => {
      if (x > cut(y) + 8) return null;
      const row = Math.floor(y / 7);
      const tile = (x + (row % 2) * 5) % 10;
      return y % 7 === 6 || tile === 0
        ? BLUE[3]
        : pick(BLUE, 1 + x / 60 + (fractalNoise(x / 4, y / 4) - 0.5) * 1.4);
    },
  );
  rect(layer, 22, 20, 32, 42, (x) => (x > 28 ? RED[2] : RED[1]));
  rect(layer, 46, 78, 66, 113, (x) => (x % 5 === 0 ? WOOD[3] : WOOD[1]));
  layer.ellipse(56, 78, 10, 8, WOOD[1]).ellipse(62, 97, 1.6, 1.6, PAPER[0]);
  rect(layer, 21, 74, 40, 92, WOOD[3]);
  rect(layer, 23, 76, 38, 90, (x, y) => (x === 30 || y === 83 ? WOOD[3] : FIRE[1]));
  rect(layer, 19, 92, 42, 95, WOOD[1]);
  return finish(layer);
}

/** Árvore de livro infantil que abre em pé, com o apoio de papelão atrás. */
function tree() {
  const layer = new Layer(64, 84);
  layer.polygon(
    [
      [40, 80],
      [56, 80],
      [38, 48],
    ],
    PAPER[3],
  );
  rect(layer, 27, 46, 36, 81, (x) => (x > 32 ? WOOD[2] : WOOD[1]));
  for (const [x, y, r] of [
    [20, 40, 15],
    [44, 38, 15],
    [32, 22, 18],
    [31, 44, 14],
  ])
    layer.ellipse(x, y, r, r * 0.9, (px, py, u, v) =>
      Math.hypot(u, v) > 0.9
        ? PAPER[0]
        : pick(GREEN, 1 + u * 0.9 + v * 1.2 + ((px + py) % 5 === 0 ? 0.8 : 0)),
    );
  return finish(layer);
}

/** Torre de livros largados no chão, com uma vela em cima. */
function tower() {
  const layer = new Layer(44, 70);
  for (let i = 0; i < 9; i++) {
    const wide = 30 - i * 1.4 - (i % 3) * 3;
    const x = 22 - wide / 2 + Math.sin(i * 2.4) * 3;
    const y = 62 - i * 6;
    const [light, dark] = SPINES[i % SPINES.length];
    rect(layer, x, y, x + wide, y + 6, (_px, py) => (py > y + 4 ? dark : light));
    rect(layer, x + wide - 6, y + 1, x + wide, y + 4, PAPER[1]);
  }
  rect(layer, 19, 3, 24, 14, (x) => (x > 21 ? PAPER[2] : PAPER[0]));
  return finish(layer);
}

export const PAGINARA_ART = {
  soldier: () => sheet(32, 40, 12, paperSoldier),
  thrower: () => sheet(32, 40, 12, paperThrower),
  eraser,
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
  tree,
  tower,
};
