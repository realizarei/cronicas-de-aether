// Desenha as expressões que entram por cima dos retratos, em public/assets/ui/mood-*.png.
// Uso: node tools/art/moods.mjs
import { Canvas } from './png.mjs';

/** A moldura tem 36 pixels de arte. Os olhos caem em x 14 e 21, na altura 17; a boca, na 22. */
const SIZE = 36;
const [INK, RED, TEETH, TEAR, SHINE, CHEEK] = [
  '#1a1024',
  '#a8323e',
  '#fff6e2',
  '#7fd0f0',
  '#e4fbff',
  '#f08a8a',
];

const draw = (name, dots) => {
  const canvas = new Canvas(SIZE, SIZE);
  for (const [color, points] of dots) for (const [x, y] of points) canvas.set(x, y, color);
  canvas.save(`public/assets/ui/mood-${name}.png`);
};
const row = (x0, x1, y) => Array.from({ length: x1 - x0 + 1 }, (_, i) => [x0 + i, y]);

draw('laugh', [
  [
    INK,
    [
      ...row(16, 20, 21),
      [15, 21],
      [21, 21],
      [16, 23],
      [20, 23],
      ...row(17, 19, 24),
      [16, 22],
      [20, 22],
    ],
  ],
  [TEETH, row(16, 20, 21)],
  [RED, [...row(17, 19, 22), ...row(17, 19, 23)]],
  [CHEEK, [...row(12, 13, 20), ...row(23, 24, 20)]],
]);
draw('shout', [
  // Sobrancelhas para dentro, boca escancarada.
  [
    INK,
    [
      [12, 13],
      [13, 13],
      [14, 14],
      [15, 15],
      [21, 15],
      [22, 14],
      [23, 13],
      [24, 13],
    ],
  ],
  [
    INK,
    [
      ...row(16, 20, 21),
      [15, 22],
      [21, 22],
      [15, 23],
      [21, 23],
      ...row(16, 20, 25),
      [15, 24],
      [21, 24],
    ],
  ],
  [TEETH, row(16, 20, 22)],
  [RED, [...row(16, 20, 23), ...row(16, 20, 24)]],
]);
draw('sad', [
  [
    INK,
    [
      [12, 15],
      [13, 14],
      [14, 13],
      [15, 13],
      [21, 13],
      [22, 13],
      [23, 14],
      [24, 15],
    ],
  ],
  [INK, [...row(17, 19, 22), [16, 23], [20, 23]]],
  [
    TEAR,
    [
      [13, 20],
      [13, 21],
      [12, 22],
      [13, 22],
      [14, 22],
      [13, 23],
    ],
  ],
  [SHINE, [[13, 21]]],
]);
draw('scared', [
  [
    INK,
    [
      [12, 14],
      [13, 13],
      [14, 12],
      [15, 12],
      [21, 12],
      [22, 12],
      [23, 13],
      [24, 14],
    ],
  ],
  [
    INK,
    [
      [16, 22],
      [17, 23],
      [18, 22],
      [19, 23],
      [20, 22],
    ],
  ],
  [
    TEAR,
    [
      [26, 12],
      [25, 13],
      [26, 13],
      [27, 13],
      [25, 14],
      [26, 14],
      [27, 14],
      [26, 15],
    ],
  ],
  [SHINE, [[26, 13]]],
]);
