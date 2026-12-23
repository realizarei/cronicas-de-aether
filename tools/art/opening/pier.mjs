import { bezier, Layer } from '../layer.mjs';
import { dither, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { INK } from './figures.mjs';

const [WIDTH, HEIGHT] = [480, 270];
const DUSK = [
  '#fff3c4',
  '#ffd08a',
  '#ff9e7c',
  '#dd6f86',
  '#9c5591',
  '#64468a',
  '#43377a',
  '#2e2963',
];
const WATER = ['#ffe9b0', '#ffb088', '#d9748c', '#8f5a96', '#574f94', '#3a4386', '#28336c'];
const HULL = ['#c98a72', '#8d5b66', '#633f5c', '#452f52', '#302245'];
const PLANK = ['#ffc896', '#d18d74', '#99626a', '#6d465f', '#4a3150', '#312142'];
const COAT = ['#fff0b0', '#ffce62', '#e8963f', '#a85f42', '#6e3f42'];
const BEARD = ['#ffffff', '#efe4ec', '#c4b4d0', '#8f82ac'];
const SKIN = ['#ffd2a8', '#dd9a7a', '#a86862', '#744654'];
const SHADE = ['#b98aa0', '#8a6590', '#624a7c', '#453566', '#2e254f', '#1c173a'];
const CLOAK = ['#8fb0dc', '#5b78ae', '#3f5588', '#2c3b68', '#1f294e', '#141a36'];
const SCARF = ['#ffc0a0', '#f07a68', '#c24a5c', '#8a2f50', '#582245'];
const SUN = { x: 330, y: 136 };

const pick = (ramp, light) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];

function piece(canvas, draw) {
  const layer = new Layer(WIDTH, HEIGHT);
  draw(layer);
  layer.outline(INK).drawTo(canvas);
}

/** Céu e mar no fim da tarde, com o sol encostando na água. */
function dusk(horizon) {
  const canvas = new Canvas(WIDTH, HEIGHT);
  for (let y = 0; y < HEIGHT; y++)
    for (let x = 0; x < WIDTH; x++) {
      if (y < horizon) {
        const far = Math.hypot((x - SUN.x) / 210, (y - SUN.y) / 105);
        const cloud = (fractalNoise(x / 90, y / 15) - 0.5) * 2.8;
        const disc = Math.hypot(x - SUN.x, y - SUN.y) < 25;
        canvas.set(x, y, disc ? '#fffbe4' : rampColor(DUSK, far * 4.6 + cloud, x, y));
        continue;
      }
      const depth = (y - horizon) / (HEIGHT - horizon);
      const wide = 16 + depth * 92;
      const path = Math.max(0, 1 - Math.abs(x - SUN.x) / wide);
      const wave = fractalNoise(x / (12 + depth * 30), y / (1.5 + depth * 3.5));
      const glint = path > 0 && wave > 0.62 - path * 0.24;
      canvas.set(
        x,
        y,
        glint
          ? pick(WATER, 1.1 - path)
          : rampColor(WATER, 2.5 + depth * 3.2 + (wave - 0.5) * 2, x, y),
      );
    }
  return canvas;
}

/** O cais de Maravéu, cem anos atrás: o tempo em que o sol ainda se punha na maré certa. */
export function pier() {
  const canvas = dusk(146);
  // Os primeiros cascos da cidade, ao longe.
  for (const [x, y, w, mast] of [
    [18, 146, 74, 48],
    [84, 150, 56, 34],
    [128, 147, 40, 26],
    [414, 149, 64, 42],
  ])
    piece(canvas, (layer) => {
      layer.stroke(
        (t) => [x + w / 2, y - t * mast],
        () => 1.6,
        HULL[2],
      );
      layer.polygon(
        [
          [x + w / 2 + 2, y - mast + 4],
          [x + w / 2 + 2, y - 14],
          [x + w * 0.86, y - 16],
        ],
        (px) => pick(DUSK, 2.6 + (px - x) / w),
      );
      layer.polygon(
        [
          [x, y - 13],
          [x + w, y - 13],
          [x + w * 0.88, y + 5],
          [x + w * 0.12, y + 5],
        ],
        (px, py) =>
          (px + py * 2) % 17 < 2 && py < y - 5 ? '#ffd98a' : pick(HULL, 1.6 + (px - x) / w),
      );
    });
  // Tábuas do cais, em perspectiva.
  for (let y = 196; y < HEIGHT; y++)
    for (let x = 0; x < WIDTH; x++) {
      const k = (y - 196) / (HEIGHT - 196);
      const spread = 1 + k * 0.7;
      const lane = (x - 240) / spread;
      const seam = Math.abs(((lane % 34) + 34) % 34) < 1.4 / spread + 0.4;
      const warm = Math.hypot((x - SUN.x) / 230, (y - 196) / 90);
      const grain = (fractalNoise(lane / 5, y / 22) - 0.5) * 1.7;
      canvas.set(
        x,
        y,
        y < 198
          ? INK
          : y < 201
            ? PLANK[0]
            : seam
              ? PLANK[5]
              : rampColor(PLANK, 1 + warm * 2.6 + grain, x, y),
      );
    }
  // Estacas com corda.
  for (const x of [22, 176, 424])
    piece(canvas, (layer) => {
      for (let y = 168; y < 216; y++)
        for (let i = -7; i <= 7; i++)
          layer.set(x + i, y, pick(PLANK, (y < 171 ? 0.4 : 2) + i / 6 + (x < 330 ? -0.4 : 0.3)));
      for (const y of [182, 187])
        layer.stroke(
          (t) => [x - 8 + t * 16, y + Math.sin(t * Math.PI) * 2],
          () => 2,
          (_t, u) => pick(COAT, 1 + u),
        );
    });
  return canvas;
}

