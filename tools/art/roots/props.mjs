import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { INK } from '../world/palette.mjs';
import { CYAN, PINK, PLANK, ROOT, SAP, SILK, VELVET } from './palette.mjs';

export const finish = (layer) => {
  const canvas = new Canvas(layer.fullWidth, layer.fullHeight);
  layer.outline(INK).drawTo(canvas);
  return canvas;
};
export const pick = (ramp, light) =>
  ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];

/** Sombreamento de coisa redonda, com luz vindo de cima à esquerda. */
export const round =
  (ramp, seed = 0, grain = 0.8) =>
  (x, y, u, v) =>
    pick(ramp, 1.7 + u * 1.1 + v * 1.5 + (fractalNoise(x / 4 + seed, y / 4) - 0.5) * grain * 2);

/** Raiz roliça ao longo de uma curva. */
export const rootStroke = (layer, points, from, to, ramp = ROOT) =>
  layer.stroke(
    bezier(...points),
    (t) => from + (to - from) * t,
    (t, side) => pick(ramp, 1.8 + side * 1.6 + (Math.floor(t * 26) % 4 === 0 ? 0.7 : 0)),
  );

function tallFungus() {
  const layer = new Layer(40, 58);
  for (const [x, base, top, r, lean] of [
    [12, 56, 26, 8, -3],
    [29, 56, 34, 7, 3],
    [20, 56, 12, 11, 1],
  ]) {
    layer.stroke(
      bezier([x, base], [x, base - 10], [x + lean, top + 14], [x + lean, top + 4]),
      () => 2.4,
      (_t, side) => pick(SILK, 1.6 + side * 1.6),
    );
    layer.ellipse(x + lean, top + 4, r, r * 0.42, CYAN[4]);
    layer.ellipse(x + lean, top, r, r * 0.78, (px, py, u, v) =>
      v > 0.62 ? CYAN[3] : pick(CYAN, 1.5 + u + v * 1.3 + (fractalNoise(px / 2, py / 2) - 0.5)),
    );
    layer.ellipse(x + lean - r * 0.35, top - r * 0.3, 1.8, 1.2, CYAN[0]);
  }
  return finish(layer);
}

function wideFungus() {
  const layer = new Layer(62, 44);
  layer.stroke(
    bezier([31, 43], [30, 36], [32, 28], [31, 20]),
    (t) => 7 - t * 2,
    (_t, side) => pick(SILK, 1.8 + side * 1.6),
  );
  layer.ellipse(31, 20, 28, 8, (x) => (x % 3 === 0 ? PINK[4] : PINK[3]));
  layer.ellipse(31, 15, 29, 13, (x, y, u, v) =>
    v > 0.66
      ? PINK[3]
      : pick(PINK, 1.9 + u * 0.9 + v * 1.5 + (fractalNoise(x / 5, y / 4) - 0.5) * 1.4),
  );
  for (const [x, y, rx, ry] of [
    [18, 12, 4, 2.4],
    [32, 7, 5, 2.2],
    [45, 14, 3.4, 2],
  ])
    layer.ellipse(x, y, rx, ry, PINK[0]);
  return finish(layer);
}

function smallFungus() {
  const layer = new Layer(24, 18);
  for (const [x, top, r, ramp] of [
    [6, 9, 4, CYAN],
    [17, 7, 5, PINK],
    [11, 12, 3, CYAN],
  ]) {
    for (let y = top; y < 17; y++) layer.set(x, y, SILK[1]).set(x + 1, y, SILK[2]);
    layer.ellipse(x + 0.5, top, r, r * 0.72, (_x, _y, u, v) => pick(ramp, 1.4 + u + v));
  }
  return finish(layer);
}

/** Bulbo cheio de seiva. Depois de estourado, sobra a casca murcha. */
const bulb = (spent) => () => {
  const layer = new Layer(44, 46);
  for (const side of [-1, 1])
    rootStroke(
      layer,
      [
        [22 + side * 5, 38],
        [22 + side * 13, 34],
        [22 + side * 16, 42],
        [22 + side * 20, 44],
      ],
      3.4,
      1,
    );
  if (spent) {
    layer.ellipse(22, 38, 13, 7, round(ROOT, 3));
    layer.ellipse(22, 35, 9, 3.4, SAP[4]);
    for (const [x, y] of [
      [13, 27],
      [20, 24],
      [29, 26],
    ])
      rootStroke(
        layer,
        [
          [x + 1, 37],
          [x, 33],
          [x - 1, 30],
          [x, y],
        ],
        2.6,
        0.8,
      );
    return finish(layer);
  }
  layer.ellipse(22, 25, 14.5, 17, (x, y, u, v) =>
    pick(SAP, 0.9 + Math.hypot(u + 0.25, v + 0.2) * 2 + (fractalNoise(x / 4, y / 5) - 0.5) * 1.6),
  );
  for (const bend of [-11, 0, 11])
    layer.stroke(
      bezier([22, 6], [22 + bend * 1.5, 14], [22 + bend * 1.5, 34], [22 + bend * 0.5, 42]),
      (t) => 1 + t * 1.6,
      (_t, side) => pick(ROOT, 1.8 + side * 1.6),
    );
  layer.ellipse(22, 6, 4, 4, round(ROOT, 1));
  layer.ellipse(15, 17, 2.4, 4, SAP[0]);
  return finish(layer);
};

