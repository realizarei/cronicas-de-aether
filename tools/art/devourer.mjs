// Desenha o Devorador em public/assets/devourer.png. Uso: node tools/art/devourer.mjs [prévia]
// 20 quadros andando, 4 virando o rosto, 4 entortando a cabeça, 4 respirando,
// 4 fechando as mãos e 4 se inclinando, em linhas de 8.
// É a única coisa preta de verdade do jogo.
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

const COLUMNS = 8;
const WALK = 20;
const mix = (from, to, t) => from + (to - from) * t;
const turn = Math.PI * 2;

/** Onde está um pé no ciclo: metade do tempo preso ao chão, metade no ar, indo para a frente. */
function footAt(cycle) {
  const t = ((cycle % 1) + 1) % 1;
  if (t < 0.5) return { x: mix(-28, 28, t * 2), lift: 0 };
  const swing = (t - 0.5) * 2;
  return { x: mix(28, -28, swing * swing * (3 - 2 * swing)), lift: Math.sin(swing * Math.PI) };
}

/**
 * `cycle` é a passada, `walk` o quanto ele anda, `face` o quanto olha para nós, `tilt` a cabeça
 * torta e `breath` o ar no peito. As luzes não saem do lugar: o jogo acende um brilho sobre elas.
 */
function draw(target, { cycle = 0, walk = 0, face = 0, tilt = 0, breath = 0, grab = 0, bow = 0 }) {
  const layer = shrink(target);
  const lean = -16 * (1 - face);
  const random = createRandom(9);
  const flesh = (_t, u, x, y) =>
    u < -0.72 && fractalNoise(x / 5, y / 9) > 0.42 ? RIM[u < -0.88 ? 3 : 2] : BLACK;
  // Pernas compridas demais, que terminam em raízes.
  for (const [i, dx] of [-12, 12].entries()) {
    const step = footAt(cycle + i / 2);
    const rest = (i ? 1 : -1) * mix(20, 26, face);
    const foot = [85 + mix(rest, step.x, walk), 248 - step.lift * 20 * walk];
    const knee = 85 + dx + (foot[0] - 85 - dx) * 0.4 - (8 + step.lift * 22) * walk;
    layer.stroke(
      bezier([85 + dx, 150], [knee, 176], [knee, 206 - step.lift * 10 * walk], foot),
      (t) => 10 - t * 5,
      flesh,
    );
    for (const toe of [-9, 7])
      layer.stroke(
        bezier(
          foot,
          [foot[0] + toe * 0.5, foot[1] - 3],
          [foot[0] + toe, foot[1] - 1],
          [foot[0] + toe * 1.4, foot[1]],
        ),
        (t) => 3.4 - t * 2.4,
        BLACK,
      );
  }
  // Manto esfarrapado: fica para trás e ondula.
  for (let i = 0; i < 17; i++) {
    const x = 48 + i * 4.6;
    const end = 178 + random() * 44;
    const wave = Math.sin(cycle * turn - i * 0.55) * 5 * walk + Math.sin(breath * turn + i) * 1.6;
    layer.stroke(
      bezier(
        [85 + (x - 85) * 0.5, 92],
        [x, 124],
        [x + lean * 0.2 + wave * 0.4 + 5 * walk, 156],
        [x + (x - 85) * 0.24 + wave + 15 * walk, end],
      ),
      (t) => 7.6 - t * 6,
      flesh,
    );
  }
  const air = Math.sin(breath * turn);
  // Tronco curvado.
  layer.stroke(
    bezier(
      [85 + lean, 66 - air * 1.5 + bow * 44],
      [88 + lean, 92 + bow * 22],
      [86, 124 + bow * 6],
      [85, 160],
    ),
    (t) => 20 + Math.sin(Math.min(1, t * 1.6) * Math.PI) * 6 + air * 1.8 * (1 - t) - t * 3,
    flesh,
  );
  // Braços que quase tocam o chão, com dedos de galho. Balançam ao contrário das pernas.
  for (const [i, side] of [-1, 1].entries()) {
    const swing = Math.sin((cycle + i / 2) * turn) * 20 * walk;
    const late = Math.sin((cycle + i / 2) * turn - 0.9) * 9 * walk;
    // Agarrando, as duas mãos se fecham no chão, no mesmo lugar.
    const hand = [
      mix(85 + side * mix(40, 56, face) + lean + swing, 85 + side * 11, grab),
      mix(206 - Math.abs(swing) * 0.35 + air * 2, 219, Math.max(grab, bow * 0.6)),
    ];
    const drop = bow * 36;
    layer.stroke(
      bezier(
        [85 + side * 20 + lean, 80 - air * 2 + drop],
        [85 + side * (58 + grab * 8) + lean + swing * 0.15, 98 + drop],
        [85 + side * mix(46, 40, grab) + lean + swing * 0.5, 154 + drop * 0.4],
        hand,
      ),
      (t) => 8 - t * 4,
      flesh,
    );
    for (const [j, [dx, dy]] of [
      [-10, 24],
      [-3, 30],
      [5, 29],
      [12, 21],
    ].entries()) {
      const curl = late * 0.7 + Math.sin(breath * turn + j * 1.3) * 2;
      layer.stroke(
        bezier(
          hand,
          [hand[0] + dx * 0.4, hand[1] + 9],
          [hand[0] + dx - curl * 0.4, hand[1] + 12],
          [hand[0] + dx * 1.1 - curl, hand[1] + dy],
        ),
        (t) => 3 - t * 2.2,
        BLACK,
      );
    }
  }
  // Cabeça sem rosto, com galhada torta. Pende a cada passo.
  const nod = Math.sin(cycle * 2 * turn) * walk;
  const [hx, hy] = [
    85 + lean * 1.7 + nod * 2 + tilt * 14,
    mix(46, 40, face) + nod * 2.5 - air + bow * 84,
  ];
  const angle = tilt + nod * 0.05;
  const around = (dx, dy) => [
    hx + dx * Math.cos(angle) - dy * Math.sin(angle),
    hy + dx * Math.sin(angle) + dy * Math.cos(angle),
  ];
  // O pescoço, que só aparece quando ela entorta.
  layer.stroke(
    bezier(
      [85 + lean, 74 + bow * 40],
      [85 + lean, 66 + bow * 52],
      [hx, hy + 18 - bow * 30],
      [hx, hy + 6 - bow * 10],
    ),
    (t) => 8 - t * 2,
    BLACK,
  );
  const antlers = [
    [-26, -26],
    [-38, -10],
    [-14, -36],
    [24, -28],
    [36, -14],
    [13, -38],
  ];
  for (const [dx, dy] of antlers) {
    const side = Math.sign(dx);
    layer.stroke(
      bezier(
        around(side * 8, -8),
        around(side * 14, -16),
        around(dx * 0.9, dy * 0.6),
        around(dx, dy),
      ),
      (t) => 3.6 - t * 2.8,
      flesh,
    );
  }
  layer.ellipse(hx, hy, 17, 21, (_x, _y, u, v) => {
    const rim = Math.hypot(u, v);
    return rim > 0.86 && u < 0 && v < 0.4 ? RIM[rim > 0.94 ? 3 : 2] : BLACK;
  });
  // De frente, só um buraco mais fundo onde devia haver um rosto.
  if (face > 0.4)
    layer.ellipse(hx - (1 - face) * 14, hy + 2, 10 * face, 14, (_x, _y, u, v) =>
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

const poses = [
  ...Array.from({ length: WALK }, (_, i) => ({ cycle: i / WALK, walk: 1 })),
  ...[0.25, 0.5, 0.75, 1].map((face) => ({ walk: 1 - face, face })),
  ...[0.1, 0.24, 0.4, 0.46].map((tilt) => ({ face: 1, tilt })),
  ...[0, 0.25, 0.5, 0.75].map((breath) => ({ face: 1, tilt: 0.46, breath })),
  ...[0.3, 0.65, 0.9, 1].map((grab) => ({ face: 1, grab, bow: grab * 0.3 })),
  ...[0.18, 0.34, 0.48, 0.58].map((bow) => ({ face: 1, bow, tilt: bow * 0.2 })),
];
const canvas = new Canvas(W * COLUMNS, H * Math.ceil(poses.length / COLUMNS));
poses.forEach((pose, i) => {
  const layer = new Layer(W, H);
  draw(layer, pose);
  layer.drawTo(canvas, (i % COLUMNS) * W, Math.floor(i / COLUMNS) * H);
});
canvas.save('public/assets/devourer.png');
if (preview) canvas.scaled(1, '#2c4a5c').save(preview);
