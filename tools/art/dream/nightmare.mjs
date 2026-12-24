import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { pick } from '../roots/props.mjs';
import { BLOOD, DREAM, LINE, MASK, SHROUD, TIMBER, VOID } from './palette.mjs';

export const FRAME = { width: 216, height: 184, count: 8 };
const FLOOR = 178;
const MIDDLE = 108;

/** 0-1 respirando, 2 mãos ao alto, 3 armando, 4 gritando, 5 curvado, 6 investindo, 7 garra no chão. */
const POSES = [
  { head: [0, 70], lean: 0, left: [-66, 142], right: [66, 140], jaw: 0, doors: 0.35 },
  { head: [0, 73], lean: 0, left: [-68, 146], right: [68, 144], jaw: 0, doors: 0.5 },
  { head: [0, 66], lean: 0, left: [-58, 38], right: [58, 36], jaw: 0.5, doors: 0.8 },
  { head: [-12, 78], lean: -14, left: [-74, 110], right: [60, 98], jaw: 0.3, doors: 0.2 },
  { head: [0, 64], lean: 0, left: [-76, 94], right: [76, 92], jaw: 1, doors: 1 },
  { head: [8, 116], lean: 12, left: [-44, 172], right: [56, 173], jaw: 0.2, doors: 0.9 },
  { head: [26, 88], lean: 28, left: [54, 116], right: [78, 130], jaw: 0.8, doors: 0.6 },
  { head: [14, 90], lean: 14, left: [-60, 120], right: [70, 172], jaw: 0.4, doors: 0.4 },
];

const lit =
  (ramp, base, side = 0) =>
  (x, y) =>
    pick(ramp, base + side + (fractalNoise(x / 4, y / 13) - 0.5) * 1.9);

/** Dedos compridos demais, com um nó a mais. */
function claw(layer, [x, y], dir, open) {
  layer.ellipse(x, y, 7, 6, (_x, _y, u, v) => pick(SHROUD, 1.2 + u + v));
  for (let i = 0; i < 4; i++) {
    const a = dir + (i - 1.5) * (open ? 0.46 : 0.26);
    const long = 21 - Math.abs(i - 1.5) * 2.5;
    const [mx, my] = [x + Math.cos(a) * long * 0.55, y + Math.sin(a) * long * 0.55];
    const bend = a + (i < 2 ? 0.45 : -0.45) * (open ? 0.7 : 1);
    layer.stroke(
      bezier(
        [x, y],
        [mx, my],
        [mx, my],
        [mx + Math.cos(bend) * long * 0.62, my + Math.sin(bend) * long * 0.62],
      ),
      (t) => 2.7 - t * 1.9,
      (t) => (t > 0.76 ? MASK[1] : pick(SHROUD, 0.7 + t)),
    );
  }
}

function arm(layer, from, to, side, thick, elbow) {
  const middle = [(from[0] + to[0]) / 2 + side * elbow, (from[1] + to[1]) / 2 - elbow * 0.55];
  const shade = (t, u, x, y) =>
    pick(SHROUD, 1.7 + u * 1.5 + (fractalNoise(x / 3, y / 7) - 0.5) * 1.5 - (t < 0.1 ? 0.4 : 0));
  layer.stroke(
    bezier(from, [from[0] + side * 12, from[1] - 6], middle, middle),
    (t) => thick - t * 1.8,
    shade,
  );
  layer.stroke(
    bezier(middle, middle, [to[0] + side * 4, (middle[1] + to[1]) / 2], to),
    (t) => thick - 1.6 - t * 1.8,
    shade,
  );
  layer.ellipse(middle[0], middle[1], thick - 0.8, thick - 0.8, (_x, _y, u, v) =>
    pick(SHROUD, 0.9 + u + v),
  );
}

