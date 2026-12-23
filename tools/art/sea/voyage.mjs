import { NPC_ART } from '../characters/npcs.mjs';
import { bezier, Layer } from '../layer.mjs';
import { createRandom, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { finish, pick, round } from '../roots/props.mjs';
import { INK } from '../world/palette.mjs';
import { sheet } from './creatures.mjs';
import { GOLD, PINK, RED, SAIL, TEAL, WOOD } from './palette.mjs';

const DUSK = ['#ffe9b8', '#ffc08a', '#f58d7d', '#c8658c', '#7f4c92', '#483a80', '#2a2a62'];
const WAVES = ['#ffd9a0', '#e58f8c', '#8d5f9c', '#4d4f96', '#333c80', '#262d66'];
const DEEP = ['#5fc4d0', '#2f92b8', '#22689c', '#1b477c', '#142c5a', '#0c1a3c', '#060d22'];
const BONE = ['#ffffff', '#e6eaf6', '#b9c0dc', '#7e86b0', '#4b5080'];
const [W, H] = [480, 270];
export const HORIZON = 142;

/** Céu do fim da tarde e o mar até o horizonte. */
export function paintDusk() {
  const canvas = new Canvas(W, H);
  const sun = { x: 338, y: HORIZON - 8 };
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (y < HORIZON) {
        const far = Math.hypot((x - sun.x) / 1.7, y - sun.y);
        const cloud = fractalNoise(x / 70, y / 11);
        if (far < 25) canvas.set(x, y, far < 22 ? '#fffbe6' : '#ffe9b8');
        else canvas.set(x, y, rampColor(DUSK, far / 34 - (cloud > 0.58 ? 1.1 : 0), x, y));
        continue;
      }
      const depth = (y - HORIZON) / (H - HORIZON);
      const ripple = Math.sin(y / (1 + depth * 3) + fractalNoise(x / 24, y / 3) * 7);
      const path = Math.abs(x - sun.x) < 16 + depth * 60 && ripple > 0.15;
      canvas.set(
        x,
        y,
        path
          ? rampColor(WAVES, depth * 1.6, x, y)
          : rampColor(WAVES, 2 + depth * 3 + ripple * 0.5, x, y),
      );
    }
  return canvas;
}

/** O mar por dentro: raios de luz em cima, e lá embaixo quase nada. */
export function paintDeep(height) {
  const canvas = new Canvas(W, height);
  const random = createRandom(77);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < W; x++) {
      const k = y / height;
      const ray =
        Math.max(0, Math.sin((x + y * 0.42) / 31 + fractalNoise(x / 60, 1) * 4)) *
        Math.max(0, 1 - k * 2.6);
      canvas.set(
        x,
        y,
        rampColor(DEEP, k * 6.4 - ray * 1.5 + (fractalNoise(x / 60, y / 40) - 0.5) * 1.1, x, y),
      );
    }
  // Costões dos dois lados, e uma cidade que ninguém lembra, no fundo.
  for (let y = 150; y < height; y++) {
    const k = y / height;
    for (const side of [0, 1]) {
      const wide = 18 + k * 50 + (fractalNoise(y / 34, side * 9) - 0.5) * 60;
      for (let i = 0; i < wide; i++) {
        const x = side ? W - 1 - i : i;
        const edge = wide - i;
        canvas.set(
          x,
          y,
          edge < 2
            ? DEEP[4]
            : rampColor(
                DEEP,
                4.4 + k * 2 - (edge < 7 ? 0.8 : 0) + (fractalNoise(x / 9, y / 9) - 0.5),
                x,
                y,
              ),
        );
      }
    }
  }
  for (const [cx, base, tall, wide] of [
    [128, 1180, 150, 30],
    [352, 1250, 190, 36],
    [196, 1330, 110, 44],
    [300, 1400, 130, 30],
  ])
    for (let y = base - tall; y < base; y++)
      for (let x = cx - wide / 2; x < cx + wide / 2; x++) {
        const hole =
          (Math.floor((x - cx + 90) / 9) % 2 && Math.floor((base - y) / 14) % 2) ||
          y < base - tall + fractalNoise(x / 5, cx) * 26;
        if (!hole)
          canvas.set(
            Math.round(x),
            y,
            rampColor(DEEP, y > base - 34 ? 5.6 : 4.7, Math.round(x), y),
          );
      }
  for (let i = 0; i < 260; i++) {
    const [x, y] = [Math.floor(random() * W), Math.floor(random() * height * 0.9)];
    canvas.set(x, y, y < height * 0.4 ? '#c9fff2' : '#3f7fa8');
  }
  return canvas;
}

