import { bezier, Layer } from '../layer.mjs';
import { fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { INK } from './figures.mjs';

const [WIDTH, HEIGHT] = [480, 270];
const MID = WIDTH / 2;
const BACK = ['#2f86ac', '#2a5590', '#273a74', '#211d56', '#15133e', '#0c0a2a'];
const CLOAK = ['#b9f4ff', '#7fb4e6', '#5276b8', '#37508c', '#263868', '#1a264c', '#121a38'];
const TUNIC = ['#fff6dc', '#f0d2a4', '#c99c78', '#94685f', '#624453', '#3f2f45'];
const SCARF = ['#ffd2a8', '#ff8f76', '#d9515a', '#a03355', '#672546', '#421a37'];
const GLOVE = ['#ffe2b0', '#dca070', '#a86c4e', '#754840', '#4a2f36', '#301f2c'];
const LIGHT = ['#ffffff', '#ffffff', '#d9fffa', '#94f2e8', '#50c8d6'];

const pick = (ramp, light) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];
const soft = (x, y, size = 18) => fractalNoise(x / size, y / (size * 0.8)) - 0.5;

/** Pinta uma peça com contorno próprio. */
function piece(canvas, draw) {
  const layer = new Layer(WIDTH, HEIGHT);
  draw(layer);
  layer.outline(INK).drawTo(canvas);
}

/**
 * O Viajante de frente, do pescoço à cintura: a câmera corta o rosto.
 * Segurando, a luz flutua entre as mãos. Abraçando, ela quase some contra o peito.
 */
