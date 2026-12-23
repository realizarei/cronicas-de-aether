import { bezier, Layer } from '../layer.mjs';
import { createRandom, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { finish, pick } from '../roots/props.mjs';
import { INK } from '../world/palette.mjs';
import { sheet } from './creatures.mjs';
import { GOLD, PINK, ROCK, SEA, VIOLET, WOOD } from './palette.mjs';

const BONE = ['#f6f4ff', '#d3d3ea', '#a3a0c8', '#6d6a9a', '#434070', '#26234a'];
const TEETH = ['#fffbea', '#e6d3ac', '#a88c78'];
const MAW = ['#ff9f9a', '#c43f5c', '#6e1a3c', '#2a0a20', '#0e0412'];
const KINDS = {
  stone: {
    skin: ['#c9d3ce', '#93a5a4', '#667c86', '#465a6e', '#2f3d56', '#1e2840'],
    eye: ['#fff3b0', '#ffb347', '#c4543f'],
    fin: ['#9fce5c', '#5d9e50', '#387250', '#25504c'],
  },
  water: {
    skin: [...SEA.slice(0, 6)],
    eye: ['#ffffff', '#c9fff2', '#2672a3'],
    fin: ['#f1fffb', '#a6f4ee', '#3fc4cf', '#2672a3'],
  },
  abyss: {
    skin: BONE,
    eye: ['#ffffff', '#ff8aa0', '#b5264a'],
    fin: ['#8a58c0', '#5e3a95', '#3f2869', '#241a4a'],
  },
};
export const HEAD = { width: 168, height: 178, frames: 7 };
const CX = 84;
/** Quadros: 0-1 respira, 2 mira, 3 boca aberta, 4 mordida, 5 tonta, 6 caída de boca aberta. */
const JAW = [6, 9, 22, 46, 3, 20, 50];

function head(kind) {
  const { skin, eye, fin } = KINDS[kind];
  return (layer, frame) => {
    const jaw = JAW[frame];
    const rear = frame === 2 ? -8 : frame === 3 ? -4 : frame === 1 ? 2 : frame >= 5 ? 8 : 0;
    const y = 80 + rear;
    const rough = (x, py) =>
      (fractalNoise(x / (kind === 'stone' ? 9 : 16), py / (kind === 'stone' ? 8 : 6)) - 0.5) *
      (kind === 'stone' ? 2.4 : 1.2);
    const hide = (_s) => (x, py, u, v) => {
      if (kind === 'stone' && Math.abs(fractalNoise(x / 13 + 4, py / 12) - 0.5) < 0.022)
        return skin[5];
      return pick(skin, 1.3 + u * 1.2 + v * 1.1 + rough(x, py));
    };
    // Barbatanas e chifres.
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const a = -0.5 - i * 0.36;
        const long = [54, 58, 50, 36][i] + (frame === 3 ? 8 : 0);
        const from = [CX + side * (34 - i * 5), y - 6 - i * 9];
        const tip = [from[0] + side * Math.cos(a) * long, from[1] + Math.sin(a) * long];
        layer.stroke(
          bezier(from, [from[0] + side * long * 0.4, from[1] - 2], [tip[0], tip[1] + 14], tip),
          (t) => 8 - t * 7,
          (t, u) => pick(fin, 0.6 + u * 1.2 + t * 1.4),
        );
        if (kind === 'water' && i < 3)
          layer.ellipse(from[0] + side * long * 0.42, from[1] - long * 0.2, 12, 8, (px, py) =>
            (px + py) % 3 ? null : fin[1],
          );
      }
      if (kind === 'abyss')
        layer.stroke(
          bezier(
            [CX + side * 26, y - 32],
            [CX + side * 40, y - 60],
            [CX + side * 20, y - 66],
            [CX + side * 34, y - 78],
          ),
          (t) => 7 - t * 6,
          (t, u) => pick(BONE, 1 + u + t),
        );
    }
    // Queixo, boca e crânio.
    layer.ellipse(CX, y + 26 + jaw * 0.72, 42 - jaw * 0.1, 19 + jaw * 0.14, hide(1));
    if (jaw > 10) {
      layer.ellipse(CX, y + 22 + jaw * 0.42, 37, 8 + jaw * 0.5, (_x, _y, u, v) =>
        pick(MAW, Math.hypot(u, v) < 0.9 ? 4.2 - Math.hypot(u, v) * 2.6 : 1),
      );
      if (kind === 'abyss')
        layer.ellipse(CX, y + 26 + jaw * 0.4, 13, jaw * 0.3, (_x, _y, u, v) =>
          Math.hypot(u, v) < 0.5 ? '#ffffff' : '#c9fff6',
        );
      else layer.ellipse(CX, y + 30 + jaw * 0.62, 17, jaw * 0.2, MAW[frame === 5 ? 0 : 1]);
      for (let i = 0; i < 9; i++) {
        const k = (i + 0.5) / 9;
        const x = CX - 32 + k * 64;
        const long = (6 + (i % 3) * 3) * (0.7 + Math.sin(k * Math.PI) * 0.6);
        layer.polygon(
          [
            [x - 3.6, y + 24 + jaw * 0.86 - Math.sin(k * Math.PI) * -4],
            [x + 3.6, y + 24 + jaw * 0.86 + Math.sin(k * Math.PI) * 4],
            [x, y + 24 + jaw * 0.86 - long],
          ],
          (px) => TEETH[px < x ? 0 : 1],
        );
      }
    }
    layer.ellipse(CX, y, 48, 34, hide(0));
    layer.ellipse(CX, y + 16, 40, 20, hide(2));
    for (let i = 0; i < 10; i++) {
      const k = (i + 0.5) / 10;
      const x = CX - 36 + k * 72;
      const long = (jaw > 10 ? 9 : 5) + ((i * 5) % 4) * 2 + (i === 1 || i === 8 ? 7 : 0);
      const top = y + 26 + Math.sin(k * Math.PI) * 6;
      layer.polygon(
        [
          [x - 3.6, top],
          [x + 3.6, top],
          [x, top + long],
        ],
        (px) => TEETH[px < x ? 0 : 1],
      );
    }
    // Narinas, testa e olhos.
    for (const side of [-1, 1]) {
      layer.ellipse(CX + side * 9, y + 17, 3.6, 2.4, skin[5]);
      const [ex, ey] = [CX + side * 25, y - 3];
      layer.ellipse(ex, ey, 13, 9.5, skin[5]);
      if (frame === 5 || frame === 6) {
        for (let i = -5; i <= 5; i++)
          layer
            .set(ex + i, Math.round(ey + (frame === 6 ? 1 : i * 0.7)), eye[1])
            .set(ex + i, Math.round(ey + (frame === 6 ? 2 : -i * 0.7)), eye[1]);
      } else {
        layer.ellipse(
          ex,
          ey,
          9.5,
          frame === 4 ? 3.4 : 7,
          (_x, _y, u, v) => eye[Math.hypot(u, v) > 0.8 ? 2 : Math.hypot(u, v) > 0.45 ? 1 : 0],
        );
        layer.ellipse(ex, ey, 1.8, frame === 4 ? 2.8 : 5.6, INK);
      }
      layer.stroke(
        bezier(
          [ex - side * 14, ey - 3],
          [ex - side * 4, ey - 13],
          [ex + side * 8, ey - 15],
          [ex + side * 17, ey - 12],
        ),
        (t) => 5 - t * 2,
        (_t, u) => pick(skin, 1.6 + u * 1.6),
      );
      if (kind === 'abyss')
        for (const [dx, dy, r] of [
          [12, -20, 4],
          [32, -18, 3],
          [4, -30, 2.6],
        ])
          layer
            .ellipse(CX + side * dx, y + dy, r + 1.4, r + 1.2, BONE[5])
            .ellipse(CX + side * dx, y + dy, r, r, frame >= 5 ? BONE[4] : eye[1]);
    }
    if (kind === 'stone') {
      // Craca e coral que cresceram na cabeça de tanto ela ficar parada.
      for (const [dx, dy, r] of [
        [-14, -28, 6],
        [6, -32, 7],
        [20, -24, 4],
      ])
        layer.ellipse(CX + dx, y + dy, r, r * 0.8, (_x, _y, u, v) =>
          Math.hypot(u, v) < 0.4 ? PINK[4] : pick(PINK, 1.4 + u + v),
        );
      layer.stroke(
        (t) => [CX - 30 + Math.sin(t * 5) * 3, y - 22 - t * 22],
        (t) => 4 - t * 2,
        (t, u) => pick(GOLD, 1 + u + t),
      );
    }
    if (kind === 'water')
      for (const [dx, dy] of [
        [-30, -16],
        [-18, -24],
        [14, -22],
      ])
        layer.ellipse(CX + dx, y + dy, 6, 2.4, '#ffffff');
  };
}

