import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { INK } from '../world/palette.mjs';
import { COAT, MASK, PLANK, ROOT, SAP, SILK, VELVET } from './palette.mjs';
import { finish, pick, round } from './props.mjs';

const W = 96;
const H = 112;
const MID = W / 2;

/** Quadros do Titereiro: posição das mãos, altura do corpo e rosto. */
const POSES = [
  {
    hands: [
      [14, 62],
      [82, 62],
      [24, 80],
      [72, 80],
    ],
    bob: 0,
  },
  {
    hands: [
      [13, 64],
      [83, 60],
      [23, 82],
      [73, 78],
    ],
    bob: 1,
  },
  {
    hands: [
      [14, 24],
      [82, 24],
      [8, 46],
      [88, 46],
    ],
    bob: -1,
    face: 'open',
  },
  {
    hands: [
      [17, 18],
      [79, 18],
      [6, 40],
      [90, 40],
    ],
    bob: -2,
    face: 'open',
  },
  {
    hands: [
      [22, 92],
      [74, 92],
      [30, 100],
      [66, 100],
    ],
    bob: 8,
    face: 'hurt',
    tilt: 4,
  },
  {
    hands: [
      [24, 94],
      [72, 94],
      [31, 101],
      [65, 101],
    ],
    bob: 9,
    face: 'hurt',
    tilt: -4,
  },
  {
    hands: [
      [30, 58],
      [66, 58],
      [18, 76],
      [78, 76],
    ],
    bob: 0,
    face: 'laugh',
  },
  {
    hands: [
      [33, 54],
      [63, 54],
      [16, 74],
      [80, 74],
    ],
    bob: -2,
    face: 'laugh',
  },
  // Sem ninguém puxando: pendurado, com tudo caído.
  {
    hands: [
      [32, 98],
      [64, 98],
      [38, 104],
      [58, 104],
    ],
    bob: 6,
    face: 'empty',
    tilt: 8,
  },
];

function drawPose({ hands, bob, face, tilt = 0 }) {
  const layer = new Layer(W, H);
  const shoulder = 46 + bob;
  const limb = (from, to, bend) => {
    const elbow = [(from[0] + to[0]) / 2 + bend, (from[1] + to[1]) / 2 + 5];
    layer.stroke(
      bezier(from, elbow, elbow, to),
      () => 2.3,
      (t, side) => pick(PLANK, 1.6 + side * 1.6 + (Math.abs(t - 0.5) < 0.05 ? 2 : 0)),
    );
    layer.ellipse(...elbow, 3.2, 3.2, round(PLANK, 2));
    layer.ellipse(...to, 4, 4, round(MASK));
    // Dedos compridos demais.
    for (const dx of [-4, -1, 2, 5])
      layer.stroke(
        bezier(
          to,
          [to[0] + dx * 1.4, to[1] + 3],
          [to[0] + dx * 1.7, to[1] + 7],
          [to[0] + dx, to[1] + 11],
        ),
        (t) => 1.3 - t * 0.7,
        (t) => MASK[t < 0.5 ? 2 : 3],
      );
  };
  // Dois braços saem de trás do casaco.
  limb([MID - 8, shoulder + 10], hands[2], -9);
  limb([MID + 8, shoulder + 10], hands[3], 9);
  // Casaco comprido, com a barra em tiras de folha seca.
  const hem = 108;
  layer.polygon(
    [
      [MID - 11, shoulder - 2],
      [MID + 11, shoulder - 2],
      [MID + 15, shoulder + 24],
      [MID + 21, hem - 8],
      [MID + 16, hem - 2],
      [MID + 11, hem - 9],
      [MID + 5, hem],
      [MID, hem - 8],
      [MID - 6, hem],
      [MID - 11, hem - 9],
      [MID - 17, hem - 2],
      [MID - 21, hem - 8],
      [MID - 15, shoulder + 24],
    ],
    (x, y) =>
      pick(
        COAT,
        2 + (x - MID) / 12 + Math.sin(x * 0.75 + y / 16) * 0.8 + (fractalNoise(x / 5, y / 9) - 0.5),
      ),
  );
  // Peito de madeira aparecendo pela abertura.
  layer.polygon(
    [
      [MID - 4, shoulder],
      [MID + 4, shoulder],
      [MID + 1, shoulder + 30],
      [MID - 1, shoulder + 30],
    ],
    (_x, y) => PLANK[y % 7 === 0 ? 4 : 1],
  );
  for (const y of [8, 17, 26])
    layer.set(MID - 7, shoulder + y, SAP[1]).set(MID + 6, shoulder + y, SAP[1]);
  // Gola alta.
  for (const side of [-1, 1])
    layer.polygon(
      [
        [MID + side * 3, shoulder + 6],
        [MID + side * 12, shoulder + 2],
        [MID + side * 17, shoulder - 13],
        [MID + side * 9, shoulder - 4],
      ],
      (x) => pick(VELVET, 2 + ((x - MID) * side) / 14),
    );
  limb([MID - 11, shoulder + 3], hands[0], -7);
  limb([MID + 11, shoulder + 3], hands[1], 7);
  drawHead(layer, MID + tilt, shoulder - 15, face);
  return layer.outline(INK);
}

