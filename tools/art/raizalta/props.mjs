import { FOREST_PROP_ART } from '../forest/props.mjs';
import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { AETHER, FIRE, GOLD, INK, WOOD } from '../world/palette.mjs';
import { BARK, CAPS, MOSS, PALE_BARK } from './palette.mjs';

const finish = (layer) => {
  const canvas = new Canvas(layer.width, layer.height);
  layer.outline(INK).drawTo(canvas);
  return canvas;
};
const pick = (ramp, light) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];
const rect = (layer, x0, y0, w, h, color) => {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) layer.set(x, y, color);
};

function bark(ramp, seed, spread = 2.4) {
  return (u, x, y) => {
    const groove = fractalNoise(x / 3.2 + seed + Math.sin(y / 13) * 0.5, y / 26);
    return pick(ramp, 1.9 + u * 1.6 + (groove - 0.5) * spread);
  };
}

function window(layer, cx, cy, r) {
  layer.ellipse(cx, cy, r + 1.6, r + 1.6, WOOD[3]);
  layer.ellipse(cx, cy, r, r, (_x, _y, _u, v) => FIRE[v < -0.2 ? 1 : 2]);
  for (let i = -Math.floor(r); i <= r; i++) {
    layer.set(Math.floor(cx), Math.floor(cy + i), WOOD[3]);
    layer.set(Math.floor(cx + i), Math.floor(cy), WOOD[3]);
  }
}

function door(layer, cx, bottom) {
  layer.ellipse(cx, bottom - 13, 9, 9, WOOD[4]);
  rect(layer, cx - 9, bottom - 13, 18, 13, WOOD[4]);
  layer.ellipse(cx, bottom - 12, 7, 7, WOOD[2]);
  rect(layer, cx - 7, bottom - 12, 14, 12, WOOD[2]);
  for (const x of [cx - 4, cx, cx + 4]) rect(layer, x, bottom - 17, 1, 17, WOOD[3]);
  rect(layer, cx + 3, bottom - 8, 2, 2, GOLD[1]);
}

/** Casa dentro de um cogumelo: pé claro, janelas acesas e chapéu com pintas. */
const mushroomHouse = (ramp, seed) => () => {
  const layer = new Layer(96, 98);
  for (let y = 46; y < 96; y++) {
    const half = 25 + Math.max(0, y - 80) * 0.45 + Math.max(0, 54 - y) * 0.4;
    for (let x = Math.floor(48 - half); x < 48 + half; x++)
      layer.set(x, y, bark(PALE_BARK, seed, 1.3)((x - 48) / half - (y < 60 ? -0.9 : 0.25), x, y));
  }
  door(layer, 48, 96);
  window(layer, 30, 74, 4.5);
  window(layer, 66, 74, 4.5);
  // Lamelas por baixo do chapéu.
  layer.ellipse(48, 46, 42, 12, (x, _y, u) =>
    Math.floor(x + u * 5) % 4 === 0 ? ramp[4] : ramp[3],
  );
  layer.polygon(
    Array.from({ length: 33 }, (_, i) => {
      const a = Math.PI + (i / 32) * Math.PI;
      return [48 + Math.cos(a) * 46, 45 + Math.sin(a) * 40];
    }),
    (x, y) => {
      const [u, v] = [(x - 48) / 46, (y - 45) / 40];
      const light = u * 0.7 + v * 1.5 + 1.1 + Math.hypot(u, v * 0.4) * 0.9;
      return pick(ramp, light * 1.15 + (fractalNoise(x / 9 + seed, y / 6) - 0.5) * 1.1);
    },
  );
  layer.ellipse(48, 45, 46, 7, (_x, _y, u, v) => (v > 0.15 ? ramp[4] : pick(ramp, 2.4 + u)));
  for (const [x, y, rx, ry] of [
    [28, 24, 7, 5],
    [52, 15, 8, 5],
    [73, 28, 6, 5],
    [44, 34, 5, 3.5],
    [14, 38, 4, 3],
    [62, 39, 4, 2.6],
  ])
    layer.ellipse(x, y, rx, ry, (_x, _y, u, v) => (u + v > 0.7 ? '#e5cfd8' : '#fff8ec'));
  return finish(layer);
};