const neck = (kind) => () => {
  const { skin, fin } = KINDS[kind];
  const layer = new Layer(48, 48);
  layer.polygon(
    [
      [17, 12],
      [24, 0],
      [31, 12],
    ],
    (x) => pick(fin, 0.6 + (x - 17) / 6),
  );
  layer.ellipse(24, 26, 20, 18, (x, y, u, v) =>
    pick(skin, 1.7 + u * 1.3 + v * 1.1 + (fractalNoise(x / 7, y / 6) - 0.5) * 2),
  );
  layer.ellipse(24, 32, 12, 9, (_x, y) => pick(skin, y % 5 < 2 ? 2.2 : 0.8));
  return finish(layer);
};

/** Concha gigante: 0 aberta, 1 fechada com alguém dentro. */
function clam(layer, frame) {
  const ribs = (tone) => (x, y, u, v) =>
    pick(
      VIOLET,
      tone +
        v * 1.2 +
        (Math.abs(Math.sin(u * 8)) < 0.36 ? 1.3 : 0) +
        (fractalNoise(x / 9, y / 9) - 0.5),
    );
  if (!frame) {
    layer.ellipse(78, 42, 68, 38, ribs(1.2));
    layer.ellipse(78, 48, 56, 28, (_x, _y, u, v) =>
      pick(PINK, 0.2 + Math.hypot(u, v) * 1.4 + v * 0.7),
    );
  } else layer.ellipse(78, 46, 68, 34, ribs(0.9));
  layer.ellipse(78, 78, 72, 24, ribs(1.8));
  if (!frame) {
    layer.ellipse(78, 72, 60, 15, (_x, _y, u, v) => pick(PINK, 0.4 + Math.hypot(u, v) * 1.2));
    layer.ellipse(78, 68, 9, 8, (_x, _y, u, v) =>
      pick(['#ffffff', '#fbeee6', '#e0c8dc'], 1 + u + v),
    );
  }
  for (let i = 0; i < 9; i++) {
    const x = 16 + i * 15.5;
    const top = frame
      ? 62 + Math.sin((i / 8) * Math.PI) * 9
      : 72 + Math.sin((i / 8) * Math.PI) * 10;
    layer.polygon(
      [
        [x - 7, top + 8],
        [x + 7, top + 8],
        [x, top - 5],
      ],
      (px) => VIOLET[px < x ? 1 : 2],
    );
  }
}

