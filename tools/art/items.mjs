// Desenha as coisas da mochila em public/assets/ui. Uso: node tools/art/items.mjs
import { Layer } from './layer.mjs';
import { fractalNoise } from './noise.mjs';
import { Canvas } from './png.mjs';

const INK = '#100c20';
const save = (layer, name) => {
  const canvas = new Canvas(layer.width, layer.height);
  layer.outline(INK).drawTo(canvas);
  canvas.save(`public/assets/ui/item-${name}.png`);
};

/** A fatia de bolo da Maelis, queimada embaixo. */
const cake = new Layer(32, 28);
cake.polygon(
  [
    [3, 11],
    [28, 7],
    [28, 21],
    [3, 25],
  ],
  (x, y) => {
    const layer = y - (11 - (x - 3) * 0.16);
    if (layer < 3.4) return x % 7 < 2 ? '#fff6e2' : '#ffd9e4';
    if (layer > 11.4) return '#4c2f2c';
    if (layer > 6.4 && layer < 8.2) return '#ffd9e4';
    return fractalNoise(x / 2, y / 2) > 0.55 ? '#e8b878' : '#cf955c';
  },
);
cake.polygon(
  [
    [3, 11],
    [17, 3],
    [28, 7],
  ],
  (x, y) => ((x + y) % 5 === 0 ? '#ffffff' : '#ffe9ee'),
);
cake.ellipse(18, 5, 3, 2.8, (_x, _y, u, v) => (u + v < -0.2 ? '#ff8a8a' : '#c2333a'));
save(cake, 'bolo');

/** O Cláudio. Uma pedra, com um risco que parece um sorriso para quem quer ver. */
const stone = new Layer(32, 28);
stone.ellipse(16, 16, 12, 9, (x, y, u, v) => {
  const tone = 1.4 + u * 0.9 + v * 1.4 + (fractalNoise(x / 3, y / 3) - 0.5) * 1.6;
  return ['#d5d6e4', '#aeb0c6', '#8488a4', '#5e617e', '#43455f'][
    Math.max(0, Math.min(4, Math.round(tone)))
  ];
});
for (const [x, y] of [
  [12, 17],
  [13, 18],
  [14, 19],
  [15, 19],
  [16, 19],
  [17, 18],
])
  stone.set(x, y, '#43455f');
save(stone, 'claudio');

/** O guardanapo da Naya: um desenho torto, com um peixinho no canto. */
const napkin = new Layer(32, 28);
napkin.polygon(
  [
    [3, 5],
    [28, 3],
    [29, 24],
    [4, 26],
  ],
  (x, y) => (x + y > 48 ? '#e5d8c4' : '#fbf3e4'),
);
for (const [cx, cy] of [
  [10, 11],
  [16, 9],
  [21, 12],
])
  napkin.ellipse(cx, cy, 2.4, 2, (_x, _y, u, v) => (Math.hypot(u, v) > 0.5 ? '#5a64a8' : null));
for (let x = 7; x < 25; x++) napkin.set(x, 16 + (x % 5 === 0 ? 1 : 0), '#5a64a8');
napkin.ellipse(22, 21, 3, 1.8, '#e2557c');
napkin.set(18, 20, '#e2557c').set(18, 22, '#e2557c').set(23, 20, '#ffffff');
save(napkin, 'guardanapo');

/** O mapa novo da Naya: reto, limpo, sem um rabisco. */
const chart = new Layer(32, 28);
chart.polygon(
  [
    [3, 4],
    [29, 4],
    [29, 25],
    [3, 25],
  ],
  (x, y) => (x === 3 || x === 28 || y === 4 || y === 24 ? '#c48f66' : '#fdf6e6'),
);
for (let x = 7; x < 26; x += 6) for (let y = 7; y < 23; y++) chart.set(x, y, '#dcd2c0');
for (let y = 9; y < 23; y += 5) for (let x = 5; x < 27; x++) chart.set(x, y, '#dcd2c0');
chart
  .ellipse(10, 11, 3, 2, '#5a64a8')
  .ellipse(21, 12, 2, 3, '#5a64a8')
  .ellipse(15, 19, 4, 2, '#5a64a8');
save(chart, 'mapa');

/** A brasa da forja velha, que nunca apaga. */
const ember = new Layer(32, 28);
ember.ellipse(16, 17, 11, 9, (x, y, u, v) =>
  Math.hypot(u, v) < 0.42
    ? '#fff0a8'
    : Math.hypot(u, v) < 0.7
      ? '#ffb040'
      : (x + y) % 3
        ? '#e2552c'
        : '#8a2c34',
);
for (const [dx, tall, color] of [
  [-4, 12, '#ffb040'],
  [4, 14, '#f0663a'],
  [0, 16, '#fff0a8'],
])
  ember.stroke(
    (t) => [16 + dx + Math.sin(t * 5) * 2, 14 - t * tall],
    (t) => 3.4 * (1 - t),
    color,
  );
save(ember, 'brasa');

/** As cartas da Maelis, amarradas com barbante. */
const letters = new Layer(32, 28);
for (const [dx, dy, tone] of [
  [3, -3, '#cbb890'],
  [1, 0, '#dccba6'],
  [-1, 3, '#efe3cb'],
])
  letters.polygon(
    [
      [5 + dx, 9 + dy],
      [26 + dx, 7 + dy],
      [27 + dx, 20 + dy],
      [6 + dx, 22 + dy],
    ],
    tone,
  );
for (let x = 4; x < 27; x++) letters.set(x, Math.round(18.5 - (x - 4) * 0.09), '#a33a3a');
for (let y = 11; y < 25; y++) letters.set(15, y, '#a33a3a');
letters.ellipse(15, 17, 2.4, 2, '#c2505a');
save(letters, 'cartas');
