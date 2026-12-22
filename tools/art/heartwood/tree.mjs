import { bezier, Layer } from '../layer.mjs';
import { dither, fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { MOSS, PALE_BARK } from '../raizalta/palette.mjs';
import { INK } from '../world/palette.mjs';

export const EMBER = ['#ffe9a0', '#ffb84d', '#f0703c', '#b93a44', '#742448', '#431a40'];
const EYE = ['#fffbd6', '#ffd95e', '#f0953a', '#b9502f'];
const W = 460;
const H = 330;
const CX = W / 2;
const EYES = 194;

const pick = (ramp, light) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];
const skin = (u, x, y) => {
  const groove = fractalNoise(x / 4.4 + 31 + Math.sin(y / 19) * 0.9, y / 44);
  // Os sulcos contornam os olhos, como nós na madeira.
  const knot = Math.min(...[-1, 1].map((s) => Math.hypot(x - CX - s * 62, (y - EYES) * 1.5)));
  const ring = knot < 82 ? Math.sin(knot / 4.2 + fractalNoise(x / 12, y / 12) * 3) * 0.8 : 0;
  return pick(PALE_BARK, 1.9 + u * u * 1.6 + u * 0.7 + (groove - 0.5) * 2.8 + ring * 0.7);
};

const line = (layer, points, width, color) =>
  layer.stroke(bezier(...points), (t) => width * Math.sin(Math.PI * (0.12 + t * 0.76)), color);

/** Humores do rosto: pálpebra (0 fechada, 1 aberta), sobrancelha, boca e se está em brasa. */
const MOODS = {
  asleep: { lid: 0, brow: 0, mouth: 'smile' },
  drowsy: { lid: 0.42, brow: -3, mouth: 'soft' },
  awake: { lid: 0.8, brow: 0, mouth: 'flat' },
  rage: { lid: 1, brow: 13, mouth: 'open', hot: true },
  sad: { lid: 0.55, brow: -11, mouth: 'small' },
};

function drawFace(layer, { lid, brow, mouth, hot }) {
  for (const s of [-1, 1]) {
    const at = (x, y) => [CX + x * s, EYES + y];
    line(
      layer,
      [
        at(16, -26 + brow),
        at(36, -44 + brow * 0.4),
        at(78, -48 - brow * 0.2),
        at(108, -26 - brow * 0.4),
      ],
      hot ? 7 : 4.6,
      PALE_BARK[4],
    );
    line(
      layer,
      [
        at(16, -30 + brow),
        at(36, -48 + brow * 0.4),
        at(78, -52 - brow * 0.2),
        at(108, -30 - brow * 0.4),
      ],
      3,
      PALE_BARK[1],
    );
    const cx = CX + 62 * s;
    if (lid > 0) {
      layer.ellipse(cx, EYES, 37, 21, INK);
      layer.ellipse(cx, EYES, 33, 18, (x, y, u, v) => {
        const r = Math.hypot(u, v * 0.9);
        if (v < 1 - lid * 2) return skin(u * 0.5, x, y);
        if (r < 0.26) return INK;
        const ray = Math.sin(Math.atan2(v, u) * 13) * 0.5;
        return pick(
          hot ? ['#fff6c0', '#ff9a3c', '#e04a3a', '#8c2440'] : EYE,
          r * 2.6 + ray + (v < -0.2 ? 0.9 : 0),
        );
      });
      if (lid < 1)
        line(
          layer,
          [
            at(28, 20 - lid * 38),
            at(46, 15 - lid * 38),
            at(78, 15 - lid * 38),
            at(96, 20 - lid * 38),
          ],
          3.4,
          PALE_BARK[4],
        );
      layer.ellipse(cx - 9, EYES - 5, 4, 3, lid > 0.7 ? '#ffffff' : null);
    } else {
      line(layer, [at(28, 0), at(44, 20), at(80, 20), at(98, 0)], 4, PALE_BARK[4]);
      line(layer, [at(30, -5), at(46, 13), at(78, 13), at(96, -5)], 2.6, PALE_BARK[0]);
    }
    line(layer, [at(42, 42), at(66, 55), at(88, 44), at(100, 28)], 3, PALE_BARK[3]);
    // Musgo que escorre do canto do olho, como lágrima antiga.
    for (let y = 0; y < 34; y++)
      if (fractalNoise(s * 9, y / 5) > 0.35)
        layer.set(
          Math.round(cx + 30 * s + Math.sin(y / 6) * 2),
          EYES + 16 + y,
          MOSS[y % 3 ? 2 : 1],
        );
  }
  line(
    layer,
    [
      [CX - 6, EYES - 12],
      [CX - 16, EYES + 26],
      [CX - 20, EYES + 44],
      [CX + 6, EYES + 48],
    ],
    4,
    PALE_BARK[3],
  );
  const my = EYES + 78;
  if (mouth === 'open') {
    layer.ellipse(CX, my + 2, 46, 25, INK);
    layer.ellipse(CX, my + 5, 41, 20, (x, y, u, v) =>
      pick(EMBER, 2.4 + Math.hypot(u, v) * 3 - fractalNoise(x / 6, y / 6) * 1.6),
    );
    for (let i = -4; i <= 4; i++) {
      const x = CX + i * 9;
      const lip = 23 * Math.sqrt(1 - (i / 5.2) ** 2);
      layer.polygon(
        [
          [x - 4, my + 2 - lip],
          [x + 4, my + 2 - lip],
          [x + (i % 2), my + 14 - lip - (i % 2 ? 0 : 5)],
        ],
        PALE_BARK[1],
      );
      layer.polygon(
        [
          [x - 4, my + 3 + lip],
          [x + 4, my + 3 + lip],
          [x, my - 9 + lip + (i % 2 ? 4 : 0)],
        ],
        PALE_BARK[2],
      );
    }
    return;
  }
  const [half, bend] = { smile: [40, 11], soft: [30, 6], flat: [36, 0], small: [20, -9] }[mouth];
  line(
    layer,
    [
      [CX - half, my - bend * 0.5],
      [CX - half * 0.4, my + bend],
      [CX + half * 0.4, my + bend],
      [CX + half, my - bend * 0.5],
    ],
    4,
    mouth === 'smile' ? PALE_BARK[4] : INK,
  );
  line(
    layer,
    [
      [CX - half, my + 6 - bend * 0.5],
      [CX - half * 0.4, my + 6 + bend],
      [CX + half * 0.4, my + 6 + bend],
      [CX + half, my + 6 - bend * 0.5],
    ],
    2.2,
    PALE_BARK[1],
  );
}