/** O barco da Naya: remendado, torto e com um peixe costurado na vela. */
function boat() {
  const layer = new Layer(196, 178);
  layer.stroke(
    (t) => [92, 148 - t * 140],
    () => 3.2,
    (_t, u) => pick(WOOD, 1.4 + u),
  );
  layer.polygon(
    [
      [97, 14],
      [172, 104],
      [97, 118],
    ],
    (x, y) => pick(SAIL, 0.6 + (x - 97) / 40 + Math.sin(y / 9) * 0.4),
  );
  layer.polygon(
    [
      [88, 26],
      [34, 106],
      [88, 114],
    ],
    (x, y) => pick(SAIL, 1.6 - (x - 88) / 50 + Math.sin(y / 9) * 0.3),
  );
  for (const [x, y, w, h, ramp] of [
    [106, 84, 20, 16, RED],
    [130, 88, 15, 13, TEAL],
    [58, 84, 14, 15, GOLD],
  ])
    layer.polygon(
      [
        [x, y],
        [x + w, y + 2],
        [x + w - 1, y + h],
        [x + 1, y + h - 1],
      ],
      (px, py) => ((px + py) % 6 ? ramp[2] : ramp[1]),
    );
  layer.ellipse(116, 60, 10, 6, PINK[2]);
  layer.polygon(
    [
      [124, 60],
      [133, 54],
      [133, 67],
    ],
    PINK[2],
  );
  layer.set(110, 58, '#ffffff').set(111, 58, INK);
  layer.polygon(
    [
      [93, 4],
      [122, 10],
      [93, 17],
    ],
    RED[1],
  );
  return finish(layer);
}

/** Só o casco, que passa na frente de quem está dentro. */
function hull() {
  const layer = new Layer(196, 58);
  layer.polygon(
    [
      [6, 6],
      [190, 2],
      [170, 44],
      [142, 54],
      [48, 54],
      [22, 42],
    ],
    (x, y) =>
      pick(
        WOOD,
        0.7 +
          Math.floor(y / 9) * 0.45 +
          (y % 9 < 1 ? 1.4 : 0) +
          (fractalNoise(x / 12, y / 2) - 0.5) * 1.5,
      ),
  );
  layer.polygon(
    [
      [4, 2],
      [192, 0],
      [190, 8],
      [6, 11],
    ],
    (x) => pick(GOLD, 1.8 + Math.sin(x / 8) * 0.4),
  );
  for (const [x, y] of [
    [44, 24],
    [120, 30],
    [152, 18],
  ])
    layer.polygon(
      [
        [x, y],
        [x + 18, y - 2],
        [x + 19, y + 10],
        [x + 1, y + 12],
      ],
      (px, py) => ((px - x) % 17 < 2 || (py - y) % 10 < 2 ? WOOD[4] : WOOD[0]),
    );
  return finish(layer);
}

/** Uma faixa de onda que se repete para os lados. */
const wave = (tone) => () => {
  const canvas = new Canvas(120, 90);
  for (let x = 0; x < 120; x++) {
    const top = 9 + Math.sin((x / 120) * Math.PI * 2) * 5 + Math.sin((x / 60) * Math.PI * 2) * 2.4;
    for (let y = Math.floor(top); y < 90; y++)
      canvas.set(
        x,
        y,
        y - top < 2
          ? '#ffe9d2'
          : y - top < 4
            ? WAVES[1]
            : rampColor(
                WAVES,
                tone + (y - top) / 34 + Math.sin(((x + y * 2) / 120) * Math.PI * 4) * 0.25,
                x,
                y,
              ),
      );
  }
  return canvas;
};

/** O braço da Naya, esticado para cima. */
function reach() {
  const { skin } = NPC_ART.naya.body;
  const { cloth } = NPC_ART.naya.outfit;
  const layer = new Layer(30, 44);
  layer.stroke(
    (t) => [15 + Math.sin(t * 3) * 2, 42 - t * 26],
    (t) => 5 - t * 1.4,
    (t, u) => pick(t < 0.5 ? cloth : skin, 1 + u),
  );
  layer.ellipse(16, 14, 4.6, 5, round(skin, 1, 0.4));
  for (let i = 0; i < 4; i++)
    layer.stroke(
      (t) => [12 + i * 2.7 + (i - 1.5) * t * 1.4, 12 - t * (i === 0 || i === 3 ? 7 : 9)],
      () => 1.4,
      skin[1],
    );
  return finish(layer);
}