/** Casa escavada num tronco vivo, com galhos e copa. */
function barkHouse() {
  const layer = new Layer(104, 112);
  for (let y = 40; y < 110; y++) {
    const half = 24 + Math.max(0, y - 94) * 0.9 + Math.max(0, 52 - y) * 0.5;
    for (let x = Math.floor(52 - half); x < 52 + half; x++)
      layer.set(x, y, bark(BARK, 8)((x - 52) / half - 0.3, x, y));
  }
  door(layer, 52, 110);
  window(layer, 36, 82, 4.5);
  window(layer, 68, 72, 5.5);
  crown(
    layer,
    [
      [52, 32, 26],
      [24, 38, 18],
      [80, 38, 18],
      [36, 20, 17],
      [68, 20, 17],
    ],
    MOSS,
    4,
  );
  return finish(layer);
}

function crown(layer, puffs, ramp, seed) {
  for (const [cx, cy, r] of puffs)
    layer.ellipse(cx, cy, r, r * 0.86, (x, y, u, v) => {
      const leaf = (fractalNoise(x / 2.8 + seed, y / 2.2) - 0.5) * 2.6;
      return pick(ramp, 1.9 + u * 0.9 + v * 1.7 + leaf);
    });
}

const MOTHER = { width: 420, height: 256 };

/** A árvore-mãe. De longe é só casca; olhando bem, é um rosto. */
const mother = (awake) => () => {
  const layer = new Layer(MOTHER.width, MOTHER.height);
  const cx = MOTHER.width / 2;
  const skin = bark(PALE_BARK, 31, 2.6);
  for (const [from, bend, to, wide] of [
    [[156, 196], [120, 214], [84, 253], 17],
    [[264, 196], [300, 214], [336, 253], 17],
    [[175, 200], [150, 232], [110, 254], 13],
    [[245, 200], [270, 232], [310, 254], 13],
  ])
    layer.stroke(
      bezier(from, bend, bend, to),
      (t) => wide * (1 - t * 0.72),
      (_t, side, x, y) => skin(side * 0.7 + 0.2, x, y),
    );
  for (let y = 40; y < 250; y++) {
    const half = 76 + Math.max(0, y - 170) * 0.42 + Math.max(0, 100 - y) * 0.5;
    for (let x = Math.floor(cx - half); x < cx + half; x++)
      layer.set(x, y, skin((x - cx) / half, x, y));
  }
  const line = (points, width, color) =>
    layer.stroke(bezier(...points), (t) => width * Math.sin(Math.PI * (0.12 + t * 0.76)), color);
  for (const s of [-1, 1]) {
    const at = (x, y) => [cx + x * s, y];
    // Sobrancelha, pálpebra e maçã do rosto feitas de veios.
    line(
      [at(12, 140), at(24, 122), at(48, 118), at(66, 132)],
      awake ? 4 : 2.4,
      PALE_BARK[awake ? 4 : 3],
    );
    line([at(12, 137), at(24, 119), at(48, 115), at(66, 129)], 2, PALE_BARK[1]);
    if (awake) {
      layer.ellipse(cx + 38 * s, 152, 21, 11, INK);
      layer.ellipse(cx + 38 * s, 152, 18, 9, (_x, _y, u, v) =>
        Math.hypot(u, v) < 0.42 ? INK : Math.hypot(u, v) < 0.62 ? GOLD[2] : GOLD[v < 0 ? 0 : 1],
      );
      layer.ellipse(cx + 38 * s, 152, 3, 8, INK);
      layer.ellipse(cx + 34 * s, 148, 2.4, 2, '#ffffff');
    } else {
      line([at(16, 150), at(26, 163), at(50, 163), at(62, 150)], 2.2, PALE_BARK[4]);
      line([at(18, 147), at(28, 158), at(48, 158), at(60, 147)], 1.6, PALE_BARK[0]);
    }
    line([at(26, 178), at(40, 186), at(54, 180), at(62, 170)], 2, PALE_BARK[3]);
  }
  line(
    [
      [cx - 4, 146],
      [cx - 10, 168],
      [cx - 12, 180],
      [cx + 4, 182],
    ],
    awake ? 3 : 2,
    PALE_BARK[awake ? 4 : 3],
  );
  line(
    [
      [cx - 26, 202],
      [cx - 12, 209],
      [cx + 12, 209],
      [cx + 26, 202],
    ],
    awake ? 4.4 : 2,
    awake ? INK : PALE_BARK[4],
  );
  line(
    [
      [cx - 22, 206],
      [cx - 10, 213],
      [cx + 10, 213],
      [cx + 22, 206],
    ],
    1.6,
    PALE_BARK[1],
  );
  crown(
    layer,
    [
      [40, 62, 42],
      [380, 62, 42],
      [96, 84, 40],
      [324, 84, 40],
      [150, 70, 46],
      [270, 70, 46],
      [cx, 62, 50],
      [70, 26, 44],
      [350, 26, 44],
      [130, 22, 48],
      [290, 22, 48],
      [cx, 14, 54],
    ],
    MOSS,
    19,
  );
  // Cipós com flores acesas.
  for (const [x, top, tall] of [
    [62, 98, 44],
    [112, 116, 30],
    [308, 116, 36],
    [360, 98, 50],
    [22, 92, 30],
  ]) {
    for (let y = top; y < top + tall; y++)
      layer.set(Math.round(x + Math.sin(y / 7) * 2), y, MOSS[3]);
    layer.ellipse(x, top + tall, 3.4, 3.8, (_x, _y, _u, v) => AETHER[v < 0 ? 1 : 2]);
  }
  return finish(layer);
};

