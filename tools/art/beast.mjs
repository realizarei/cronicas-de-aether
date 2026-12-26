// Desenha os interlúdios em public/assets/beast. Uso: node tools/art/beast.mjs [prévias] [só este desenho]
import { bezier } from './layer.mjs';
import { createRandom, fractalNoise, rampColor } from './noise.mjs';
import { Canvas } from './png.mjs';
import { pick } from './roots/props.mjs';
import { saveKingdom } from './saveKingdom.mjs';
import { fill, line, rect, sheet } from './sheet.mjs';

const [W, H] = [480, 270];
// Noite sem lua. O escuro é o dele, #08060D, e a borda lilás é a única coisa que o recorta.
const GRASS = ['#4c6a64', '#36504f', '#273c40', '#1c2c33', '#141f28', '#0e151e'];
const DIRT = ['#7a6a70', '#5c4e58', '#443a48', '#322a3a', '#241e2e', '#181422'];
const DARK = ['#8578c0', '#544888', '#35304c', '#231d36', '#15111f', '#0a0811'];
const WOOD = ['#8a7074', '#66505a', '#4a3a48', '#352a38', '#241c2a', '#17121c'];
const WARM = ['#fff0c0', '#ffc861', '#d88c48', '#8c5440', '#4c3038'];
const PETAL = ['#ffe6ee', '#f4a8c0', '#c86c94', '#84406c'];
const LEAF = ['#8cc084', '#4c8060', '#2c5048'];
const LINE = '#07050c';

/** O chão da noite: capim escuro, com tufos e uma trilha gasta. */
const field = () => {
  const canvas = new Canvas(W, H);
  const random = createRandom(311);
  fill(canvas, 0, 0, W, H, (x, y) =>
    rampColor(
      GRASS,
      2.2 +
        (fractalNoise(x / 46, y / 30) - 0.5) * 3 +
        Math.hypot((x - 240) / 260, (y - 130) / 170) * 1.7,
      x,
      y,
    ),
  );
  for (let i = 0; i < 620; i++) {
    const [x, y] = [Math.floor(random() * W), Math.floor(random() * H)];
    const tall = 2 + Math.floor(random() * 4);
    const far = Math.hypot((x - 240) / 260, (y - 130) / 170);
    for (let k = 0; k < tall; k++)
      canvas.set(
        x + (k > 2 ? (i % 2 ? 1 : -1) : 0),
        y - k,
        rampColor(GRASS, 1 + far * 2.4 + k * -0.3, x, y),
      );
  }
  return canvas;
};

/** Terra lisa, para o dedo escrever. */
const dirt = () => {
  const canvas = new Canvas(W, H);
  const random = createRandom(77);
  fill(canvas, 0, 0, W, H, (x, y) => {
    const far = Math.hypot((x - 240) / 270, (y - 136) / 150);
    if (far + (fractalNoise(x / 20, y / 20) - 0.5) * 0.24 > 0.98)
      return rampColor(GRASS, 3 + far + (fractalNoise(x / 9, y / 9) - 0.5) * 2, x, y);
    return rampColor(DIRT, 1.7 + far * 1.8 + (fractalNoise(x / 34, y / 16) - 0.5) * 1.7, x, y);
  });
  for (let i = 0; i < 120; i++) {
    const [x, y] = [Math.floor(60 + random() * 360), Math.floor(40 + random() * 190)];
    canvas.set(x, y, DIRT[0]);
    canvas.set(x, y + 1, DIRT[4]);
  }
  return canvas;
};