export const drawTree = (mood) => () => {
  const look = MOODS[mood];
  const layer = new Layer(W, H);
  for (const s of [-1, 1])
    for (const [from, to, wide] of [
      [118, 224, 26],
      [96, 176, 20],
      [60, 116, 15],
    ])
      layer.stroke(
        bezier(
          [CX + from * s, 226],
          [CX + (from + 30) * s, 270],
          [CX + (to - 26) * s, 300],
          [CX + to * s, 326],
        ),
        (t) => wide * (1 - t * 0.66),
        (_t, side, x, y) => skin(side * 0.8, x, y),
      );
  for (let y = 0; y < 318; y++) {
    const half = 134 + Math.max(0, y - 238) * 0.5 + Math.max(0, 90 - y) * 0.9;
    for (let x = Math.floor(CX - half); x < CX + half; x++)
      layer.set(x, y, skin((x - CX) / half, x, y));
  }
  drawFace(layer, look);
  // Rachaduras em brasa, quando a Estrela a mantém acordada.
  if (look.hot)
    for (const [x, y, dx, dy] of [
      [130, 302, 22, -44],
      [332, 302, -22, -44],
      [116, 156, 16, -40],
      [346, 156, -16, -40],
      [208, 130, 12, -30],
      [258, 136, -12, -34],
    ])
      layer.stroke(
        bezier([x, y], [x + dx, y + dy * 0.2], [x - dx * 0.4, y + dy * 0.7], [x + dx, y + dy]),
        (t) => 1.9 * (1 - t) + 0.6,
        (t) => EMBER[t < 0.5 ? 1 : 2],
      );
  // Copa caindo sobre a testa.
  const leaves = look.hot ? [EMBER[1], EMBER[2], EMBER[3], EMBER[4], EMBER[5]] : MOSS;
  for (let i = 0; i < 46; i++) {
    const x = 46 + ((i * 97) % (W - 92));
    const y = 20 + ((i * 53) % 74) * (0.4 + Math.abs(x - CX) / W);
    const r = 24 + ((i * 31) % 18);
    layer.ellipse(x, y, r, r * 0.8, (px, py, u, v) => {
      if (u * u + v * v > 0.8 + fractalNoise(px / 3, py / 3) * 0.3) return null;
      return pick(leaves, 1.9 + u * 0.9 + v * 1.6 + (fractalNoise(px / 2.6, py / 2.2) - 0.5) * 2.4);
    });
  }
  layer.outline(INK);
  const canvas = new Canvas(W, H);
  layer.drawTo(canvas);
  return canvas;
};

