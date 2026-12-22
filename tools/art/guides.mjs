// Desenha os guias em public/assets/characters/guides.png. Uso: node tools/art/guides.mjs [prévia]
// Uma linha por guia; colunas: 2 quadros parado e 2 andando ou voando. Todos olham para a direita.
import { guideFrame, guides } from '../../src/content/guides.ts';
import { bezier, Layer } from './layer.mjs';
import { Canvas } from './png.mjs';
import { INK } from './world/palette.mjs';

const { size: SIZE, columns: COLUMNS } = guideFrame;
const pick = (ramp, light) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];
const ball =
  (ramp, base = 1.2) =>
  (_x, _y, u, v) =>
    pick(ramp, base + u * -0.5 + v * 1.4);
const line = (layer, points, width, color) =>
  layer.stroke(bezier(...points), typeof width === 'function' ? width : () => width, color);
const eye = (layer, x, y, color, tall = 3) => {
  for (let i = 0; i < tall; i++) layer.set(x, y + i, INK).set(x + 1, y + i, i ? color : INK);
  return layer.set(x, y, '#ffffff');
};

const TEAL = ['#c4fff0', '#6fe6cf', '#36b3ae', '#24788c'];
const CREAM = ['#fffbe8', '#ffe9b8', '#e8c088'];
const AMBER = ['#fff0a8', '#ffc861', '#e08a3c', '#a8543a'];
const SMOKE = ['#a9a6d6', '#7572aa', '#504d82', '#383460'];
const NIGHT = ['#efe4ff', '#b9a0ea', '#8468c0', '#584690'];
const FOX = ['#ffd49a', '#ff9f52', '#dd6a3a', '#a04434'];
const DARK = ['#6b4a5c', '#48324c', '#30233c'];

/** Patinhas em par. Andando, elas se alternam. */
function legs(layer, xs, top, ramp, frame) {
  const stride = frame < 2 ? 0 : frame === 2 ? 1 : -1;
  xs.forEach((x, i) => {
    const shift = (i % 2 ? -1 : 1) * stride;
    const up = stride && i % 2 === (frame === 2 ? 0 : 1) ? 1 : 0;
    for (let y = top; y < 30 - up; y++)
      for (let w = 0; w < 2; w++) layer.set(x + w + shift, y, ramp[i % 2 ? 2 : 1]);
  });
}