/** A padaria fechada há cem anos, vista por alguém alto demais para a porta. */
const bakery = () => {
  const canvas = new Canvas(W, H);
  fill(canvas, 0, 0, W, 176, (x, y) =>
    rampColor(DARK, 4.6 - (y / 176) * 1.2 + (fractalNoise(x / 60, y / 30) - 0.5), x, y),
  );
  for (let i = 0; i < 40; i++) canvas.set((i * 97) % W, (i * 41) % 90, i % 4 ? DARK[1] : DARK[0]);
  fill(canvas, 0, 170, W, H, (x, y) =>
    rampColor(
      DIRT,
      2 + (y - 170) / 60 + (fractalNoise(x / 30, y / 9) - 0.5) * 2 + Math.abs(x - 240) / 300,
      x,
      y,
    ),
  );
  const plank = (x, y) =>
    y % 13 < 1.2 || (x + Math.floor(y / 13) * 37) % 74 < 1
      ? 4.4
      : 2.3 + ((y % 13) / 13) * 0.8 + (fractalNoise(x / 20, y / 3) - 0.5) * 1.4;
  fill(canvas, 104, 62, 376, 190, (x, y) => rampColor(WOOD, plank(x, y), x, y));
  // O telhado, com um rombo.
  for (let y = 24; y < 72; y++)
    for (let x = 84 + Math.floor((72 - y) * 0.7); x < 396 - Math.floor((72 - y) * 0.7); x++) {
      if (Math.hypot((x - 318) / 26, (y - 44) / 13) + (fractalNoise(x / 6, y / 6) - 0.5) * 0.7 < 1)
        continue;
      const tile = (x + (Math.floor(y / 8) % 2) * 9) % 18;
      canvas.set(
        x,
        y,
        rampColor(
          WOOD,
          (y % 8 < 1.5 || tile < 1 ? 5 : 2.9) + (fractalNoise(x / 9, y / 5) - 0.5) * 1.3,
          x,
          y,
        ),
      );
    }
  // A porta e o degrau onde ele senta.
  fill(canvas, 208, 100, 272, 190, (x, y) =>
    x < 212 || x > 267 || y < 104
      ? WOOD[1]
      : rampColor(WOOD, 3.4 + ((x - 212) % 14 < 1 ? 1.5 : 0) + (y - 104) / 120, x, y),
  );
  canvas.set(260, 148, WARM[2]);
  canvas.set(261, 148, WARM[3]);
  fill(canvas, 190, 190, 290, 200, (x, y) => rampColor(DIRT, y < 193 ? 0.6 : 2.4, x, y));
  // Vitrine com um prato vazio.
  for (const [x0, x1] of [
    [126, 188],
    [292, 354],
  ]) {
    fill(canvas, x0, 104, x1, 156, (x, y) =>
      x < x0 + 3 || x > x1 - 4 || y < 107 || y > 152 || Math.abs(x - (x0 + x1) / 2) < 1.5
        ? WOOD[1]
        : rampColor(DARK, 4.4 - (Math.abs(((x + y) % 40) - 6) < 3 ? 1.4 : 0), x, y),
    );
  }
  fill(canvas, 306, 146, 332, 150, () => DIRT[0]);
  // Placa: um pão, sem nome.
  fill(canvas, 204, 74, 276, 94, (x, y) =>
    x < 206 || x > 273 || y < 76 || y > 91 ? WOOD[0] : WOOD[3],
  );
  for (let y = 78; y < 90; y++)
    for (let x = 222; x < 258; x++)
      if (Math.hypot((x - 240) / 17, (y - 85) / 5.6) < 1)
        canvas.set(x, y, (x + y * 2) % 11 < 2 ? WARM[3] : WARM[2]);
  return canvas;
};

/** A mão dele, vista de cima: aberta, fechando e fechada. */
const paw = () =>
  sheet(
    170,
    190,
    3,
    (layer, frame) => {
      const shade = (_t, u, x, y) =>
        pick(DARK, 3.2 + u * 1.5 + (fractalNoise(x / 9, y / 9) - 0.5) * 1.6);
      layer.stroke(bezier([85, 200], [80, 170], [88, 145], [85, 112]), (t) => 44 - t * 12, shade);
      layer.ellipse(85, 98, 34, 28, (x, y, u, v) =>
        pick(DARK, 3 + u + v * 0.8 + (fractalNoise(x / 9, y / 9) - 0.5) * 1.6),
      );
      const curl = [0, 0.55, 1][frame];
      for (let i = 0; i < 4; i++) {
        const root = [60 + i * 17, 84 - Math.sin((i / 3) * Math.PI) * 10];
        const spread = (i - 1.5) * 15;
        const long = i === 0 || i === 3 ? 54 : 66;
        const tip = [root[0] + spread * (1 - curl), root[1] - long + curl * (long + 6)];
        const knee = [root[0] + spread * 0.8, root[1] - long * (0.6 - curl * 0.12)];
        layer.stroke(bezier(root, knee, [knee[0], knee[1] - 6], tip), (t) => 13 - t * 6, shade);
        // Garra.
        if (curl < 1)
          layer.stroke(
            bezier(
              tip,
              [tip[0], tip[1] - 5],
              [tip[0] + spread * 0.12, tip[1] - 9],
              [tip[0] + spread * 0.18, tip[1] - 13],
            ),
            (t) => 5 - t * 4,
            (_t, u) => pick(DARK, 1 + u),
          );
      }
      const thumb = [118 + (1 - curl) * 16, 62 + curl * 16];
      layer.stroke(
        bezier([110, 108], [130, 104], [thumb[0] + 6, 88], thumb),
        (t) => 15 - t * 7,
        shade,
      );
    },
    LINE,
    2,
  );