/** Máscara de porcelana quebrada em volta de dois buracos. O sorriso é costurado. */
function drawHead(layer, x, y, face) {
  // Cartola torta, comida de traça.
  layer.ellipse(x, y - 11, 19, 4.6, (_x, _y, u, v) => pick(COAT, 2.2 + u + v));
  layer.polygon(
    [
      [x - 9, y - 11],
      [x - 13, y - 25],
      [x - 9, y - 31],
      [x + 3, y - 28],
      [x + 10, y - 31],
      [x + 9, y - 11],
    ],
    (px, py) => pick(COAT, 1.9 + (px - x) / 7 + (fractalNoise(px / 3, py / 4) - 0.5) * 2),
  );
  layer.polygon(
    [
      [x - 9, y - 12],
      [x - 10.5, y - 16],
      [x + 9.5, y - 17],
      [x + 9, y - 12],
    ],
    (px) => pick(VELVET, 1.6 + (px - x) / 8),
  );
  layer.polygon(
    [
      [x - 11, y - 9],
      [x + 11, y - 9],
      [x + 12, y + 3],
      [x + 7, y + 13],
      [x + 2, y + 18],
      [x - 3, y + 17],
      [x - 8, y + 12],
      [x - 12, y + 2],
    ],
    (px, py) =>
      pick(MASK, 0.8 + (px - x) / 8 + (py - y) / 11 + (fractalNoise(px / 2, py / 3) - 0.5) * 1.2),
  );
  const cut = (points, color = INK) => {
    for (const [dx, dy] of points) layer.set(Math.round(x + dx), Math.round(y + dy), color);
  };
  // Um pedaço da máscara já caiu. Embaixo não há rosto.
  layer.polygon(
    [
      [x + 6, y - 9],
      [x + 12, y - 9],
      [x + 12, y - 3],
      [x + 9, y - 4],
    ],
    INK,
  );
  cut([
    [8, -3],
    [8, -2],
    [7, -1],
    [9, 1],
    [9, 2],
    [10, 3],
    [9, 4],
    [-9, 4],
    [-8, 5],
    [-9, 6],
    [-7, 7],
  ]);
  for (const side of [-1, 1]) {
    const ex = x + side * 5;
    layer.ellipse(ex, y - 1, 3.9, face === 'laugh' ? 3 : 4.8, INK);
    // Tinta que escorreu dos olhos.
    for (let i = 0; i < 9 - side * 2; i++)
      if (i % 4 !== 3) layer.set(Math.round(ex + (i > 5 ? side : 0)), Math.round(y + 3 + i), INK);
    if (face === 'hurt') layer.set(Math.round(ex), Math.round(y), MASK[4]);
    else if (face !== 'empty')
      layer
        .set(Math.round(ex), Math.round(y - 1), '#ffffff')
        .set(Math.round(ex), Math.round(y), VELVET[1])
        .set(Math.round(ex + 1), Math.round(y - 1), VELVET[1]);
  }
  const wide = { open: 8, laugh: 9, hurt: 4, empty: 6 }[face] ?? 8;
  const tall = { open: 4.6, laugh: 3.6, hurt: 2.6, empty: 0.8 }[face] ?? 1.6;
  layer.ellipse(x, y + 9, wide, tall, INK);
  // Pontos da costura, por cima da boca.
  for (let i = -wide + 1; i <= wide - 1; i += 3)
    for (let dy = -tall - 1; dy <= tall + 1; dy++)
      if (Math.abs(dy) > tall - 1.4 || face === undefined)
        layer.set(Math.round(x + i), Math.round(y + 9 + dy), VELVET[3]);
}