/** Galho que desce do alto e termina numa mão de cinco pontas. */
export function drawBranch() {
  const width = 84;
  const height = 330;
  const layer = new Layer(width, height);
  layer.stroke(
    bezier([46, 0], [34, 90], [52, 180], [42, 282]),
    (t) => 13 - Math.sin(t * Math.PI) * 3,
    (t, side, x, y) =>
      pick(
        PALE_BARK,
        2 +
          side * 1.6 +
          (fractalNoise(x / 3, y / 24) - 0.5) * 3 +
          (Math.floor(t * 22) % 5 === 0 ? 0.7 : 0),
      ),
  );
  for (const [x, y, s] of [
    [40, 60, -1],
    [47, 128, 1],
    [44, 200, -1],
  ]) {
    layer.stroke(
      bezier([x, y], [x + 10 * s, y - 4], [x + 18 * s, y - 14], [x + 24 * s, y - 16]),
      (t) => 5 - t * 3,
      (_t, side) => pick(PALE_BARK, 2.2 + side * 1.5),
    );
    layer.ellipse(x + 26 * s, y - 18, 9, 6, (px, py, u, v) =>
      pick(EMBER, 2.4 + u + v + (fractalNoise(px / 2, py / 2) - 0.5) * 2),
    );
  }
  for (const [lean, down] of [
    [-30, 40],
    [30, 40],
    [-16, 46],
    [16, 46],
    [0, 48],
  ])
    layer.stroke(
      bezier(
        [42 + lean * 0.3, 276],
        [42 + lean * 1.2, 284],
        [42 + lean * 1.3, 296],
        [42 + lean, 278 + down],
      ),
      (t) => 7.5 - t * 5.6,
      (t, side) => pick(PALE_BARK, 2 + side * 1.6 + (Math.abs(t - 0.45) < 0.07 ? 1.4 : 0)),
    );
  layer.ellipse(42, 280, 15, 12, (x, y, u, v) => skin(u * 0.6 + v * 0.3, x, y));
  // Nó de seiva: é ali que dói.
  layer.ellipse(42, 280, 7, 6, (_x, _y, u, v) => pick(EMBER, Math.hypot(u, v) * 2.6));
  layer.outline(INK);
  const canvas = new Canvas(width, height);
  layer.drawTo(canvas);
  return canvas;
}

/** Flor da sede: bebe a luz de quem está perto e devolve para a árvore. */
export function drawThirst() {
  const layer = new Layer(56, 62);
  layer.stroke(
    bezier([28, 61], [22, 48], [34, 40], [28, 28]),
    () => 3.2,
    (_t, side) => pick(PALE_BARK, 2.4 + side * 1.6),
  );
  for (const [x, y] of [
    [-24, 8],
    [24, 8],
    [-26, 26],
    [26, 26],
    [-12, -2],
    [12, -2],
  ])
    layer.stroke(
      (t) => [28 + x * t, 26 + (y - 14) * t],
      (t) => 1 + Math.sin(Math.PI * (0.2 + t * 0.8)) * 7,
      (t, side) => pick(EMBER, 3.6 - t * 1.6 + side * 0.9),
    );
  layer.ellipse(28, 24, 11, 10, INK);
  layer.ellipse(28, 24, 8, 7, (_x, _y, u, v) => pick(EMBER, Math.hypot(u, v) * 2.2));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    layer.polygon(
      [
        [28 + Math.cos(a - 0.3) * 11, 24 + Math.sin(a - 0.3) * 10],
        [28 + Math.cos(a + 0.3) * 11, 24 + Math.sin(a + 0.3) * 10],
        [28 + Math.cos(a) * 6, 24 + Math.sin(a) * 5],
      ],
      '#fff6e2',
    );
  }
  layer.outline(INK);
  const canvas = new Canvas(56, 62);
  layer.drawTo(canvas);
  return canvas;
}

/** Fileira de copas de árvore. `at` diz a altura do centro de cada uma pela distância até o meio, de 0 a 1. */
export function paintCrowns(canvas, ramp, { count, at, size }) {
  const { width } = canvas;
  for (let i = 0; i < count; i++) {
    const cx = (i * 113) % width;
    const cy = at(Math.abs(cx - width / 2) / (width / 2), (i * 71) % 60);
    const r = size + ((i * 37) % 24);
    for (let y = Math.max(0, Math.floor(cy - r)); y < cy + r; y++)
      for (let x = Math.floor(cx - r); x < cx + r; x++) {
        const [u, v] = [(x - cx) / r, (y - cy) / (r * 0.82)];
        if (u * u + v * v > 0.85 + fractalNoise(x / 3, y / 3) * 0.25) continue;
        const light = 2 + v * 1.6 + u * 0.5 + (fractalNoise(x / 3, y / 2.6) - 0.5) * 2;
        const tone = Math.floor(light + dither(x, y));
        canvas.set(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, tone))]);
      }
  }
}