/** O fundo onde o mar some: areia pálida cercada de paredão, com três buracos. */
export function paintGrotto({ width, height, floor, holes }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(53);
  const deep = ['#3d6a86', '#2c4f70', '#213c5c', '#192c49', '#121f38', '#0b1428'];
  const sand = ['#e6dcc0', '#c9c4ac', '#a3ab9e', '#7a8f92', '#55707f', '#3b5468'];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const d =
        Math.hypot((x - floor.x) / (floor.rx + 26), (y - floor.y) / (floor.ry + 22)) +
        (fractalNoise(x / 38, y / 30) - 0.5) * 0.14;
      if (d < 1) {
        const ripple = Math.sin(y / 5 + fractalNoise(x / 30, y / 12) * 9) * 0.35;
        canvas.set(
          x,
          y,
          rampColor(sand, 0.6 + d * 2.4 + ripple + (fractalNoise(x / 12, y / 9) - 0.5), x, y),
        );
        continue;
      }
      const wall = Math.min(1, (d - 1) * 3.4);
      canvas.set(
        x,
        y,
        d < 1.012
          ? INK
          : rampColor(deep, 0.4 + wall * 4.4 + (fractalNoise(x / 14, y / 22) - 0.5) * 2, x, y),
      );
    }
  for (const { x: cx, y: cy } of Object.values(holes))
    for (let y = -40; y <= 34; y++)
      for (let x = -74; x <= 74; x++) {
        const d =
          Math.hypot(x / 62, y / 27) + (fractalNoise((cx + x) / 12, (cy + y) / 9) - 0.5) * 0.24;
        if (d < 1)
          canvas.set(
            cx + x,
            cy + y,
            d > 0.9 ? INK : rampColor(deep, 3.4 + (1 - d) * 3, cx + x, cy + y),
          );
        else if (d < 1.2)
          canvas.set(
            cx + x,
            cy + y,
            rampColor(ROCK, 1.8 + (d - 1) * 6 + (y > 0 ? 0.8 : 0), cx + x, cy + y),
          );
      }
  for (let i = 0; i < 90; i++) {
    const a = random() * 6.28;
    const r = Math.sqrt(random()) * 0.92;
    const [x, y] = [
      Math.round(floor.x + Math.cos(a) * floor.rx * r),
      Math.round(floor.y + Math.sin(a) * floor.ry * r),
    ];
    canvas.set(x, y, '#fff6dc');
    canvas.set(x + 1, y, '#c9c4ac');
    canvas.set(x, y + 1, '#7a8f92');
  }
  // Ossos de baleia e cascos: o que a maré trouxe e não levou de volta.
  for (const [bx, by, n] of [
    [118, 470, 5],
    [610, 500, 4],
  ])
    for (let i = 0; i < n; i++)
      for (let t = 0; t < 1; t += 0.02) {
        const x = Math.round(bx + i * 13 + Math.sin(t * 3) * 7);
        const y = Math.round(by - t * 38);
        canvas.set(x, y, '#f3ead8');
        canvas.set(x + 1, y, '#c9b8a8');
        canvas.set(x + 2, y, INK);
      }
  return canvas;
}

