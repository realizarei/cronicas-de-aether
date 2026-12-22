// Desenha o logo do jogo: letras próprias, com o fragmento da Estrela no lugar da barra do A.
import { mkdirSync } from 'node:fs';
import { insidePolygon, rampColor } from './noise.mjs';
import { Canvas } from './png.mjs';

const WIDTH = 216;
const HEIGHT = 74;
const LETTER_TOP = 24;
const LETTER_HEIGHT = 40;
const rect = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

// Cada letra é uma lista de polígonos; `cut` remove área.
const stemWithSerifs = (x) => [
  rect(x, 0, x + 8, 40),
  [
    [x - 3, 0],
    [x + 11, 0],
    [x + 8, 4],
    [x, 4],
  ],
  [
    [x, 36],
    [x + 8, 36],
    [x + 11, 40],
    [x - 3, 40],
  ],
];
const LETTERS = {
  A: {
    width: 38,
    add: [
      [
        [17, 0],
        [21, 7],
        [8, 40],
        [3, 40],
      ],
      [
        [15, 0],
        [22, 0],
        [36, 40],
        [26, 40],
      ],
      [
        [2, 36],
        [9, 36],
        [12, 40],
        [-1, 40],
      ],
      [
        [25, 36],
        [35, 36],
        [39, 40],
        [22, 40],
      ],
    ],
    cut: [],
  },
  E: {
    width: 28,
    add: [
      ...stemWithSerifs(3),
      [
        [8, 0],
        [26, 0],
        [26, 10],
        [21, 4],
        [8, 4],
      ],
      [
        [8, 18],
        [16, 18],
        [20, 14],
        [20, 26],
        [16, 22],
        [8, 22],
      ],
      [
        [8, 36],
        [21, 36],
        [27, 29],
        [27, 40],
        [8, 40],
      ],
    ],
    cut: [],
  },
  T: {
    width: 34,
    add: [
      [
        [0, 0],
        [33, 0],
        [33, 11],
        [27, 5],
        [6, 5],
        [0, 11],
      ],
      rect(12.5, 0, 20.5, 40),
      [
        [12.5, 36],
        [20.5, 36],
        [24, 40],
        [9, 40],
      ],
    ],
    cut: [],
  },
  H: {
    width: 35,
    add: [...stemWithSerifs(3), ...stemWithSerifs(23), rect(8, 18, 26, 22)],
    cut: [],
  },
  R: {
    width: 34,
    add: [
      ...stemWithSerifs(3),
      [
        [8, 0],
        [20, 0],
        [26, 3],
        [29, 8],
        [29, 13],
        [26, 18],
        [20, 22],
        [8, 22],
      ],
      [
        [12, 20],
        [21, 20],
        [34, 40],
        [24, 40],
      ],
    ],
    cut: [
      [
        [11, 4],
        [17, 4],
        [20, 7],
        [21, 11],
        [20, 15],
        [17, 18],
        [11, 18],
      ],
    ],
  },
};
const RAMP = ['#ffffff', '#fff3cf', '#ffdf94', '#ffc861', '#e39a4a', '#b5663f'];

const canvas = new Canvas(WIDTH, HEIGHT);
const filled = new Set();
const key = (x, y) => y * 1000 + x;

let cursor = 7;
for (const name of 'AETHER') {
  const letter = LETTERS[name];
  for (let y = 0; y < LETTER_HEIGHT; y++) {
    for (let x = -4; x < letter.width + 4; x++) {
      const inside = (polygon) => insidePolygon(polygon, x + 0.5, y + 0.5);
      if (letter.add.some(inside) && !letter.cut.some(inside))
        filled.add(key(cursor + x, LETTER_TOP + y));
    }
  }
  cursor += letter.width + 1;
}

const paintOutline = (reach, color) => {
  for (const cell of filled) {
    const x = cell % 1000;
    const y = Math.floor(cell / 1000);
    for (let dy = -reach; dy <= reach + 2; dy++) {
      for (let dx = -reach; dx <= reach; dx++) {
        if (Math.abs(dx) + Math.max(0, Math.abs(dy) - (dy > 0 ? 2 : 0)) <= reach + 1)
          canvas.set(x + dx, y + dy, color);
      }
    }
  }
};
paintOutline(2, '#120d30');
paintOutline(1, '#4a2f78');
for (const cell of filled) {
  const x = cell % 1000;
  const y = Math.floor(cell / 1000);
  let color = rampColor(RAMP, ((y - LETTER_TOP) / LETTER_HEIGHT) * 5.2, x, y);
  if (!filled.has(key(x, y - 1)) || !filled.has(key(x - 1, y))) color = '#ffffff';
  if (!filled.has(key(x, y + 1)) || !filled.has(key(x + 1, y))) color = '#9a4f3c';
  canvas.set(x, y, color);
}

// Fragmento turquesa do A.
const gem = { x: 25, y: LETTER_TOP + 27 };
for (let y = -8; y <= 8; y++) {
  for (let x = -6; x <= 6; x++) {
    const reach = Math.abs(x) / 5 + Math.abs(y) / 7;
    if (reach > 1.18) continue;
    let color = x < 0 ? (y < 0 ? '#ffffff' : '#a6f4ee') : y < 0 ? '#6ef3e0' : '#38b6cf';
    if (reach > 1) color = '#120d30';
    canvas.set(gem.x + x, gem.y + y, color);
  }
}

const SMALL = {
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  N: ['#...#', '##..#', '##..#', '#.#.#', '#..##', '#..##', '#...#'],
  I: ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '###'],
  A: ['..#..', '.#.#.', '.#.#.', '#...#', '#####', '#...#', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  ' ': ['...', '...', '...', '...', '...', '...', '...'],
};
const words = 'CRONICAS DE';
const gap = 4;
const smallWidth = [...words].reduce((sum, letter) => sum + SMALL[letter][0].length + gap, -gap);
const smallTop = 9;
const smallLeft = Math.round((WIDTH - smallWidth) / 2);
const small = [];
let left = smallLeft;
[...words].forEach((letter, index) => {
  SMALL[letter].forEach((row, y) => {
    [...row].forEach((cell, x) => {
      if (cell === '#') small.push([left + x, smallTop + y]);
    });
  });
  if (index === 2)
    small.push([left + 2, smallTop - 3], [left + 1, smallTop - 2], [left + 3, smallTop - 2]);
  left += SMALL[letter][0].length + gap;
});
const drawRule = (from, to) => {
  for (let x = Math.min(from, to); x <= Math.max(from, to); x++) small.push([x, smallTop + 3]);
  for (const [dx, dy] of [
    [0, -1],
    [0, 1],
  ])
    small.push([from + dx, smallTop + 3 + dy]);
};
drawRule(smallLeft - 9, smallLeft - 38);
drawRule(smallLeft + smallWidth + 8, smallLeft + smallWidth + 37);
for (const [x, y] of small)
  for (let dy = -1; dy <= 2; dy++)
    for (let dx = -1; dx <= 1; dx++) canvas.set(x + dx, y + dy, '#120d30');
for (const [x, y] of small) canvas.set(x, y, y > smallTop + 4 ? '#8be8e4' : '#dffcf8');

canvas.save('public/assets/title/logo.png');
// Versão grande e transparente, para divulgação.
mkdirSync('docs/imagens/logo', { recursive: true });
canvas.scaled(8).save('docs/imagens/logo/nome.png');
