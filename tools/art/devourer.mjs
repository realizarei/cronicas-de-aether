// Desenha o Devorador em public/assets/devourer.png. Uso: node tools/art/devourer.mjs [prévia]
// Quadro 0 de perfil, andando; quadro 1 de frente, olhando. É a única coisa preta de verdade do jogo.
import { bezier, Layer } from './layer.mjs';
import { createRandom, fractalNoise } from './noise.mjs';
import { Canvas } from './png.mjs';

/** O desenho é pensado em 170 x 250 e sai menor, para caber inteiro na tela. */
const [WIDE, TALL, SIZE] = [170, 250, 0.78];
const [W, H] = [Math.ceil(WIDE * SIZE), Math.ceil(TALL * SIZE)];
const BLACK = '#08060d';
const RIM = ['#08060d', '#110e1c', '#1f1a30', '#35304c'];
const LIGHT = ['#ffffff', '#fff3b0', '#ffd166'];
const [preview] = process.argv.slice(2);

/** Encolhe as medidas de cada traço, e não os pixels. */
const shrink = (layer) => ({
  stroke: (curve, width, color) =>
    layer.stroke(
      (t) => curve(t).map((value) => value * SIZE),
      (t) => width(t) * SIZE,
      color,
    ),
  ellipse: (x, y, rx, ry, color) =>
    layer.ellipse(x * SIZE, y * SIZE, Math.max(1.6, rx * SIZE), Math.max(1.6, ry * SIZE), color),
});

function draw(target, isFacing) {
  const layer = shrink(target);
  const lean = isFacing ? 0 : -16;
  const random = createRandom(isFacing ? 5 : 9);
  const flesh = (_t, u, x, y) =>
    u < -0.72 && fractalNoise(x / 5, y / 9) > 0.42 ? RIM[u < -0.88 ? 3 : 2] : BLACK;
  // Pernas compridas demais, que terminam em raízes.
  for (const [dx, knee, foot] of [
    [-12, -20, isFacing ? -26 : -46],
    [12, 24, isFacing ? 26 : 38],
  ])
    layer.stroke(
      bezier([85 + dx, 150], [85 + knee, 178], [85 + knee * 1.1, 208], [85 + foot, 248]),
      (t) => 13 - t * 7,
      flesh,
    );
  // Manto esfarrapado.
  for (let i = 0; i < 17; i++) {
    const x = 48 + i * 4.6;
    const end = 178 + random() * 44;
    layer.stroke(
      bezier(
        [85 + (x - 85) * 0.5, 92],
        [x, 124],
        [x + lean * 0.2, 156],
        [x + (x - 85) * 0.24, end],
      ),
      (t) => 7.6 - t * 6,
      flesh,
    );
  }
  // Tronco curvado.
  layer.stroke(
    bezier([85 + lean, 66], [88 + lean, 92], [86, 124], [85, 160]),
    (t) => 31 - t * 7,
    flesh,
  );
  // Braços que quase tocam o chão, com dedos de galho.
  for (const side of [-1, 1]) {
    const hand = [85 + side * (isFacing ? 58 : 40) + lean, 206];
    layer.stroke(
      bezier(
        [85 + side * 26 + lean, 82],
        [85 + side * 62 + lean, 104],
        [85 + side * 46 + lean, 154],
        hand,
      ),
      (t) => 11 - t * 6,
      flesh,
    );
    for (const [dx, dy] of [
      [-10, 24],
      [-3, 30],
      [5, 29],
      [12, 21],
    ])
      layer.stroke(
        bezier(
          hand,
          [hand[0] + dx * 0.4, hand[1] + 9],
          [hand[0] + dx, hand[1] + 12],
          [hand[0] + dx * 1.1, hand[1] + dy],
        ),
        (t) => 3 - t * 2.2,
        BLACK,
      );
  }
  // Cabeça sem rosto, com galhada torta.
  const [hx, hy] = [85 + lean * 1.7, isFacing ? 40 : 46];
  for (const [side, tips] of [
    [
      -1,
      [
        [-26, -26],
        [-38, -10],
        [-14, -36],
      ],
    ],
    [
      1,
      [
        [24, -28],
        [36, -14],
        [13, -38],
      ],
    ],
  ])
    for (const [dx, dy] of tips)
      layer.stroke(
        bezier(
          [hx + side * 8, hy - 8],
          [hx + side * 14, hy - 16],
          [hx + dx * 0.9, hy + dy * 0.6],
          [hx + dx, hy + dy],
        ),
        (t) => 3.6 - t * 2.8,
        flesh,
      );
  layer.ellipse(hx, hy, 17, 21, (x, y, u, v) => {
    const rim = Math.hypot(u, v);
    return rim > 0.86 && u < 0 && v < 0.4 ? RIM[rim > 0.94 ? 3 : 2] : BLACK;
  });
  // De frente, só um buraco mais fundo onde devia haver um rosto.
  if (isFacing)
    layer.ellipse(hx, hy + 2, 10, 14, (_x, _y, u, v) =>
      Math.hypot(u, v) > 0.8 ? RIM[1] : '#000000',
    );
  // Quem ele comeu, preso no peito.
  for (const [dx, dy, r] of [
    [-8, -152, 3.4],
    [9, -144, 4],
    [-3, -132, 2.8],
    [14, -160, 2.6],
    [-14, -138, 2.4],
  ])
    layer.ellipse(
      85 + dx,
      TALL + dy,
      r,
      r,
      (_x, _y, u, v) => LIGHT[Math.min(2, Math.floor(Math.hypot(u, v) * 3))],
    );
}

const canvas = new Canvas(W * 2, H);
[false, true].forEach((isFacing, frame) => {
  const layer = new Layer(W, H);
  draw(layer, isFacing);
  layer.drawTo(canvas, frame * W);
});
canvas.save('public/assets/devourer.png');
if (preview) canvas.scaled(2, '#2c4a5c').save(preview);
