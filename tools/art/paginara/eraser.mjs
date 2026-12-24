import { bezier, Layer } from '../layer.mjs';
import { createRandom, fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { pick } from '../roots/props.mjs';
import { BLUE, glyph, INK, LINE, PAPER, RUBBER, WOOD } from './palette.mjs';

export const FRAME = { width: 192, height: 168, count: 8 };
const FLOOR = 158;
const MIDDLE = 96;

/** 0-1 parada, 2 armando, 3 investida, 4 no alto, 5 batendo, 6 assoprando, 7 gasta. */
const POSES = [
  {
    x: 0,
    lean: 0,
    wide: 43,
    tall: 112,
    lift: 0,
    left: [-70, 128],
    right: [70, 126],
    jaw: 0.35,
    brow: 0,
  },
  {
    x: 0,
    lean: 0,
    wide: 44,
    tall: 109,
    lift: 0,
    left: [-72, 131],
    right: [72, 129],
    jaw: 0.42,
    brow: 0,
  },
  {
    x: -6,
    lean: -16,
    wide: 42,
    tall: 114,
    lift: 0,
    left: [-76, 62],
    right: [46, 40],
    jaw: 0.6,
    brow: 3,
  },
  {
    x: 8,
    lean: 34,
    wide: 44,
    tall: 96,
    lift: 0,
    left: [36, 138],
    right: [84, 118],
    jaw: 0.9,
    brow: 4,
  },
  {
    x: 0,
    lean: 0,
    wide: 39,
    tall: 114,
    lift: 18,
    left: [-62, 34],
    right: [62, 32],
    jaw: 1,
    brow: 4,
  },
  {
    x: 0,
    lean: 0,
    wide: 56,
    tall: 78,
    lift: 0,
    left: [-78, 146],
    right: [78, 146],
    jaw: 0.8,
    brow: 5,
  },
  {
    x: 0,
    lean: -9,
    wide: 48,
    tall: 110,
    lift: 0,
    left: [-66, 96],
    right: [66, 94],
    jaw: 1.35,
    brow: 1,
  },
  {
    x: 4,
    lean: 22,
    wide: 45,
    tall: 88,
    lift: 0,
    left: [-54, 150],
    right: [66, 150],
    jaw: 0.15,
    brow: -4,
  },
];

function hand(layer, [x, y], dir) {
  // Dedos de toco de lápis, com a ponta de grafite.
  for (let i = 0; i < 4; i++) {
    const a = dir + (i - 1.5) * 0.42;
    layer.stroke(
      (t) => [x + Math.cos(a) * (5 + t * 17), y + Math.sin(a) * (5 + t * 17)],
      (t) => (t > 0.72 ? 3.3 * (1 - t) * 3 + 0.5 : 3.1),
      (t, u) => (t > 0.88 ? INK[3] : t > 0.7 ? PAPER[2] : pick(BLUE, 1.5 + u)),
    );
  }
  layer.ellipse(x, y, 10, 9, (px, py, u, v) =>
    pick(RUBBER, 1.5 + u + v + (fractalNoise(px / 3, py / 3) - 0.5)),
  );
}

function draw(layer, frame) {
  const pose = POSES[frame];
  const base = FLOOR - 4 - pose.lift;
  const top = base - pose.tall;
  const cx = MIDDLE + pose.x;
  const slant = (y) => (pose.lean * (base - y)) / pose.tall;
  const random = createRandom(40 + frame);
  const shoulder = top + pose.tall * 0.46;
  const reach = [
    [-1, pose.left],
    [1, pose.right],
  ];
  for (const [side, [hx, hy]] of reach) {
    const from = [cx + side * (pose.wide - 5) + slant(shoulder), shoulder];
    const to = [MIDDLE + hx, hy];
    const elbow = [(from[0] + to[0]) / 2 + side * 15, (from[1] + to[1]) / 2 - 11];
    layer.stroke(
      bezier(from, elbow, elbow, to),
      (t) => 11 - Math.sin(t * Math.PI) * 4.5,
      (t, u, x, y) =>
        pick(
          RUBBER,
          2.1 +
            u * 1.5 +
            (Math.floor(t * 11) % 2 ? 0.6 : 0) +
            (fractalNoise(x / 4, y / 4) - 0.5) * 1.4,
        ),
    );
    hand(
      layer,
      to,
      frame === 4 || frame === 2
        ? -Math.PI / 2 + side * 0.3
        : frame === 3
          ? 0.4
          : frame === 6
            ? side < 0
              ? Math.PI
              : 0
            : Math.PI / 2 - side * 0.3,
    );
  }
  // O bloco: gasto em cima, com as quinas roídas.
  const middle = base - pose.tall * 0.4;
  for (let y = Math.floor(top); y <= base; y++) {
    const v = (y - top) / pose.tall;
    const round = v < 0.16 ? Math.sqrt(Math.max(0, 1 - ((0.16 - v) / 0.16) ** 2)) * 0.45 + 0.55 : 1;
    const half = pose.wide * round * (0.93 + v * 0.09);
    for (let x = Math.floor(cx - 80); x < cx + 80; x++) {
      const u = (x - cx - slant(y)) / half;
      const bite = (fractalNoise(y / 6, x < cx ? 2 : 6) - 0.45) * 0.2;
      if (Math.abs(u) > 1 - Math.max(0, bite)) continue;
      const torn =
        middle + (Math.abs(((x + 60) % 13) - 6) - 3) * 1.5 + (fractalNoise(x / 8, 3) - 0.5) * 11;
      const isSide = u > 0.7;
      if (y > torn) {
        // A luva de papelão, rasgada, com listras apagadas.
        const stripe = y > base - 17 && y < base - 8;
        const shade = 1.5 + u * 0.9 + (isSide ? 1 : 0) + (fractalNoise(x / 7, y / 5) - 0.5) * 1.4;
        layer.set(
          x,
          y,
          y < torn + 2.5 ? PAPER[1] : stripe ? pick(PAPER, 1.6 + u) : pick(BLUE, shade),
        );
        continue;
      }
      // Grafite esfregado de tudo o que ela já apagou.
      const smear = fractalNoise(x / 19 + frame * 0.02, y / 5 + 9);
      const crack = Math.abs(fractalNoise(x / 17 + 3, y / 14) - 0.5) < 0.011;
      layer.set(
        x,
        y,
        crack
          ? RUBBER[5]
          : smear > 0.64 && v < 0.55
            ? pick(INK, 0.4 + (smear - 0.6) * 5)
            : pick(
                RUBBER,
                0.9 +
                  u * 0.95 +
                  v * 0.8 +
                  (isSide ? 1.2 : 0) +
                  (fractalNoise(x / 4, y / 4) - 0.5) * 1.3,
              ),
      );
    }
  }
  face(layer, frame, pose, cx, top, slant);
  // Letras apagadas ainda grudadas nela.
  const spots = [
    [-31, 0.36],
    [27, 0.18],
    [-22, 0.13],
    [33, 0.44],
    [-36, 0.52],
  ];
  for (const [i, [dx, at]] of spots.entries()) {
    const y = Math.round(top + pose.tall * at);
    glyph(layer, Math.round(cx + dx + slant(y)), y, i * 3 + 1, INK[3]);
  }
  // O monte de farelo em que ela anda.
  const mess = frame === 3 || frame === 5 ? 78 : 58;
  for (let i = 0; i < mess; i++) {
    const far = (random() - 0.5) * 2;
    const x = cx + far * (pose.wide + (frame === 5 ? 32 : 17));
    const y = FLOOR - 1 - random() * 9 * (1 - Math.abs(far) * 0.7) + (pose.lift ? 2 : 0);
    layer.ellipse(x, y, 2 + random() * 3, 1.4 + random() * 1.5, RUBBER[Math.floor(random() * 3)]);
  }
}

function face(layer, frame, pose, cx, top, slant) {
  const eyes = top + pose.tall * 0.24;
  const x0 = cx + slant(eyes);
  const tired = frame === 7;
  for (const s of [-1, 1]) {
    const x = x0 + s * 17;
    // Órbitas escavadas, com um pontinho aceso lá no fundo.
    layer.ellipse(x, eyes, 12, tired ? 6 : 11, RUBBER[4]);
    layer.ellipse(x, eyes + 1, 9.5, tired ? 3 : 9, LINE);
    if (!tired) layer.ellipse(x - s * 2 + pose.lean / 14, eyes + 2, 2.4, 2.4, '#ffffff');
    layer.stroke(
      (t) => [x - s * 13 + s * t * 27, eyes - 8 + pose.brow * (1 - t) * 1.2 - t * 3],
      () => 2.6,
      RUBBER[3],
    );
    for (let i = 0; i < 3; i++)
      layer.stroke(
        (t) => [x - 5 + i * 5, eyes + 9 + t * (7 + ((i * 5) % 7))],
        (t) => 1.4 - t,
        INK[3],
      );
  }
  const mouth = top + pose.tall * 0.46;
  const mx = cx + slant(mouth);
  const [rx, ry] = [frame === 6 ? 17 : 26, 3 + pose.jaw * 13];
  layer.ellipse(mx, mouth, rx + 2, ry + 2, RUBBER[4]);
  layer.ellipse(mx, mouth, rx, ry, LINE);
  if (frame === 6) return;
  // Dentes de lápis quebrado.
  for (let i = -4; i <= 4; i++) {
    const x = mx + i * 5.4;
    const gap = ry * Math.sqrt(Math.max(0, 1 - ((x - mx) / rx) ** 2));
    if (gap < 1.5) continue;
    for (const s of [-1, 1]) {
      const long = Math.min(gap * 0.85, 5.5 + ((i * i * 3) % 4));
      layer.stroke(
        (t) => [x + (s > 0 ? 2.5 : 0), mouth + s * (gap - t * long)],
        (t) => 2.4 - t * 1.9,
        (t) => (t > 0.78 ? INK[0] : t > 0.5 ? PAPER[1] : WOOD[0]),
      );
    }
  }
}

export function eraser() {
  const canvas = new Canvas(FRAME.width * FRAME.count, FRAME.height);
  for (let frame = 0; frame < FRAME.count; frame++) {
    const layer = new Layer(FRAME.width, FRAME.height);
    const put = layer.set.bind(layer);
    layer.set = (x, y, color) => put(Math.round(x), Math.round(y), color);
    draw(layer, frame);
    layer.outline(LINE).drawTo(canvas, frame * FRAME.width);
  }
  return canvas;
}