/** Uma flor clara, e o que sobra dela. */
const flower = () =>
  sheet(
    34,
    34,
    2,
    (layer, frame) => {
      if (!frame) {
        layer.stroke(bezier([17, 32], [15, 26], [18, 22], [17, 15]), () => 2.4, LEAF[1]);
        layer.ellipse(12, 26, 4, 2, LEAF[0]);
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
          layer.ellipse(17 + Math.cos(a) * 5, 11 + Math.sin(a) * 5, 3.9, 3.9, (_x, _y, u, v) =>
            pick(PETAL, 0.9 + u + v),
          );
        }
        layer.ellipse(17, 11, 2.6, 2.6, WARM[1]);
        return;
      }
      layer.stroke(bezier([17, 32], [13, 29], [9, 30], [6, 27]), () => 2.2, LEAF[2]);
      for (const [x, y] of [
        [6, 28],
        [13, 30],
        [20, 28],
        [26, 31],
        [23, 25],
      ])
        layer.ellipse(x, y, 3, 1.8, (_x, _y, u, v) => pick(PETAL, 2 + u + v));
    },
    LINE,
  );

/** Uma criança que dormiu na beira da estrada, com a lanterna acesa. */
const sleeper = () =>
  sheet(
    110,
    70,
    2,
    (layer, frame) => {
      const rise = frame ? 1.5 : 0;
      layer.ellipse(54, 60, 46, 7, GRASS[4]);
      layer.stroke(
        bezier([18, 56], [40, 60], [66, 60], [94, 55]),
        () => 8,
        (_t, u) => pick(WOOD, 1.5 + u),
      );
      layer.ellipse(62, 47 - rise * 0.5, 30, 13 + rise, (x, y, u, v) =>
        pick(
          ['#c0707c', '#94485c', '#643044', '#3c1f30'],
          1.1 + u * 0.5 + v + ((x + y) % 16 < 3 ? -0.8 : 0),
        ),
      );
      layer.ellipse(28, 45, 12, 11, (_x, _y, u, v) =>
        pick(['#f0c8a8', '#c89080', '#8c5c60'], 0.8 + u * 0.5 + v * 0.7),
      );
      layer.ellipse(24, 39, 13, 8, (x, _y, u, v) =>
        pick(['#8c5c48', '#5c3c38', '#3c2830'], 0.9 + u * 0.5 + v + (x % 5 < 1 ? 0.6 : 0)),
      );
      rect(layer, 30, 47, 34, 48, '#54343c');
      rect(layer, 23, 48, 27, 49, '#54343c');
      // A lanterna.
      rect(layer, 95, 42, 105, 58, WARM[3]);
      rect(layer, 97, 44, 103, 56, (_x, y) => pick(WARM, (y - 44) / 7));
      line(layer, [97, 41], [103, 41], 2, WOOD[1]);
    },
    LINE,
  );

/** O peixinho que a Naya põe em todo mapa. */
const fish = () =>
  sheet(
    22,
    14,
    1,
    (layer) => {
      layer.ellipse(9, 7, 7, 4.4, (_x, _y, u, v) =>
        pick(['#c9f0e8', '#7cc6b8', '#4c8c90'], 0.8 + u * 0.4 + v),
      );
      layer.polygon(
        [
          [14, 7],
          [21, 2],
          [21, 12],
        ],
        '#7cc6b8',
      );
      layer.dot(5, 6, '#241b45');
    },
    '#241b45',
  );

saveKingdom('beast', { field, dirt, bakery, paw, flower, sleeper, fish });