function draw(layer, frame) {
  const { head, lean, left, right, jaw, doors } = POSES[frame];
  const [hx, hy] = [MIDDLE + head[0], head[1]];
  const chest = [MIDDLE + lean * 0.75, hy + 26];
  const isDown = frame === 5;
  const hips = [MIDDLE - lean * 0.1, Math.min(FLOOR - 14, hy + 78)];
  // Pernas de cadeira saindo das costas, como patas.
  for (const s of [-1, 1])
    for (const [i, reach] of [52, 38].entries()) {
      const knee = [chest[0] + s * reach, chest[1] - 14 + i * 26 - (frame === 4 ? 12 : 0)];
      const foot = [MIDDLE + s * (reach + 20 - i * 12), FLOOR - 2 - i * 3];
      for (const [a, b] of [
        [chest, knee],
        [knee, foot],
      ])
        layer.stroke(
          (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
          (t) => (a === chest ? 3.4 : 3.4 - t * 2),
          (_t, u, x, y) => pick(TIMBER, 2.6 + u + (fractalNoise(x / 3, y / 3) - 0.5)),
        );
      layer.ellipse(knee[0], knee[1], 4, 4, TIMBER[2]);
    }
  // O lençol que arrasta.
  const hem = Array.from({ length: 15 }, (_, i) => [
    MIDDLE + 47 - i * 6.7,
    FLOOR - (i % 2 ? 9 + (i % 3) * 3 : 0),
  ]);
  layer.polygon(
    [
      [chest[0] - 25, chest[1] - 10],
      [chest[0] + 25, chest[1] - 10],
      [hips[0] + 31, hips[1]],
      ...hem,
      [hips[0] - 31, hips[1]],
    ],
    (x, y) => {
      const fold = Math.sin((x - chest[0] - (y - chest[1]) * 0.1) / 5.2 + Math.sin(y / 23));
      return pick(SHROUD, 2.6 - fold * 1.3 + (y - chest[1]) / 62 + (x > MIDDLE ? 0.5 : -0.2));
    },
  );
  // O armário aberto no peito: lá dentro, quem ficou.
  const [cw, ch] = [22, isDown ? 34 : 50];
  const [x0, y0] = [Math.round(chest[0] - cw), Math.round(chest[1] - 6)];
  const slab = (points, color) => layer.polygon(points, color);
  slab(
    [
      [x0, y0],
      [x0 + cw * 2, y0],
      [x0 + cw * 2 - 2, y0 + ch],
      [x0 + 2, y0 + ch],
    ],
    lit(TIMBER, 2),
  );
  slab(
    [
      [x0 + 4, y0 + 5],
      [x0 + cw * 2 - 4, y0 + 5],
      [x0 + cw * 2 - 6, y0 + ch - 4],
      [x0 + 6, y0 + ch - 4],
    ],
    (x, y) => pick(VOID, 3.2 + Math.hypot((x - chest[0]) / 16, (y - y0 - ch / 2) / 22) * 1.6),
  );
  for (const [ex, ey, size] of [
    [-8, 0.3, 2.6],
    [7, 0.24, 2],
    [1, 0.52, 3],
    [-9, 0.7, 2],
    [10, 0.66, 2.4],
  ])
    for (const s of [-1, 1])
      layer.ellipse(
        chest[0] + ex + s * size,
        y0 + ch * ey + 2,
        size * 0.62,
        size * (0.4 + doors * 0.5),
        MASK[frame === 4 ? 0 : 1],
      );
  for (let i = 0; i < 6; i++) {
    const tx = x0 + 6 + i * 5.6;
    slab(
      [
        [tx, y0 + 5],
        [tx + 4.6, y0 + 5],
        [tx + 2.3, y0 + 11 + (i % 2) * 3],
      ],
      MASK[2],
    );
    slab(
      [
        [tx, y0 + ch - 4],
        [tx + 4.6, y0 + ch - 4],
        [tx + 2.3, y0 + ch - 11],
      ],
      MASK[3],
    );
  }
  for (const s of [-1, 1]) {
    const hinge = chest[0] + s * (cw - 1);
    const out = hinge + s * (7 + doors * 13);
    slab(
      [
        [hinge, y0 + 2],
        [out, y0 - 5],
        [out + s * 2, y0 + ch + 5],
        [hinge, y0 + ch - 2],
      ],
      lit(TIMBER, s < 0 ? 1.2 : 2.5),
    );
    layer.ellipse(out - s * 5, y0 + ch / 2, 1.8, 1.8, MASK[1]);
  }
  for (const [side, hand] of [
    [-1, left],
    [1, right],
  ]) {
    const to = [MIDDLE + hand[0], hand[1]];
    arm(
      layer,
      [chest[0] + side * 19, chest[1] - 8],
      to,
      frame === 6 ? 1 : side,
      8,
      frame === 2 ? 16 : isDown ? 13 : 12,
    );
    const aim =
      frame === 2
        ? -Math.PI / 2
        : frame === 6
          ? 0.25
          : frame === 4
            ? side < 0
              ? Math.PI * 0.95
              : 0.15
            : Math.PI / 2 - side * 0.22;
    claw(layer, to, aim, frame === 2 || frame === 4 || frame === 7);
  }
  // Coroa: pés de cadeira quebrados.
  for (const [at, far, tilt] of [
    [-13, 26, -13],
    [-7, 35, -5],
    [0, 28, 2],
    [7, 37, 7],
    [13, 25, 15],
  ])
    layer.stroke(
      (t) => [hx + at + tilt * t, hy - 13 - far * t * (isDown ? 0.7 : 1)],
      (t) => (Math.abs(t - 0.45) < 0.08 || t > 0.9 ? 4 : 2.6),
      (_t, u, x, y) => pick(TIMBER, 1.6 + u * 1.2 + (fractalNoise(x / 2, y / 6) - 0.5)),
    );
  // Cabelo escorrido e a máscara de porcelana.
  layer.ellipse(hx, hy, 21, 21, (x, y) => pick(SHROUD, 3.4 + Math.sin(x / 2) + (y - hy) / 24));
  for (const s of [-1, 1])
    layer.stroke(
      bezier(
        [hx + s * 15, hy - 6],
        [hx + s * 24, hy + 8],
        [hx + s * 18, hy + 20],
        [hx + s * 24, hy + 37],
      ),
      (t) => 5.5 - t * 4.6,
      (_t, u) => pick(SHROUD, 3.4 + u),
    );
  layer.ellipse(hx, hy, 15, 18.5 + jaw * 3, (x, y, u, v) =>
    pick(MASK, 0.55 + u * 1.2 + v * 0.9 + (fractalNoise(x / 5, y / 5) - 0.5)),
  );
  for (const s of [-1, 1]) {
    layer.ellipse(hx + s * 6.4, hy - 3, 4.4, isDown ? 2 : 6 + jaw, LINE);
    if (!isDown) layer.ellipse(hx + s * 6, hy - 2, 1.5, 1.8, BLOOD[0]);
    layer.stroke(
      (t) => [hx + s * (6.4 + Math.sin(t * 5)), hy + 2 + t * 15],
      (t) => 1.9 - t,
      LINE,
    );
  }
  // Rachadura.
  for (const [i, dx] of [0, 1, 1, 3, 2, 4, 5].entries())
    layer.set(Math.round(hx + 1 + dx), Math.round(hy - 17 + i * 1.6), MASK[4]);
  const mouth = 1.6 + jaw * 9;
  layer.ellipse(hx, hy + 11 + jaw * 3, 7 + jaw * 2, mouth, (_x, _y, _u, v) =>
    v > 0.4 && jaw > 0.4 ? BLOOD[3] : LINE,
  );
  if (jaw > 0.25)
    for (let i = -3; i <= 3; i++) {
      const tx = hx + i * 2.4;
      const gap = mouth * Math.sqrt(Math.max(0, 1 - (i / 4.2) ** 2));
      for (const s of [-1, 1])
        layer.stroke(
          (t) => [tx, hy + 11 + jaw * 3 + s * (gap - t * 3.4)],
          () => 0.8,
          MASK[0],
        );
    }
  else
    for (let i = -2; i <= 2; i++)
      layer.stroke(
        (t) => [hx + i * 3, hy + 8.6 + t * 5],
        () => 0.6,
        MASK[4],
      );
}

export function nightmare() {
  const canvas = new Canvas(FRAME.width * FRAME.count, FRAME.height);
  for (let frame = 0; frame < FRAME.count; frame++) {
    const layer = new Layer(FRAME.width, FRAME.height);
    const put = layer.set.bind(layer);
    layer.set = (x, y, color) => put(Math.round(x), Math.round(y), color);
    draw(layer, frame);
    layer.outline(LINE);
    // Luz da lua: uma linha clara do lado esquerdo.
    const edge = [];
    for (let y = 1; y < FRAME.height; y++)
      for (let x = 2; x < FRAME.width - 2; x++)
        if (layer.has(x, y) && !layer.has(x - 2, y) && layer.has(x - 1, y)) edge.push([x, y]);
    for (const [x, y] of edge) if (fractalNoise(x / 6, y / 9) > 0.4) layer.set(x, y, DREAM[3]);
    layer.drawTo(canvas, frame * FRAME.width);
  }
  return canvas;
}