function sheet() {
  const canvas = new Canvas(W * POSES.length, H);
  POSES.forEach((pose, i) => {
    drawPose(pose).drawTo(canvas, i * W);
  });
  return canvas;
}

/** Cabeça da marionete gigante: rosto talhado num toco, com a mandíbula solta. */
const giantHead = (open) => () => {
  const layer = new Layer(84, 84, { top: 10 });
  for (const side of [-1, 1]) {
    layer.stroke(
      bezier([42 + side * 16, 22], [42 + side * 28, 18], [42 + side * 26, 6], [42 + side * 36, 2]),
      (t) => 5 - t * 3,
      (_t, s) => pick(ROOT, 1.8 + s * 1.6),
    );
    layer.stroke(
      bezier(
        [42 + side * 26, 14],
        [42 + side * 34, 16],
        [42 + side * 36, 14],
        [42 + side * 40, 17],
      ),
      (t) => 3 - t * 1.6,
      ROOT[1],
    );
  }
  const drop = open ? 9 : 0;
  layer.polygon(
    [
      [21, 52 + drop],
      [63, 52 + drop],
      [58, 70 + drop],
      [26, 70 + drop],
    ],
    (x, y) => pick(PLANK, 2.6 + (x - 42) / 16 + (y % 6 === 0 ? 1 : 0)),
  );
  if (open)
    layer.polygon(
      [
        [24, 50],
        [60, 50],
        [58, 62],
        [26, 62],
      ],
      INK,
    );
  layer.ellipse(42, 34, 27, 25, (x, y, u, v) => {
    const ring = Math.sin(Math.hypot(u * 1.3, v + 0.5) * 17 + fractalNoise(x / 9, y / 9) * 4);
    return pick(PLANK, 1.7 + u * 1.2 + v * 1.1 + (ring > 0.75 ? 1 : 0));
  });
  for (const side of [-1, 1]) {
    layer.ellipse(42 + side * 11, 34, 7, 8, INK);
    layer.ellipse(42 + side * 11, 35, 3.4, 4, (_x, _y, u, v) =>
      pick(SAP, 0.4 + Math.hypot(u, v) * 2),
    );
    layer.polygon(
      [
        [42 + side * 3, 28],
        [42 + side * 20, 20],
        [42 + side * 20, 25],
        [42 + side * 4, 32],
      ],
      ROOT[4],
    );
    layer.ellipse(42 + side * 18, 46, 4, 3, VELVET[1]);
  }
  layer.polygon(
    [
      [38, 38],
      [46, 38],
      [48, 48],
      [36, 48],
    ],
    (x) => pick(PLANK, 1 + (x - 40) / 4),
  );
  for (let i = 0; i < 6; i++) {
    layer.polygon(
      [
        [25 + i * 6, 53],
        [31 + i * 6, 53],
        [28 + i * 6, 59],
      ],
      MASK[1],
    );
    layer.polygon(
      [
        [25 + i * 6, 58 + drop],
        [31 + i * 6, 58 + drop],
        [28 + i * 6, 52 + drop],
      ],
      MASK[2],
    );
  }
  return finish(layer);
};