const DRAW = {
  dragao(layer, frame) {
    const flap = frame % 2;
    // Asa de trás, rabo com ponta e corpo.
    layer.polygon(
      flap
        ? [
            [13, 18],
            [3, 21],
            [8, 25],
            [15, 22],
          ]
        : [
            [13, 18],
            [2, 6],
            [9, 9],
            [16, 16],
          ],
      TEAL[3],
    );
    line(
      layer,
      [
        [11, 23],
        [6, 28],
        [3, 25],
        [4, 20],
      ],
      (t) => 2.4 - t * 1.3,
      (_t, side) => pick(TEAL, 1.8 + side),
    );
    layer.polygon(
      [
        [4, 15],
        [8, 19],
        [4, 22],
        [1, 19],
      ],
      AMBER[1],
    );
    layer.ellipse(14.5, 23, 6.6, 5.8, ball(TEAL));
    layer.ellipse(17, 24.4, 3.8, 4.2, (_x, y) => CREAM[y % 2 ? 1 : 2]);
    layer.ellipse(12, 29, 2.2, 1.6, TEAL[2]).ellipse(18, 29, 2.2, 1.6, TEAL[1]);
    // Cabeça grande, focinho e chifres.
    layer
      .polygon(
        [
          [15, 7],
          [12, 0],
          [19, 6],
        ],
        AMBER[1],
      )
      .polygon(
        [
          [21, 6],
          [21, 0],
          [25, 7],
        ],
        AMBER[0],
      );
    layer.ellipse(20.5, 12.5, 7.6, 6.8, ball(TEAL, 1));
    layer.ellipse(25.5, 15, 4, 3, ball(TEAL, 0.6));
    layer.set(28, 14, TEAL[3]);
    eye(layer, 21, 10, '#ff9f52', 4);
    layer.set(19, 15, '#ff9fb0').set(20, 15, '#ff9fb0');
    for (const [x, y] of [
      [13, 8],
      [11, 13],
      [9, 18],
    ])
      layer.set(x, y, AMBER[1]).set(x + 1, y, AMBER[1]);
    // Asa da frente.
    layer.polygon(
      flap
        ? [
            [15, 20],
            [5, 24],
            [9, 29],
            [17, 24],
          ]
        : [
            [15, 20],
            [5, 4],
            [11, 8],
            [14, 10],
            [18, 19],
          ],
      (x, y) => ((x + y) % 5 === 0 ? AMBER[2] : AMBER[1]),
    );
  },
  gato(layer, frame) {
    const wave = frame % 2;
    line(
      layer,
      [
        [8, 24],
        [2, 23],
        [3 - wave, 15],
        [6 + wave * 2, 11],
      ],
      (t) => 1.9 - t * 0.5,
      (t, side) => (t > 0.8 ? '#fff6e8' : pick(SMOKE, 1.4 + side)),
    );
    legs(layer, [8, 11, 16, 19], 25, SMOKE, frame);
    layer.ellipse(13.5, 23.5, 7.4, 4.6, (x, _y, u, v) =>
      v < 0.1 && x % 4 === 0 ? SMOKE[3] : pick(SMOKE, 1 + v * 1.4 - u * 0.3),
    );
    layer.ellipse(19, 25, 2.6, 3, '#fff6e8');
    layer
      .polygon(
        [
          [14, 12],
          [14, 3],
          [20, 9],
        ],
        SMOKE[1],
      )
      .polygon(
        [
          [22, 9],
          [27, 3],
          [28, 12],
        ],
        SMOKE[1],
      );
    layer
      .polygon(
        [
          [15, 10],
          [15.5, 6],
          [18, 9],
        ],
        '#ff9fb0',
      )
      .polygon(
        [
          [24, 9],
          [26, 6],
          [26.5, 10],
        ],
        '#ff9fb0',
      );
    layer.ellipse(21, 15, 7.8, 6.4, ball(SMOKE, 0.9));
    layer.ellipse(23, 18, 4.4, 2.8, '#fff6e8');
    for (const x of [19, 21, 23]) layer.set(x, 9, SMOKE[3]).set(x, 10, SMOKE[3]);
    if (frame === 1) for (const x of [18, 19, 24, 25]) layer.set(x, 15, INK);
    else {
      eye(layer, 18, 13, '#b4ee7a', 4);
      eye(layer, 24, 13, '#b4ee7a', 4);
    }
    layer.set(22, 17, '#ff7f96').set(23, 17, '#ff7f96');
  },
  coruja(layer, frame) {
    const flap = frame % 2;
    const wing = (s, ramp) =>
      flap
        ? layer.polygon(
            [
              [16 + s * 6, 14],
              [16 + s * 12, 20],
              [16 + s * 9, 27],
              [16 + s * 5, 24],
            ],
            ramp,
          )
        : layer.polygon(
            [
              [16 + s * 5, 16],
              [16 + s * 15, 5],
              [16 + s * 14, 14],
              [16 + s * 8, 21],
            ],
            ramp,
          );
    wing(-1, (x, y) => NIGHT[(x + y) % 4 === 0 ? 3 : 2]);
    wing(1, (x, y) => NIGHT[(x + y) % 4 === 0 ? 2 : 1]);
    layer.polygon(
      [
        [13, 26],
        [19, 26],
        [16, 31],
      ],
      NIGHT[3],
    );
    layer.ellipse(16, 18, 8.4, 9.8, ball(NIGHT, 1.2));
    layer.ellipse(16.6, 22.5, 5.6, 5.4, (x, y) =>
      (x + (y % 4 < 2 ? 0 : 1)) % 3 === 0 && y % 2 ? NIGHT[1] : '#fff6ff',
    );
    layer
      .polygon(
        [
          [8, 11],
          [7, 3],
          [14, 8],
        ],
        NIGHT[1],
      )
      .polygon(
        [
          [24, 11],
          [25, 3],
          [18, 8],
        ],
        NIGHT[1],
      );
    layer.ellipse(12, 14, 4.6, 4.6, '#fff6ff').ellipse(20.5, 14, 4.6, 4.6, '#fff6ff');
    for (const x of [12.4, 21]) {
      layer.ellipse(x, 14, 3, 3.2, AMBER[1]).ellipse(x + 0.4, 14, 1.9, 2.3, INK);
      layer.set(Math.floor(x - 1), 12, '#ffffff');
    }
    layer.polygon(
      [
        [15, 16],
        [18.5, 16],
        [17, 20],
      ],
      AMBER[2],
    );
    layer.set(13, 29, AMBER[2]).set(14, 29, AMBER[2]).set(18, 29, AMBER[2]).set(19, 29, AMBER[2]);
    // Lua na testa.
    layer.set(16, 7, '#fff0a8').set(17, 8, '#fff0a8').set(17, 9, '#fff0a8').set(16, 10, '#fff0a8');
  },
  raposa(layer, frame) {
    const wave = frame % 2;
    line(
      layer,
      [
        [10, 24],
        [4, 27 - wave],
        [0.5, 19],
        [6, 11 + wave],
      ],
      (t) => 1.6 + Math.sin(Math.min(1, t * 1.15) * Math.PI) * 3.4,
      (t, side) => (t > 0.72 ? '#fff6e8' : pick(FOX, 1.3 + side * 1.2)),
    );
    legs(layer, [10, 13, 17, 20], 25, DARK, frame);
    layer.ellipse(15, 23, 7.2, 4.4, ball(FOX, 1.2));
    layer.ellipse(20, 24, 3, 3.4, '#fff6e8');
    layer
      .polygon(
        [
          [14, 12],
          [14, 1],
          [20, 9],
        ],
        FOX[1],
      )
      .polygon(
        [
          [21, 9],
          [26, 1],
          [27, 12],
        ],
        FOX[1],
      );
    layer
      .polygon(
        [
          [14, 5],
          [14, 1],
          [17, 5],
        ],
        DARK[1],
      )
      .polygon(
        [
          [24, 5],
          [26, 1],
          [26.5, 5],
        ],
        DARK[1],
      );
    layer.ellipse(20.5, 14, 7.2, 5.8, ball(FOX, 0.9));
    layer.polygon(
      [
        [15, 16],
        [27, 14],
        [31, 17.5],
        [24, 20.5],
        [18, 20],
      ],
      '#fff6e8',
    );
    layer.polygon(
      [
        [22, 12.5],
        [27, 14],
        [30, 17],
        [24, 16],
      ],
      FOX[1],
    );
    layer.set(30, 16, INK).set(30, 17, INK).set(31, 17, INK);
    if (frame === 1) for (const x of [21, 22]) layer.set(x, 14, INK);
    else eye(layer, 21, 12, '#4a7cba', 4);
  },
};

const sheet = new Canvas(SIZE * COLUMNS, SIZE * guides.length);
guides.forEach(({ id }, row) => {
  const draw = DRAW[id];
  if (!draw) throw new Error(`Falta o desenho de "${id}"`);
  for (let frame = 0; frame < COLUMNS; frame++) {
    const layer = new Layer(SIZE, SIZE);
    draw(layer, frame);
    layer.outline(INK).drawTo(sheet, frame * SIZE, row * SIZE);
  }
});
sheet.save('public/assets/characters/guides.png');
if (process.argv[2]) sheet.scaled(6, '#6f9a5c').save(process.argv[2]);