/** Emaranhado de raízes com espinhos que fecha um túnel. */
function gate() {
  const layer = new Layer(108, 78, { top: 10, side: 8 });
  const strands = [
    [[4, 76], [10, 20], [44, 74], [104, 30], 6],
    [[104, 76], [96, 24], [60, 70], [4, 28], 6],
    [[22, 77], [24, 40], [16, 24], [30, 6], 5.4],
    [[84, 77], [88, 44], [80, 26], [78, 5], 5.4],
    [[52, 77], [40, 50], [66, 34], [54, 2], 6.4],
    [[4, 58], [40, 40], [70, 66], [104, 54], 5],
  ];
  for (const [a, b, c, d, w] of strands) {
    rootStroke(layer, [a, b, c, d], w, w * 0.62);
    const curve = bezier(a, b, c, d);
    for (const t of [0.2, 0.4, 0.6, 0.8]) {
      const [x, y] = curve(t);
      const side = Math.floor(t * 10) % 4 ? 1 : -1;
      layer.polygon(
        [
          [x - 3, y],
          [x + 3, y],
          [x + side * 5, y - 9],
        ],
        ROOT[0],
      );
    }
  }
  layer.ellipse(54, 44, 9, 9, (_x, _y, u, v) => pick(SAP, 0.6 + Math.hypot(u, v) * 3));
  return finish(layer);
}

const cocoon = (open) => () => {
  const layer = new Layer(44, 62, { top: 10 });
  for (const side of [-1, 1])
    layer.stroke(
      bezier([22, 4], [22 + side * 3, 2], [22 + side * 10, 2], [22 + side * 17, 0]),
      () => 1,
      SILK[2],
    );
  layer.ellipse(22, 33, 15, 27, (x, y, u, v) => {
    const thread = Math.sin(y * 0.9 + u * 3 + fractalNoise(x / 9, y / 9) * 5);
    return pick(SILK, 1.5 + u * 1.7 + v * 0.7 + (thread > 0.55 ? 1 : 0));
  });
  if (open) {
    layer.ellipse(22, 34, 9.5, 21, (_x, _y, u) => SILK[u > 0.5 ? 4 : 5]);
    for (const [x, y, dx] of [
      [13, 18, -6],
      [31, 26, 6],
      [13, 44, -5],
      [30, 48, 7],
    ])
      layer.stroke(
        bezier([x, y], [x + dx, y], [x + dx, y + 5], [x + dx * 1.4, y + 9]),
        () => 1.4,
        SILK[1],
      );
  } else {
    // Silhueta de quem está dentro.
    layer.ellipse(22, 22, 6, 6.5, SILK[3]);
    layer.ellipse(22, 39, 8, 13, (_x, y) => (y % 5 === 0 ? SILK[1] : SILK[3]));
  }
  return finish(layer);
};

/** Cipó que sobe até um buraco com luz do dia. */
function vineUp() {
  const layer = new Layer(48, 122, { top: 10 });
  rootStroke(
    layer,
    [
      [18, 121],
      [30, 84],
      [8, 46],
      [22, 0],
    ],
    4,
    3.2,
  );
  rootStroke(
    layer,
    [
      [31, 121],
      [16, 80],
      [36, 44],
      [27, 0],
    ],
    3.4,
    2.6,
  );
  for (let y = 12; y < 116; y += 13)
    for (let x = 12; x < 36; x++)
      layer
        .set(x, y + Math.round(Math.sin(x / 7)), x < 24 ? ROOT[0] : ROOT[1])
        .set(x, y + 1, ROOT[3]);
  for (const [x, y] of [
    [10, 30],
    [36, 52],
    [9, 74],
    [38, 92],
  ])
    layer.ellipse(x, y, 5, 3, (_x, _y, u) => (u < 0 ? '#d6ee86' : '#6fb25e'));
  return finish(layer);
}