/** A praia de noite. O clarão vermelho vem numa folha separada. */
function shore() {
  const [W, H] = [480, 340];
  const canvas = new Canvas(W, H);
  const random = createRandom(9);
  const sky = ['#0b0d2a', '#131640', '#1d2256', '#2a3270', '#3c4a8a'];
  const sea = ['#5a6cae', '#33448a', '#24316e', '#1a2355', '#121a40'];
  const beach = ['#8a86a8', '#6d688e', '#524d74', '#3b3759', '#2a2742'];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const edge = 186 + Math.sin(x / 52) * 5 + Math.sin(x / 17) * 2;
      if (y < 128)
        canvas.set(
          x,
          y,
          rampColor(sky, (y / 128) * 3.8 + (fractalNoise(x / 60, y / 16) - 0.5) * 0.9, x, y),
        );
      else if (y < edge)
        canvas.set(
          x,
          y,
          edge - y < 3
            ? '#c9d3f0'
            : rampColor(
                sea,
                1 +
                  ((y - 128) / 60) * 2.6 +
                  Math.sin(y / 2 + fractalNoise(x / 20, y / 3) * 8) * 0.6,
                x,
                y,
              ),
        );
      else
        canvas.set(
          x,
          y,
          rampColor(beach, 0.8 + (y - edge) / 46 + (fractalNoise(x / 14, y / 6) - 0.5), x, y),
        );
    }
  for (let i = 0; i < 150; i++)
    canvas.set(Math.floor(random() * W), Math.floor(random() * 112), i % 5 ? '#8f9ad8' : '#ffffff');
  return canvas;
}