/** O pescador, sentado num caixote. 0 olhando o mar, 1 olhando para o Viajante, 2 preocupado. */
export function fisher(layer, s, frame) {
  const at = (x, y) => [x * s, y * s];
  const block = (left, top, right, bottom, color) => {
    for (let y = Math.round(top * s); y < bottom * s; y++)
      for (let x = Math.round(left * s); x < right * s; x++) layer.set(x, y, color(x / s, y / s));
  };
  // A vara de pesca, esquecida.
  layer.stroke(bezier(at(16, 66), at(12, 44), at(8, 22), at(2, 4)), (t) => (1.8 - t) * s, PLANK[1]);
  block(18, 62, 58, 90, (x, y) =>
    pick(PLANK, 1.6 + (x - 18) / 26 + (Math.floor(y) % 9 === 0 ? 1.4 : 0)),
  );
  for (const side of [-1, 1]) {
    layer.stroke(
      bezier(
        at(38 + side * 6, 60),
        at(38 + side * 17, 62),
        at(38 + side * 14, 72),
        at(38 + side * 13, 86),
      ),
      () => 5.6 * s,
      (_t, u) => pick(CLOAK, 1.8 + u),
    );
    layer.ellipse(...at(38 + side * 14, 87), 7.4 * s, 4 * s, INK);
  }
  for (let y = 34 * s; y < 66 * s; y++) {
    const k = (y / s - 34) / 32;
    const half = 12 + k * 7;
    for (let x = Math.floor((38 - half) * s); x < (38 + half) * s; x++) {
      const u = (x / s - 38) / half;
      layer.set(x, Math.floor(y), pick(COAT, 1.3 - u * 1.1 + k + (Math.abs(u) < 0.05 ? 1.4 : 0)));
    }
  }
  const lean = frame === 0 ? -3 : 1.5;
  // Uma mão no joelho; preocupado, ele estende a outra.
  layer.stroke(
    bezier(at(26, 40), at(18, 48), at(20, 58), at(27, 61)),
    () => 4.6 * s,
    (_t, u) => pick(COAT, 1.4 + u),
  );
  layer.ellipse(...at(28, 62), 4 * s, 3.4 * s, SKIN[1]);
  const hand = frame === 2 ? [68, 46] : [50, 62];
  layer.stroke(
    bezier(at(50, 40), at(59, 46), at(58, 55), at(...hand)),
    () => 4.6 * s,
    (_t, u) => pick(COAT, 1.6 + u),
  );
  layer.ellipse(...at(...hand), 4 * s, 3.4 * s, SKIN[0]);
  const hx = 38 + lean;
  layer.ellipse(...at(hx, 23), 12 * s, 12.5 * s, (_x, _y, u) => pick(SKIN, 0.9 - u));
  layer.ellipse(...at(hx + lean * 0.4, 33), 11.5 * s, 10 * s, (_x, _y, u, v) =>
    v < -0.35 ? null : pick(BEARD, 0.8 - u + v * 0.8),
  );
  // Chapéu de chuva.
  layer.ellipse(...at(hx, 13), 12 * s, 10 * s, (_x, _y, u, v) =>
    v > 0.4 ? null : pick(COAT, 1 - u + v),
  );
  layer.ellipse(...at(hx, 16.5), 18 * s, 4.4 * s, (_x, _y, u, v) => pick(COAT, 1.4 - u + v));
  const eye = hx + lean * 0.8;
  for (const side of [-1, 1]) {
    layer.ellipse(...at(eye + side * 4.6, 24), 1.5 * s, (frame ? 2 : 1.2) * s, INK);
    layer.stroke(
      (t) => at(eye + side * (2.6 + t * 5), 20.6 - (frame === 2 ? (1 - t) * 2.2 : t * 0.8)),
      () => 1.2 * s,
      BEARD[0],
    );
  }
  layer.ellipse(...at(eye, 28), 3 * s, 2.5 * s, SKIN[2]);
}