/** Trono de raízes trançadas, atrás da rainha. */
function throne() {
  const layer = new Layer(64, 66);
  const wood = bark(BARK, 3);
  for (const s of [-1, 1])
    for (const [offset, wide, tip] of [
      [10, 5, 4],
      [19, 4.5, 16],
      [26, 4, 30],
    ])
      layer.stroke(
        bezier(
          [32 + s * offset, 64],
          [32 + s * (offset + 4), 40],
          [32 + s * offset * 0.6, 24],
          [32 + s * offset * 1.05, tip + 4],
        ),
        (t) => wide * (1 - t * 0.6),
        (_t, side, x, y) => wood(side * 0.8, x, y),
      );
  layer.ellipse(32, 46, 15, 16, (_x, _y, u, v) => pick(CAPS.red, 2 + u + v));
  layer.ellipse(32, 12, 5, 6, (_x, _y, u, v) => pick(AETHER, 1 + u + v));
  return finish(layer);
}

/** Santuário de Mirwen: duas árvores brancas que se abraçam sobre a deusa. */
function shrine() {
  const layer = new Layer(124, 116);
  const pale = bark(PALE_BARK, 12, 2);
  layer.ellipse(62, 105, 44, 9, (_x, _y, u, v) =>
    v > 0.35 ? PALE_BARK[4] : pick(PALE_BARK, 1.4 + u),
  );
  layer.ellipse(62, 100, 34, 7, (_x, _y, u, v) =>
    v > 0.35 ? PALE_BARK[4] : pick(PALE_BARK, 0.9 + u),
  );
  // A deusa, de mãos juntas.
  layer.polygon(
    [
      [62, 52],
      [72, 66],
      [78, 100],
      [46, 100],
      [52, 66],
    ],
    (x, y) => pick(PALE_BARK, 1 + (x - 62) / 8 + fractalNoise(x / 2, y / 9)),
  );
  layer.ellipse(62, 48, 7, 8, (_x, _y, u, v) => pick(PALE_BARK, 0.8 + u + v * 0.5));
  layer.stroke(bezier([55, 46], [50, 60], [52, 74], [47, 88]), (t) => 3.4 - t * 2, MOSS[1]);
  layer.stroke(bezier([69, 46], [74, 60], [72, 74], [77, 88]), (t) => 3.4 - t * 2, MOSS[2]);
  layer.ellipse(62, 41, 8, 4, MOSS[1]);
  layer.ellipse(62, 70, 4, 4.5, (_x, _y, _u, v) => AETHER[v < 0 ? 0 : 2]);
  for (const s of [-1, 1])
    layer.stroke(
      bezier([62 + s * 46, 112], [62 + s * 58, 66], [62 + s * 44, 26], [62 + s * 2, 26]),
      (t) => 9 - t * 5,
      (_t, side, x, y) => pale(side * 0.8, x, y),
    );
  crown(
    layer,
    [
      [62, 18, 19],
      [34, 24, 17],
      [90, 24, 17],
      [14, 42, 12],
      [110, 42, 12],
    ],
    ['#ffffff', '#ffe3ee', '#f7b4d2', '#d17fae', '#96588c'],
    7,
  );
  return finish(layer);
}