/** O céu vermelho do lado de Aurora. */
function glare() {
  const canvas = new Canvas(480, 190);
  const fire = ['#fff0b0', '#ffb04a', '#f0603a', '#b02a3e', '#661a44'];
  for (let y = 0; y < 190; y++)
    for (let x = 0; x < 480; x++) {
      const far =
        Math.hypot((x - 96) / 150, (y - 128) / (y < 128 ? 74 : 44)) +
        (fractalNoise(x / 26, y / 13) - 0.5) * 0.5;
      if (far < 1 && (far < 0.8 || (x + y) % 2)) canvas.set(x, y, rampColor(fire, far * 4.6, x, y));
    }
  for (let x = 20; x < 180; x++) {
    const top = 126 - Math.max(0, Math.sin((x - 20) / 26) * 6 + fractalNoise(x / 7, 3) * 9);
    for (let y = Math.floor(top); y < 130; y++) canvas.set(x, y, '#170c24');
  }
  return canvas;
}

function camp(layer, frame) {
  for (const [x, turn] of [
    [8, 0.5],
    [30, -0.5],
  ])
    layer.stroke(
      (t) => [x + t * 16, 46 + turn * (t - 0.5) * 14],
      () => 3,
      (_t, u) => pick(WOOD, 1.6 + u),
    );
  for (const [dx, tall, tone] of [
    [0, 32, 2],
    [-5, 22, 1],
    [5, 24, 1],
    [0, 15, 0],
  ])
    layer.stroke(
      (t) => [27 + dx + Math.sin(t * 4 + frame * 1.6 + dx) * 4 * t, 46 - t * tall],
      (t) => 7 - t * 6.6,
      () => ['#fffbd0', '#ffc04a', '#f0663a'][tone],
    );
}

/** O mapa novo, aberto no colo: perfeito, com um X. */
function chart() {
  const layer = new Layer(300, 190);
  const random = createRandom(4);
  layer.polygon(
    [
      [4, 4],
      [296, 4],
      [296, 186],
      [4, 186],
    ],
    (x, y) =>
      x < 9 || x > 291 || y < 9 || y > 181
        ? '#c48f66'
        : fractalNoise(x / 30, y / 24) > 0.62
          ? '#f6ecd4'
          : '#fdf6e6',
  );
  for (let x = 28; x < 290; x += 24) for (let y = 12; y < 180; y++) layer.set(x, y, '#e2d8c2');
  for (let y = 26; y < 180; y += 24) for (let x = 12; x < 290; x++) layer.set(x, y, '#e2d8c2');
  for (const [cx, cy, rx, ry] of [
    [70, 62, 38, 26],
    [158, 120, 44, 30],
    [236, 66, 34, 28],
    [92, 148, 26, 15],
  ]) {
    layer.ellipse(cx, cy, rx, ry, (x, y, u, v) =>
      Math.hypot(u, v) > 0.94 ? '#4a5490' : '#cfe0c0',
    );
    for (let i = 0; i < 8; i++) {
      const [hx, hy] = [
        Math.round(cx + (random() - 0.5) * rx * 1.2),
        Math.round(cy + (random() - 0.5) * ry * 1.1),
      ];
      for (let a = 0; a < 4; a++)
        for (let b = 0; b < 4; b++) layer.set(hx + a, hy + b, b === 0 ? '#a83a4a' : '#5a64a8');
    }
  }
  // Estradas retas demais para quem anda a pé.
  for (const [x0, y0, x1, y1] of [
    [70, 62, 158, 120],
    [158, 120, 236, 66],
    [92, 148, 158, 120],
  ])
    for (let t = 0; t < 1; t += 0.006)
      if (Math.floor(t * 34) % 2)
        layer.set(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), '#4a5490');
  layer.ellipse(236, 66, 6, 5, '#7be8dc');
  for (let i = -9; i <= 9; i++)
    for (const w of [0, 1, 2])
      layer.set(236 + i + w, 66 + i, '#c2243e').set(236 + i + w, 66 - i, '#c2243e');
  return finish(layer);
}

const { width, height, frames } = HEAD;
export const HYDRA_ART = {
  ...Object.fromEntries(
    Object.keys(KINDS).flatMap((kind) => [
      [`head-${kind}`, () => sheet(width, height, frames, head(kind))],
      [`neck-${kind}`, neck(kind)],
    ]),
  ),
  clam: () => sheet(156, 106, 2, clam),
  shore,
  glare,
  camp: () => sheet(56, 56, 4, camp),
  chart,
};