/** Só da ponta do nariz para baixo, no escuro do capuz. A câmera não sobe. */
function face(isSmiling) {
  const canvas = dusk(196);
  // Ombros e capa.
  piece(canvas, (layer) => {
    for (let y = 150; y < HEIGHT; y++) {
      const half = 78 + Math.sqrt((y - 150) / 120) * 150;
      for (let x = Math.floor(240 - half); x < 240 + half; x++) {
        const u = (x - 240) / half;
        layer.set(
          x,
          y,
          pick(CLOAK, 3 - u * 2 + Math.sin(u * 13) * 0.6 + (dither(x, y) - 0.5) * 0.6),
        );
      }
    }
  });
  // Capuz em volta do rosto.
  piece(canvas, (layer) => {
    layer.ellipse(240, 66, 124, 142, (x, y, u, v) =>
      pick(CLOAK, 2.6 - u * 2.3 + v * 0.6 + (fractalNoise(x / 26, y / 40) - 0.5) * 1.6),
    );
  });
  piece(canvas, (layer) => {
    layer.ellipse(240, 62, 92, 122, (x, y, u, v) => {
      const light = 3.3 - u * 2.5 - Math.max(0, v) * 0.9 + (y < 62 ? (62 - y) / 26 : 0);
      return rampColor(SHADE, Math.max(0.4, light), x, y);
    });
  });
  const layer = new Layer(WIDTH, HEIGHT);
  // Nariz: só a ponta, com luz do lado do sol.
  layer.stroke(bezier([228, 66], [226, 80], [236, 84], [243, 80]), () => 1.5, SHADE[4]);
  layer.stroke(bezier([243, 80], [252, 83], [259, 78], [256, 68]), () => 1.5, SHADE[3]);
  layer.stroke(bezier([249, 44], [252, 56], [254, 64], [252, 72]), (t) => 0.8 + t * 1.8, SHADE[1]);
  if (isSmiling) {
    // Sorri com a boca toda, e só com a boca.
    const lip = (t) => 116 + Math.sin(t * Math.PI) * 9;
    const chin = (t) => 116 + Math.sin(t * Math.PI) * 24;
    layer.polygon(
      Array.from({ length: 41 }, (_, i) =>
        i <= 20 ? [204 + (i / 20) * 78, lip(i / 20)] : [282 - (i / 20 - 1) * 78, chin(i / 20 - 1)],
      ),
      (x, y) =>
        y > chin((x - 204) / 78) - 4 ? '#b58fa8' : x > 262 || x < 218 ? '#d8bccb' : '#f3dfe2',
    );
    layer.stroke(
      (t) => [203 + t * 80, lip(t)],
      (t) => 0.9 + Math.sin(t * Math.PI),
      SHADE[5],
    );
    layer.stroke(
      (t) => [203 + t * 80, chin(t)],
      (t) => 0.9 + Math.sin(t * Math.PI),
      SHADE[5],
    );
    layer.stroke(bezier([197, 108], [199, 113], [201, 117], [206, 119]), () => 1.5, SHADE[5]);
    layer.stroke(bezier([289, 108], [288, 113], [285, 117], [280, 119]), () => 1.5, SHADE[4]);
    layer.stroke(bezier([274, 82], [286, 88], [294, 97], [296, 108]), () => 1.2, SHADE[1]);
  } else {
    layer.stroke(
      bezier([216, 124], [232, 119], [254, 119], [270, 124]),
      (t) => 1.2 + Math.sin(t * Math.PI) * 1.1,
      SHADE[5],
    );
    layer.stroke(bezier([230, 133], [238, 137], [248, 137], [256, 133]), () => 1.2, SHADE[2]);
  }
  layer.drawTo(canvas);
  // Cachecol por cima do queixo.
  piece(canvas, (scarf) => {
    scarf.stroke(
      bezier([126, 172], [176, 214], [304, 214], [354, 172]),
      () => 21,
      (t, u, x, y) =>
        pick(SCARF, 2.6 - t * 1.4 + u * 1.1 + (fractalNoise(x / 5, y / 24) - 0.5) * 1.6),
    );
  });
  return canvas;
}
export const faceShut = () => face(false);
export const faceSmiling = () => face(true);
