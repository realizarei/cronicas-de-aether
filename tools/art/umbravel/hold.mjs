import { hash2 } from '../cells.mjs';
import { bezier } from '../layer.mjs';
import { createRandom, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { pick } from '../roots/props.mjs';
import { fill, line, sheet } from '../sheet.mjs';
import { LINE, MASK, SHADE, VOID, WINE, WOOD } from './palette.mjs';

const SKIN = ['#ffe3d6', '#eac0b4', '#c0929a', '#8a6880', '#5a4664'];
/** Luva, porque cada herói tem a sua pele. */
const GLOVE = ['#d8b094', '#a87c68', '#7c5650', '#54383e', '#382630'];
const HAIR = ['#d4dcff', '#a4b0f4', '#7482d6', '#4a549c', '#2f366c', '#1f244c'];
const CLOTH = ['#6c78c4', '#4a5494', '#343c74', '#242a58', '#171a3c'];

/** O castelo caindo em volta, visto da beirada da ponte. */
export function holdBack() {
  const canvas = new Canvas(480, 270);
  const random = createRandom(1533);
  fill(canvas, 0, 0, 480, 270, (x, y) => {
    const far = Math.hypot((x - 250) / 300, (y - 90) / 200);
    return y > 205 + (fractalNoise(x / 30, 2) - 0.5) * 50
      ? VOID
      : rampColor(SHADE, 2 + far * 3 + y / 110 + (fractalNoise(x / 40, y / 20) - 0.5) * 1.4, x, y);
  });
  // Torres partidas ao longe.
  for (const [x, top, half, lean] of [
    [54, 66, 20, 0.1],
    [122, 102, 14, -0.08],
    [392, 52, 22, -0.12],
    [446, 92, 16, 0.1],
  ])
    for (let y = top; y < 214; y++) {
      const cx = x + (y - top) * lean;
      fill(canvas, cx - half, y, cx + half, y + 1, (px) =>
        y < top + 10 && hash2(px >> 2, 3) > (y - top) / 10
          ? null
          : rampColor(SHADE, 3.7 + (px - cx) / half, px, y),
      );
      if ((y - top) % 34 > 20 && (y - top) % 34 < 29)
        fill(canvas, cx - 3, y, cx + 3, y + 1, WINE[2]);
    }
  // Pedaços no ar e as luzes dos convidados subindo.
  for (let i = 0; i < 32; i++) {
    const [x, y, r] = [random() * 480, 20 + random() * 180, 2 + random() * 7];
    fill(canvas, x - r, y - r, x + r, y + r, (px, py) =>
      Math.abs(px - x) + Math.abs(py - y) * 1.3 < r
        ? rampColor(SHADE, 2.5 + (px - x + py - y) / r, px, py)
        : null,
    );
  }
  for (let i = 0; i < 80; i++) {
    const [x, y] = [Math.floor(random() * 480), Math.floor(random() * 190)];
    canvas.set(x, y, MASK[0]);
    if (i % 4 === 0)
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        canvas.set(x + dx, y + dy, WINE[0]);
  }
  return canvas;
}

/** A beirada firme, com o braço do herói descendo. */
export const holdArm = () =>
  sheet(
    300,
    150,
    1,
    (layer) => {
      layer.polygon(
        [
          [0, 0],
          [150, 0],
          [172, 14],
          [160, 30],
          [168, 44],
          [128, 56],
          [84, 50],
          [62, 74],
          [30, 70],
          [0, 96],
        ],
        (x, y) => {
          const seam = (y + Math.floor(x / 23) * 7) % 19 < 1.4 || x % 23 < 1.2;
          return y < 6
            ? SHADE[1]
            : pick(
                SHADE,
                2.2 + (seam ? 1.2 : 0) + y / 60 + (fractalNoise(x / 7, y / 7) - 0.5) * 1.6,
              );
        },
      );
      for (const [a, b] of [
        [
          [120, 2],
          [96, 52],
        ],
        [
          [96, 24],
          [70, 44],
        ],
        [
          [60, 0],
          [48, 40],
        ],
      ])
        line(layer, a, b, 1, LINE);
      // Manga, punho e a mão.
      layer.stroke(
        bezier([126, 2], [176, -6], [200, 20], [208, 62]),
        (t) => 17 - t * 5,
        (_t, u, x, y) => pick(WOOD, 1.2 + u * 1.2 + Math.sin(x / 5 + y / 7) * 0.4),
      );
      line(layer, [202, 52], [211, 74], 12.4, (_t, u) => pick(WINE, 1.8 + u));
      line(
        layer,
        [208, 72],
        [212, 102],
        (t) => 10 - t * 2,
        (_t, u) => pick(GLOVE, 1.2 + u * 1.2),
      );
      layer.ellipse(212, 108, 12, 13, (_x, _y, u, v) => pick(GLOVE, 1.2 + u + v * 0.6));
      for (let i = 0; i < 4; i++)
        line(
          layer,
          [203 + i * 6, 112],
          [204 + i * 5, 130 - Math.abs(i - 1.5) * 2],
          (t) => 3.4 - t,
          (_t, u) => pick(GLOVE, 1 + u + i * 0.25),
        );
      line(layer, [201, 104], [196, 122], 3.4, (_t, u) => pick(GLOVE, 0.8 + u));
    },
    LINE,
  );

/** Vésper pendurada: olha para baixo, olha para o herói, mostra o pedaço da Estrela, abre os dedos. */
export const holdVesper = () =>
  sheet(
    190,
    230,
    4,
    (layer, frame) => {
      const [x, y] = [92, 92];
      const looks = [
        { dy: 3, eye: 3 },
        { dy: -1, eye: -2 },
        { dy: -1, eye: -1 },
        { dy: -2, eye: -1.5 },
      ][frame];
      // Cabelo comprido, puxado pelo vento de baixo.
      for (let i = 0; i < 13; i++) {
        const s = i - 6;
        layer.stroke(
          bezier(
            [x + s * 3.4, y - 14],
            [x + s * 9, y + 6],
            [x + s * 10 + 14, y - 26 - Math.abs(s) * 2],
            [x + s * 11 + 32 - Math.abs(s) * 3, y - 46 + Math.abs(s) * 7 + (i % 2) * 9],
          ),
          (t) => 7 - t * 5.6,
          (_t, u) => pick(HAIR, 2.8 + u * 1.3 + (i % 3) * 0.4),
        );
      }
      // Corpo, capa curta e as pernas no vazio.
      layer.polygon(
        [
          [x - 26, y + 34],
          [x + 26, y + 34],
          [x + 22, y + 80],
          [x + 34, y + 118],
          [x + 8, y + 104],
          [x - 6, y + 122],
          [x - 16, y + 104],
          [x - 38, y + 114],
          [x - 22, y + 78],
        ],
        (px, py) => pick(CLOTH, 1.6 + (px - x) / 26 + Math.sin(px / 5 + py / 13) * 0.7),
      );
      for (const s of [-1, 1])
        line(
          layer,
          [x + s * 9, y + 98],
          [x + s * 13 - 7, y + 134],
          (t) => 7 - t * 3,
          (_t, u) => pick(CLOTH, 3 + u),
        );
      line(layer, [x - 23, y + 70], [x + 23, y + 74], 3, (t) =>
        Math.floor(t * 11) % 3 ? HAIR[1] : MASK[0],
      );
      layer.polygon(
        [
          [x - 30, y + 36],
          [x, y + 28],
          [x + 30, y + 36],
          [x + 22, y + 54],
          [x, y + 48],
          [x - 22, y + 54],
        ],
        (px, py) => pick(HAIR, 3 + (px - x) / 30 + (py - y - 40) / 16),
      );
      // O braço para cima, até a mão do herói.
      const hand = frame === 3 ? [128, 22] : [128, 12];
      layer.stroke(
        bezier([x + 24, y + 42], [x + 48, y + 26], [x + 34, y - 30], hand),
        (t) => 9.5 - t * 3,
        (t, u) => (t > 0.72 ? pick(SKIN, 1.1 + u * 1.2) : pick(CLOTH, 1.4 + u * 1.3)),
      );
      layer.ellipse(hand[0], hand[1] - 2, 8, 9, (_x, _y, u, v) => pick(SKIN, 1 + u + v * 0.6));
      for (let i = 0; i < 4; i++) {
        const open = frame === 3 ? 0.42 : 0.12;
        const a = -Math.PI / 2 + (i - 1.5) * open;
        line(
          layer,
          [hand[0] + (i - 1.5) * 3.6, hand[1] - 5],
          [hand[0] + (i - 1.5) * 3.6 + Math.cos(a) * 14, hand[1] - 5 + Math.sin(a) * 14],
          (t) => 2.8 - t,
          (_t, u) => pick(SKIN, 0.9 + u),
        );
      }
      // A outra mão: solta, ou com o pedaço da Estrela.
      const free = frame >= 2 ? [44, 66] : [38, 168];
      const bend = frame >= 2 ? [32, 122] : [46, 142];
      layer.stroke(
        bezier([x - 24, y + 42], bend, bend, free),
        (t) => 9 - t * 3,
        (t, u) => (t > 0.74 ? pick(SKIN, 1.3 + u) : pick(CLOTH, 2 + u * 1.2)),
      );
      layer.ellipse(free[0], free[1], 7.4, 7.4, (_x, _y, u, v) => pick(SKIN, 1.2 + u + v));
      if (frame === 2) {
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
          layer.polygon(
            [
              [free[0], free[1] - 14],
              [free[0] + Math.cos(a - 0.5) * 6, free[1] - 14 + Math.sin(a - 0.5) * 6],
              [free[0] + Math.cos(a) * 14, free[1] - 14 + Math.sin(a) * 14],
              [free[0] + Math.cos(a + 0.5) * 6, free[1] - 14 + Math.sin(a + 0.5) * 6],
            ],
            (_px, py) => (py < free[1] - 14 ? '#fff6d0' : '#ffd166'),
          );
        }
        layer.ellipse(free[0], free[1] - 14, 6.5, 6.5, '#fff6d0');
      }
      // Pescoço e rosto.
      line(layer, [x, y + 20], [x + 1, y + 34], 8, (_t, u) => pick(SKIN, 2.2 + u));
      layer.ellipse(x, y, 25, 28, (_x, _y, u, v) => pick(SKIN, 0.9 + u * 0.9 + v * 0.7));
      layer.polygon(
        [
          [x - 15, y + 18],
          [x + 15, y + 18],
          [x + 1, y + 32 + looks.dy * 0.3],
        ],
        (px) => pick(SKIN, 1.5 + (px - x) / 18),
      );
      const eyeY = y + 3 + looks.dy;
      for (const s of [-1, 1]) {
        const ex = x + s * 10;
        layer.ellipse(ex, eyeY, 5.8, frame === 0 ? 3.6 : 5.2, MASK[0]);
        layer.ellipse(ex, eyeY + looks.eye * 0.6, 3.8, 4, '#2aa3b8');
        layer.ellipse(ex, eyeY + looks.eye * 0.6, 2, 2.4, '#123a54');
        layer.ellipse(ex - 1.4, eyeY + looks.eye * 0.6 - 1.4, 1.2, 1.2, '#ffffff');
        layer.stroke(
          (t) => [
            ex - 6.6 + t * 13,
            eyeY - (frame === 0 ? 2.4 : 5.2) - Math.sin(t * Math.PI) * 1.6,
          ],
          () => 1.1,
          HAIR[5],
        );
        // Sobrancelha: medo, depois firmeza, depois ternura.
        const inner = [2, -3, -3.6, -4][frame];
        line(
          layer,
          [ex - s * 6, eyeY - 10 + inner * 0.6],
          [ex + s * 6, eyeY - 9 - inner * 0.3],
          1,
          HAIR[4],
        );
      }
      if (frame >= 2)
        for (const s of [-1, 1])
          line(layer, [x + s * 11, eyeY + 6], [x + s * 12, eyeY + 14], 1.1, '#a6f4ee');
      layer.ellipse(x + 1, y + 13 + looks.dy, 1.4, 1, SKIN[2]);
      if (frame === 0) layer.ellipse(x, y + 20 + looks.dy, 3, 2, WINE[3]);
      else
        layer.stroke(
          (t) => [
            x - 5 + t * 10,
            y +
              19 +
              looks.dy +
              Math.sin(t * Math.PI) * (frame === 3 ? 2.8 : frame === 2 ? 1.6 : 0.3),
          ],
          () => 1,
          WINE[3],
        );
      // O corte do duelo, e a franja com a tiara.
      line(layer, [x + 13, y + 7 + looks.dy], [x + 20, y + 16 + looks.dy], 1, WINE[1]);
      layer.polygon(
        [
          [x - 27, y + 4],
          [x - 26, y - 17],
          [x - 10, y - 31],
          [x + 12, y - 30],
          [x + 26, y - 16],
          [x + 27, y + 5],
          [x + 20, y - 8],
          [x + 8, y - 13],
          [x + 3, y - 5],
          [x - 5, y - 13],
          [x - 17, y - 7],
        ],
        (px, py) =>
          pick(
            HAIR,
            1.4 +
              (px - x) / 34 +
              (py - y + 26) / 26 +
              (Math.floor(px - py * 0.4) % 6 === 0 ? 0.9 : 0),
          ),
      );
      layer.stroke(
        (t) => [x - 25 + t * 50, y - 13 - Math.sin(t * Math.PI) * 5],
        () => 1.3,
        '#a6fff0',
      );
      layer.ellipse(x, y - 18, 2.8, 3.4, '#f0fffb');
    },
    LINE,
  );