function chest(isHugging) {
  const canvas = new Canvas(WIDTH, HEIGHT);
  const lamp = isHugging ? { x: MID, y: 152, reach: 92 } : { x: MID, y: 146, reach: 150 };
  /** Quanto falta de luz em cada ponto, de 0 a 1. */
  const dark = (x, y) => Math.min(1, Math.hypot(x - lamp.x, (y - lamp.y) * 1.1) / lamp.reach);

  for (let y = 0; y < HEIGHT; y++)
    for (let x = 0; x < WIDTH; x++) {
      const far = Math.hypot((x - MID) * 0.8, y - 120) / (isHugging ? 38 : 50);
      canvas.set(x, y, rampColor(BACK, far + soft(x, y, 46) * 1.4, x, y));
    }

  // Capa caindo dos ombros, com dobras.
  piece(canvas, (layer) => {
    for (let y = 58; y < HEIGHT; y++) {
      const k = (y - 58) / (HEIGHT - 58);
      const half = 62 + Math.sqrt(Math.min(1, k * 3.4)) * 58 + k * 30;
      for (let x = Math.floor(MID - half); x < MID + half; x++) {
        const u = (x - MID) / half;
        const fold = Math.sin(u * 13 + k * 2.2) * 0.7;
        const rim = Math.abs(u) > 1 - 3 / half ? -1.6 : 0;
        layer.set(x, y, pick(CLOAK, 1.7 + dark(x, y) * 3.2 + fold + rim));
      }
    }
  });
  // Túnica no vão da capa, com cordão.
  piece(canvas, (layer) => {
    for (let y = 66; y < HEIGHT; y++) {
      const half = 20 + (y - 66) * 0.13;
      for (let x = Math.floor(MID - half); x < MID + half; x++) {
        const u = (x - MID) / half;
        const crease = Math.sin(y / 17 + Math.abs(u) * 3) * 0.35;
        layer.set(x, y, pick(TUNIC, 0.5 + dark(x, y) * 3.6 + Math.abs(u) * 0.7 + crease));
      }
    }
    for (let i = 0; i < 4; i++)
      for (const s of [-1, 1])
        layer.stroke(
          (t) => [MID - 7 * s + 14 * s * t, 84 + i * 11 + t * 8],
          () => 1.3,
          GLOVE[2],
        );
  });
  // Alça da bolsa, atravessando o peito.
  piece(canvas, (layer) =>
    layer.stroke(
      bezier([176, 74], [214, 128], [262, 186], [322, 268]),
      () => 6,
      (t, side, x, y) =>
        Math.abs(side) > 0.62 && Math.floor(t * 46) % 2
          ? GLOVE[1]
          : pick(GLOVE, 1 + dark(x, y) * 3.2 + side * 0.5),
    ),
  );
  // Cachecol: duas voltas no pescoço e uma ponta ao vento.
  piece(canvas, (layer) =>
    layer.stroke(
      bezier([286, 56], [340, 54], [392, 84], [452, 58]),
      (t) => 15 - t * 5,
      (t, side, x, y) =>
        t > 0.93 && Math.floor(side * 4) % 2
          ? null
          : pick(SCARF, 1.5 + dark(x, y) * 1.7 + side * 0.8),
    ),
  );
  for (const [y, half, thick] of [
    [37, 58, 17],
    [58, 66, 14],
  ])
    piece(canvas, (layer) =>
      layer.stroke(
        bezier(
          [MID - half, y - 7],
          [MID - half * 0.5, y + 11],
          [MID + half * 0.5, y + 11],
          [MID + half, y - 7],
        ),
        () => thick,
        (t, side, x, py) =>
          pick(SCARF, 1.1 + dark(x, py) * 2.4 - side * 1 + Math.sin(t * 17 + side * 2) * 0.35),
      ),
    );

  // Ponta do cachecol caída na frente, com dobras.
  piece(canvas, (layer) =>
    layer.polygon(
      [
        [MID - 40, 64],
        [MID + 48, 64],
        [MID + 26, 84],
        [MID + 4, 100],
        [MID - 20, 84],
      ],
      (x, y) => pick(SCARF, 0.9 + dark(x, y) * 2 + Math.sin((x - MID) / 7 + y / 9) * 0.9),
    ),
  );

  // A luz.
  const ball = isHugging ? 27 : 31;
  if (!isHugging)
    for (let y = -ball * 2; y < ball * 2; y++)
      for (let x = -ball * 2; x < ball * 2; x++) {
        const r = Math.hypot(x, y) / ball;
        if (r < 1.5) canvas.set(lamp.x + x, lamp.y + y, rampColor(LIGHT, r * 3, x + 200, y + 200));
      }

  for (const side of [-1, 1]) {
    const at = (x, y) => [MID + side * x, y];
    const paint = (ramp, base) => (_t, u, x, y) =>
      pick(ramp, base + dark(x, y) * 3 + u * side * 0.8 + soft(x, y) * 0.5);
    if (isHugging) continue;
    // Braço dobrado, do ombro até embaixo da luz.
    piece(canvas, (layer) =>
      layer.stroke(
        bezier(at(108, 112), at(136, 196), at(108, 226), at(48, 200)),
        (t) => 27 - t * 9,
        paint(CLOAK, 1.4),
      ),
    );
    // Mão pequena, de luva: palma, polegar e a dobra dos dedos.
    piece(canvas, (layer) => {
      layer.stroke(
        bezier(at(50, 199), at(38, 197), at(26, 193), at(13, 190)),
        (t) => 13.5 - t * 1.5,
        paint(GLOVE, 0.4),
      );
      layer.stroke(
        bezier(at(42, 190), at(40, 180), at(36, 173), at(31, 168)),
        (t) => 7 - t * 1.4,
        paint(GLOVE, 0.2),
      );
    });
    piece(canvas, (layer) =>
      layer.stroke(
        bezier(at(63, 186), at(58, 194), at(56, 204), at(60, 215)),
        () => 5,
        paint(GLOVE, 1.4),
      ),
    );
  }

  if (isHugging) {
    // Clarão escapando em volta dos braços.
    for (let y = 92; y < 214; y++)
      for (let x = MID - 74; x < MID + 74; x++) {
        const r = Math.hypot((x - lamp.x) / 1.15, y - lamp.y) / ball;
        if (r < 1.75) canvas.set(x, y, rampColor(LIGHT, r * 2.4, x, y));
      }
    // Braços cruzados, apertando a luz contra o peito.
    for (const [side, low] of [
      [1, 0],
      [-1, 13],
    ]) {
      const at = (x, y) => [MID + side * x, y + low];
      const paint = (ramp, base) => (_t, u, x, y) =>
        pick(ramp, base + dark(x, y) * 3 - u * side * 0.9 + soft(x, y) * 0.5);
      piece(canvas, (layer) =>
        layer.stroke(
          bezier(at(112, 108), at(140, 190), at(84, 198), at(-26, 156)),
          (t) => 27 - t * 10,
          paint(CLOAK, 1.5),
        ),
      );
      piece(canvas, (layer) => {
        layer.stroke(
          bezier(at(-24, 157), at(-34, 152), at(-44, 147), at(-54, 142)),
          (t) => 14 - t * 2,
          paint(GLOVE, 0.7),
        );
      });
      // Quatro dedos fincados na capa.
      for (let i = 0; i < 4; i++)
        piece(canvas, (layer) =>
          layer.stroke(
            bezier(
              at(-47 - i * 1.5, 133 + i * 7),
              at(-56 - i, 132 + i * 7),
              at(-63, 135 + i * 6.6),
              at(-66, 141 + i * 6),
            ),
            () => 4.4,
            paint(GLOVE, 1),
          ),
        );
      piece(canvas, (layer) =>
        layer.stroke(
          bezier(at(-20, 141), at(-24, 151), at(-22, 163), at(-14, 172)),
          () => 5,
          paint(GLOVE, 1.8),
        ),
      );
    }
  }
  return canvas;
}

export const holdLight = () => chest(false);
export const hugLight = () => chest(true);