/** Tronco oco: a gaiola de costelas guarda um casulo até arrebentar. */
const giantBody = (empty) => () => {
  const layer = new Layer(96, 98);
  // Saia de raízes penduradas.
  for (let i = 0; i < 9; i++) {
    const x = 18 + i * 7.5;
    layer.stroke(
      bezier([x, 62], [x + 2, 74], [x - 4, 82], [x + (i % 2 ? 2 : -2), 95 - Math.abs(i - 4) * 3]),
      (t) => 4.4 - t * 3,
      (_t, side) => pick(ROOT, 1.8 + side * 1.6 + (i % 2)),
    );
  }
  layer.polygon(
    [
      [14, 10],
      [82, 10],
      [88, 24],
      [76, 66],
      [20, 66],
      [8, 24],
    ],
    (x, y) => pick(PLANK, 2.1 + (x - 48) / 24 + (fractalNoise(x / 3, y / 24) - 0.5) * 3),
  );
  layer.ellipse(48, 38, 23, 24, INK);
  if (!empty) {
    layer.ellipse(48, 39, 15, 21, (_x, y, u) =>
      pick(SILK, 1.6 + u * 1.7 + (Math.sin(y * 0.9 + u * 3) > 0.5 ? 1 : 0)),
    );
    layer.ellipse(48, 30, 5, 5.5, SILK[3]);
    layer.ellipse(48, 45, 7, 10, SILK[3]);
  }
  for (const [i, y] of [22, 32, 42, 52].entries())
    for (const side of [-1, 1]) {
      const end = empty ? 14 + (i % 2) * 4 : 3;
      layer.stroke(
        bezier(
          [48 + side * 25, y - 3],
          [48 + side * 20, y + 3],
          [48 + side * 10, y + 4],
          [48 + side * end, y + 1],
        ),
        () => 2.4,
        (_t, s) => pick(MASK, 1.4 + s * 1.6),
      );
    }
  for (const side of [-1, 1]) layer.ellipse(48 + side * 36, 16, 9, 9, round(ROOT, 5));
  return finish(layer);
};

/** Mão da marionete. Fechada, é o punho que esmaga. */
const giantHand = (fist) => () => {
  const layer = new Layer(56, 52);
  if (fist) {
    layer.ellipse(28, 30, 22, 18, round(PLANK, 8, 1.4));
    for (let i = 0; i < 4; i++) layer.ellipse(13 + i * 10, 38, 6, 8, round(PLANK, i, 1));
  } else {
    for (const [i, x] of [10, 21, 34, 45].entries())
      layer.stroke(
        bezier([24 + i * 3, 26], [x, 32], [x - 2, 40], [x + 1, 49]),
        (t) => 5 - t * 2,
        (t, side) => pick(PLANK, 1.8 + side * 1.6 + (Math.abs(t - 0.5) < 0.08 ? 2 : 0)),
      );
    layer.ellipse(28, 20, 17, 14, round(PLANK, 8, 1.4));
  }
  layer.ellipse(28, 9, 8, 6, round(ROOT, 6));
  return finish(layer);
};

function bead() {
  const layer = new Layer(18, 18);
  layer.ellipse(9, 9, 7.4, 7.4, round(PLANK, 3, 1));
  return finish(layer);
}

export const PUPPETEER_ART = {
  titereiro: sheet,
  'giant-head': giantHead(false),
  'giant-head-open': giantHead(true),
  'giant-body': giantBody(false),
  'giant-body-empty': giantBody(true),
  'giant-hand': giantHand(false),
  'giant-fist': giantHand(true),
  'giant-bead': bead,
};