/** Uma mão branca, comprida demais, que sobe do escuro. 0 aberta, 1 fechada. */
function pale(layer, frame) {
  const sway = frame ? 4 : 0;
  layer.stroke(
    bezier([62, 218], [30, 170], [96 - sway, 120], [62, 66]),
    (t) => 9.5 - t * 3,
    (t, u) => pick(BONE, 1.2 + u * 1.3 + (1 - t) * 2.2),
  );
  layer.ellipse(62, 58, 15, 17, (_x, _y, u, v) => pick(BONE, 0.6 + u + v * 0.8));
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i - 2) * (frame ? 0.2 : 0.42);
    const long = i === 0 || i === 4 ? 32 : 48;
    const from = [62 + (i - 2) * 6, 48];
    const mid = [from[0] + Math.cos(a) * long * 0.6, from[1] + Math.sin(a) * long * 0.6];
    const tip = frame
      ? [62 + (i - 2) * 3, 30 + Math.abs(i - 2) * 3]
      : [mid[0] + Math.cos(a) * long * 0.5, mid[1] + Math.sin(a) * long * 0.42];
    layer.stroke(
      bezier(from, mid, mid, tip),
      (t) => 3.8 - t * 2.2,
      (t, u) => (t > 0.93 ? BONE[4] : pick(BONE, 0.5 + u + (Math.abs(t - 0.5) < 0.06 ? 1.2 : 0))),
    );
  }
}

function gull(layer, frame) {
  const up = [-7, -2, 5, -1][frame];
  for (const side of [-1, 1])
    layer.stroke(
      bezier(
        [14, 11],
        [14 + side * 4, 9 + up * 0.4],
        [14 + side * 8, 9 + up],
        [14 + side * 12, 11 + up * 0.8],
      ),
      (t) => 2.4 - t * 1.4,
      (t) => (t > 0.8 ? '#4b5080' : t > 0.4 ? '#e6eaf6' : '#ffffff'),
    );
  layer.ellipse(14, 12, 3, 4.6, '#ffffff').set(14, 17, '#f6b13f').set(14, 18, '#f6b13f');
}

function leap(layer, frame) {
  const turn = [-1, -0.5, 0, 0.5, 1][frame];
  layer.stroke(
    (t) => [7 + t * 15, 12 + turn * (t - 0.5) * 14],
    (t) => 1.4 + Math.sin(t * Math.PI) * 3,
    (t, u) => pick(TEAL, 0.8 + u * 1.4 + (t < 0.2 ? 1 : 0)),
  );
  layer.set(20, Math.round(11 + turn * 5), INK);
}

/** Bandeirinhas penduradas entre dois mastros. */
function bunting() {
  const layer = new Layer(150, 40);
  const at = (t) => [2 + t * 146, 4 + Math.sin(t * Math.PI) * 13];
  layer.stroke(at, () => 1, WOOD[3]);
  for (let i = 0; i < 11; i++) {
    const [x, y] = at((i + 0.5) / 11);
    const ramp = [RED, GOLD, TEAL, PINK][i % 4];
    layer.polygon(
      [
        [x - 5, y],
        [x + 5, y],
        [x, y + 12],
      ],
      (px) => (px < x ? ramp[1] : ramp[2]),
    );
  }
  return finish(layer);
}

/** A mesa do jantar no convés. Os pratos vão por cima, um por um. */
function table() {
  const layer = new Layer(190, 56);
  for (const x of [22, 166])
    layer.polygon(
      [
        [x - 4, 26],
        [x + 4, 26],
        [x + 4, 54],
        [x - 4, 54],
      ],
      WOOD[3],
    );
  layer.polygon(
    [
      [4, 6],
      [186, 6],
      [189, 32],
      [1, 32],
    ],
    (x, y) => pick(WOOD, 0.6 + (y % 9 === 0 ? 1.4 : 0) + (fractalNoise(x / 14, y / 2) - 0.5)),
  );
  layer.polygon(
    [
      [60, 6],
      [130, 6],
      [131, 32],
      [59, 32],
    ],
    (x, y) => ((Math.floor(x / 6) + Math.floor(y / 6)) % 2 ? '#fffaf0' : RED[1]),
  );
  layer.polygon(
    [
      [1, 32],
      [189, 32],
      [188, 37],
      [2, 37],
    ],
    WOOD[4],
  );
  return finish(layer);
}

const dish = (isFull) => () => {
  const layer = new Layer(24, 18);
  layer.ellipse(12, 12, 10, 5, (_x, _y, u, v) => (Math.hypot(u, v) > 0.72 ? '#ffffff' : '#d3dcf0'));
  if (isFull) {
    layer.ellipse(11, 9, 6.4, 3.4, (_x, _y, u, v) => pick(RED, 1 + u + v));
    layer.polygon(
      [
        [16, 9],
        [21, 5],
        [21, 12],
      ],
      RED[1],
    );
    layer.set(7, 8, '#ffffff').ellipse(14, 12, 2, 1.4, GOLD[1]);
  } else for (const x of [8, 11, 14]) layer.set(x, 11, '#8f98cc').set(x, 12, '#8f98cc');
  return finish(layer);
};

export const VOYAGE_ART = {
  dusk: paintDusk,
  boat,
  hull,
  'wave-near': wave(3.2),
  'wave-far': wave(2),
  reach,
  pale: () => sheet(124, 222, 2, pale),
  gull: () => sheet(28, 24, 4, gull),
  leap: () => sheet(28, 24, 5, leap),
  bunting,
  table,
  'dish-full': dish(true),
  'dish-empty': dish(false),
};