/** Espectadores de madeira: cabeça redonda, corpo de carretel e cada um com um enfeite. */
const seatPuppet =
  (kind, face = false) =>
  () => {
    const layer = new Layer(34, 46);
    const cloth = [VELVET, CYAN, PINK][kind];
    layer.polygon(
      [
        [8, 45],
        [11, 25],
        [23, 25],
        [26, 45],
      ],
      (x, y) => pick(cloth, 2 + (x - 17) / 6 + (y % 6 === 0 ? 1 : 0)),
    );
    for (const side of [-1, 1]) {
      layer.ellipse(17 + side * 10, 30, 3, 4, round(PLANK));
      layer.ellipse(17 + side * 11, 37, 2.6, 3.6, round(PLANK));
    }
    layer.ellipse(17, 14, 10.5, 10.5, round(PLANK, kind * 9, 1.4));
    // De costas, com a emenda da cabeça à mostra. No fim do espetáculo, viram o rosto.
    if (face) {
      for (const side of [-1, 1]) {
        layer.ellipse(17 + side * 4.4, 14, 3, 3.6, INK);
        layer.ellipse(17 + side * 4.4, 14, 1.5, 1.8, SAP[0]);
      }
      for (let x = -4; x <= 4; x++) layer.set(17 + x, 20 - Math.round((x * x) / 9), INK);
    } else for (let y = 6; y < 23; y++) if (y % 4 !== 0) layer.set(17, y, PLANK[4]);
    if (kind === 0)
      layer.polygon(
        [
          [7, 9],
          [27, 9],
          [23, 1],
          [11, 1],
        ],
        (x) => pick(VELVET, 2 + (x - 17) / 5),
      );
    if (kind === 1)
      for (const side of [-1, 1]) layer.ellipse(17 + side * 8, 5, 4, 4, round(PLANK, 2));
    if (kind === 2)
      for (const x of [10, 14, 20, 24])
        layer.polygon(
          [
            [x - 2, 7],
            [x + 2, 7],
            [x, 0],
          ],
          ROOT[1],
        );
    return finish(layer);
  };

/** Metade da cortina, de pétalas de fungo. A outra metade é o espelho. */
function curtain() {
  const layer = new Layer(230, 150);
  for (let x = 0; x < 230; x++) {
    const fold = Math.sin(x / 7.5 + Math.sin(x / 31) * 1.6);
    const hem = 142 + Math.round(fold * 4);
    for (let y = 0; y < hem; y++) {
      const drape = Math.sin(x / 7.5 + Math.sin(x / 31) * 1.6 + y / 90);
      const trim = y > hem - 11 && y < hem - 7;
      layer.set(
        x,
        y,
        trim
          ? SAP[drape > 0 ? 1 : 2]
          : pick(
              VELVET,
              2.7 - drape * 1.7 + (fractalNoise(x / 6, y / 22) - 0.5) * 1.2 - (y > 60 ? 0.3 : 0),
            ),
      );
    }
  }
  return finish(layer);
}

/** Bambolina no alto do palco, com a máscara de riso. */
function valance() {
  const layer = new Layer(500, 62);
  for (let x = 0; x < 500; x++) {
    const swag = Math.abs(Math.sin((x / 500) * Math.PI * 6));
    const hem = 20 + Math.round(swag * 28);
    for (let y = 0; y < hem; y++) {
      const fold = Math.sin(y / 3.4 - swag * 5);
      layer.set(
        x,
        y,
        y > hem - 5 ? SAP[fold > 0 ? 1 : 2] : pick(VELVET, 2.4 - fold * 1.2 + y / 40),
      );
    }
  }
  layer.ellipse(250, 28, 23, 26, round(PLANK, 4));
  layer.ellipse(250, 27, 19, 22, round(SILK, 1, 0.3));
  for (const side of [-1, 1]) layer.ellipse(250 + side * 8, 22, 4.4, 5.4, INK);
  for (let x = -10; x <= 10; x++)
    for (let y = 0; y < 5; y++) layer.set(250 + x, 41 - Math.round((x * x) / 16) + y, INK);
  return finish(layer);
}

export const ROOTS_ART = {
  'fungus-tall': tallFungus,
  'fungus-wide': wideFungus,
  'fungus-small': smallFungus,
  bulb: bulb(false),
  'bulb-spent': bulb(true),
  gate,
  cocoon: cocoon(false),
  'cocoon-open': cocoon(true),
  'vine-up': vineUp,
  'puppet-a': seatPuppet(0),
  'puppet-b': seatPuppet(1),
  'puppet-c': seatPuppet(2),
  'puppet-a-face': seatPuppet(0, true),
  'puppet-b-face': seatPuppet(1, true),
  'puppet-c-face': seatPuppet(2, true),
  curtain,
  valance,
};