/** Tronco oco cheio de seiva luminosa, no meio da praça. */
function sap() {
  const layer = new Layer(76, 50);
  for (let y = 22; y < 44; y++)
    for (let x = 5; x < 71; x++) {
      const u = (x - 38) / 33;
      if (y < 34 + Math.sqrt(1 - u * u) * 13) layer.set(x, y, bark(BARK, 21)(u - 0.2, x, y));
    }
  layer.ellipse(38, 24, 34, 13, (_x, _y, u, v) => BARK[u + v < -0.3 ? 0 : 1]);
  layer.ellipse(38, 24, 29, 10, BARK[4]);
  layer.ellipse(38, 26, 27, 8, (x, y, u, v) =>
    fractalNoise(x / 6, y / 2) > 0.63 ? AETHER[0] : pick(AETHER, 1.6 + Math.hypot(u, v) * 1.5),
  );
  layer.ellipse(12, 40, 7, 4, MOSS[2]).ellipse(63, 41, 6, 4, MOSS[1]);
  return finish(layer);
}

function stall() {
  const layer = new Layer(74, 62);
  for (const x of [8, 63]) rect(layer, x, 20, 3, 40, WOOD[2]);
  rect(layer, 5, 40, 64, 5, WOOD[0]);
  rect(layer, 7, 45, 60, 15, WOOD[2]);
  for (let x = 7; x < 67; x += 10) rect(layer, x, 45, 1, 15, WOOD[3]);
  for (const [x, ramp] of [
    [14, CAPS.red],
    [25, CAPS.gold],
    [36, CAPS.violet],
    [47, CAPS.teal],
    [58, CAPS.gold],
  ]) {
    layer.ellipse(x, 38, 4.4, 3.6, (_x, _y, u, v) => pick(ramp, 1.5 + u + v));
    layer.set(x, 33, MOSS[2]).set(x + 1, 32, MOSS[1]);
  }
  // Uma folha gigante como toldo.
  layer.ellipse(37, 16, 36, 13, (x, y, u, v) => {
    const vein = Math.abs(v) < 0.09 || Math.abs((x * 0.7 + Math.abs(y - 16) * 1.2) % 9) < 1;
    return pick(MOSS, 1.3 + v * 1.4 + u * 0.4 + (vein ? 1 : 0));
  });
  return finish(layer);
}

function lantern() {
  const layer = new Layer(24, 50);
  layer.stroke(
    bezier([8, 49], [5, 30], [5, 8], [15, 8]),
    (t) => 2.4 - t,
    (_t, side) => WOOD[side < 0 ? 2 : 3],
  );
  rect(layer, 15, 9, 1, 5, WOOD[3]);
  layer.ellipse(
    15.5,
    19,
    5.4,
    6,
    (_x, _y, u, v) => FIRE[Math.hypot(u, v) < 0.45 ? 0 : v > 0.4 ? 2 : 1],
  );
  layer.ellipse(15.5, 13.5, 5, 2, MOSS[1]);
  return finish(layer);
}

/** Cogumelo de pular, visto de cima. */
const pad = (width, height) => () => {
  const layer = new Layer(width, height);
  const [cx, cy, rx, ry] = [width / 2, height * 0.42, width / 2 - 1, height * 0.36];
  layer.ellipse(cx, cy + height * 0.2, rx * 0.62, ry * 0.9, (_x, _y, u) =>
    pick(PALE_BARK, 2 + u * 1.6),
  );
  layer.ellipse(cx, cy + height * 0.1, rx, ry, (_x, _y, u) => pick(CAPS.teal, 3.4 + u * 0.6));
  layer.ellipse(cx, cy, rx, ry, (_x, _y, u, v) =>
    pick(CAPS.teal, 1.2 + u * 0.7 + v * 0.8 + Math.hypot(u, v) * 0.5),
  );
  for (const [u, v, r] of [
    [-0.5, -0.25, 0.17],
    [0.1, -0.5, 0.14],
    [0.5, 0.05, 0.18],
    [-0.1, 0.25, 0.2],
    [-0.68, 0.3, 0.1],
  ])
    layer.ellipse(cx + u * rx, cy + v * ry, r * rx, r * ry * 1.1, '#fdfff2');
  return finish(layer);
};

export const RAIZALTA_ART = {
  mother: mother(false),
  'mother-awake': mother(true),
  throne,
  shrine,
  sap,
  stall,
  lantern,
  'house-red': mushroomHouse(CAPS.red, 2),
  'house-gold': mushroomHouse(CAPS.gold, 9),
  'house-violet': mushroomHouse(CAPS.violet, 15),
  'house-bark': barkHouse,
  pad: pad(36, 24),
  'pad-giant': pad(84, 54),
  fern: FOREST_PROP_ART.fern,
  'mushroom-small': FOREST_PROP_ART['mushroom-small'],
};
