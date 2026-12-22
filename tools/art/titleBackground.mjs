// Desenha as camadas do fundo da tela inicial em public/assets/title.
import { createRandom, dither, fractalNoise, rampColor } from './noise.mjs';
import { Canvas } from './png.mjs';

const WIDTH = 480;
const HEIGHT = 270;
const STAR = { x: 344, y: 84 };
const OUT = 'public/assets/title';

const SKY = [
  '#0b0820',
  '#120d30',
  '#1a1440',
  '#251b56',
  '#35246c',
  '#4d2f80',
  '#6e3c8e',
  '#96508f',
  '#c06c88',
  '#e39480',
];
const HALO = ['#28408a', '#3570a8', '#4fb0c6', '#8be8e4'];

function drawSky() {
  const canvas = new Canvas(WIDTH, HEIGHT);
  const random = createRandom(7);
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const cloud = fractalNoise(x / 70 + 3, y / 26 + x / 160);
      const height = (y / 205) ** 1.7 * 9;
      canvas.set(x, y, rampColor(SKY, height + (cloud - 0.5) * 2.4, x, y));
      const distance = Math.hypot(x - STAR.x, (y - STAR.y) * 1.05);
      const halo = 3.6 - distance / 21 + (cloud - 0.5) * 1.1;
      if (halo + dither(x, y) > 1)
        canvas.set(x, y, HALO[Math.min(3, Math.floor(halo + dither(x, y) - 1))]);
    }
  }
  for (let i = 0; i < 230; i++) {
    const x = Math.floor(random() * WIDTH);
    const y = Math.floor(random() ** 1.5 * 170);
    if (Math.hypot(x - STAR.x, y - STAR.y) < 60) continue;
    const roll = random();
    canvas.set(x, y, roll > 0.85 ? '#ffffff' : roll > 0.45 ? '#a9a4e6' : '#5f55a8');
    if (roll > 0.965) {
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        canvas.set(x + dx, y + dy, '#7f78cc');
    }
  }
  canvas.save(`${OUT}/sky.png`);
}

/** Estrela de oito pontas partida em cacos. Cada quadro é um caco, para flutuarem separados. */
function drawStarShards() {
  const size = 112;
  const center = size / 2;
  const seeds = [
    [-3, -20],
    [10, -8],
    [-14, -4],
    [2, 6],
    [20, 4],
    [-24, 8],
    [-6, 20],
    [12, 22],
    [1, -40],
    [36, -2],
  ];
  const canvas = new Canvas(size * seeds.length, size);
  const radiusAt = (angle) => {
    const spike = (count, length, base) => {
      const step = (Math.PI * 2) / count;
      const local = Math.abs(((((angle + step / 2) % step) + step) % step) - step / 2);
      return (length * base) / (length * Math.sin(local) + base * Math.cos(local));
    };
    return Math.max(spike(4, 50, 10), spike(8, 27, 13));
  };
  seeds.forEach(([seedX, seedY], shard) => {
    const length = Math.hypot(seedX, seedY) || 1;
    const push = 2 + length * 0.1;
    const offsetX = Math.round((seedX / length) * push);
    const offsetY = Math.round((seedY / length) * push);
    const cells = new Set();
    const belongs = (x, y) => {
      const angle = Math.atan2(y, x);
      if (Math.hypot(x, y) > radiusAt(angle)) return false;
      const jag = (fractalNoise(x / 5 + 40, y / 5 + 40) - 0.5) * 7;
      let best = 0;
      let bestDistance = Number.POSITIVE_INFINITY;
      seeds.forEach(([sx, sy], index) => {
        const distance = Math.hypot(x - sx, y - sy) + (index % 2 ? jag : -jag);
        if (distance < bestDistance) [best, bestDistance] = [index, distance];
      });
      return best === shard;
    };
    for (let y = -center; y < center; y++) {
      for (let x = -center; x < center; x++) if (belongs(x + 0.5, y + 0.5)) cells.add(`${x},${y}`);
    }
    for (const key of cells) {
      const [x, y] = key.split(',').map(Number);
      const octant = Math.floor(((Math.atan2(y + 0.5, x + 0.5) + Math.PI * 2) / (Math.PI / 4)) % 8);
      const radius = Math.hypot(x, y);
      let color = octant % 2 ? '#f4ffff' : '#a6f4ee';
      if (radius > 21 && octant % 2 === 0) color = '#6ef3e0';
      if (radius < 9) color = '#ffffff';
      const brokenLow = !cells.has(`${x},${y + 1}`) || !cells.has(`${x + 1},${y}`);
      const brokenHigh = !cells.has(`${x},${y - 1}`) || !cells.has(`${x - 1},${y}`);
      if (brokenLow) color = '#2f8fb0';
      else if (brokenHigh) color = '#ffffff';
      canvas.set(shard * size + center + x + offsetX, center + y + offsetY, color);
    }
  });
  canvas.save(`${OUT}/star-shards.png`);
}

function drawMountains() {
  const canvas = new Canvas(WIDTH, HEIGHT);
  const ranges = [
    {
      base: 214,
      lit: '#6d55a6',
      dark: '#4a3a86',
      snow: '#c9b4e6',
      snowDark: '#8a78c4',
      mist: '#8a5596',
      peaks: [
        [30, 150, 70],
        [92, 164, 60],
        [160, 146, 80],
        [232, 162, 62],
        [292, 152, 70],
        [352, 166, 56],
        [420, 144, 84],
        [474, 160, 60],
      ],
    },
    {
      base: 236,
      lit: '#43357f',
      dark: '#2c2260',
      snow: '#8f7fd0',
      snowDark: '#5b4c9e',
      mist: '#4d3a86',
      peaks: [
        [-4, 176, 74],
        [62, 190, 60],
        [126, 182, 72],
        [204, 194, 66],
        [262, 184, 70],
        [330, 196, 60],
        [392, 186, 74],
        [462, 180, 70],
      ],
    },
  ];
  for (const range of ranges) {
    for (let x = 0; x < WIDTH; x++) {
      for (let y = 130; y < HEIGHT; y++) {
        let front = null;
        for (const [px, py, half] of range.peaks) {
          const rough = (fractalNoise(x / 6 + px, py) - 0.5) * 9;
          const depth =
            y -
            (py +
              (Math.abs(x - px) / half) * (range.base - py) +
              rough * Math.min(1, Math.abs(x - px) / 8));
          if (depth >= 0 && (!front || depth < front.depth)) front = { px, py, depth };
        }
        if (!front) continue;
        const ridge = front.px + (fractalNoise(y / 7 + front.px, 9) - 0.5) * 16;
        const lit = front.px < STAR.x ? x > ridge : x < ridge;
        const snowLine = front.py + 9 + (fractalNoise(x / 3.5, front.px) - 0.5) * 15;
        let color = lit ? range.lit : range.dark;
        if (y < snowLine) color = lit ? range.snow : range.snowDark;
        else if ((y - (range.base - 26)) / 34 > dither(x, y)) color = range.mist;
        canvas.set(x, y, color);
      }
    }
  }
  canvas.save(`${OUT}/mountains.png`);
}

function drawPine(canvas, x, base, height, colors, random) {
  const trunk = Math.max(2, Math.round(height * 0.08));
  for (let y = 0; y < height - trunk; y++) {
    const tier = Math.max(5, Math.round(height / 6));
    const progress = y / (height - trunk);
    const half =
      0.6 +
      height * 0.25 * (progress * 0.72 + ((y % tier) / tier) * 0.28 * Math.min(1, progress * 3));
    const left = Math.round(x - half - random() * 0.9);
    const right = Math.round(x + half + random() * 0.9);
    for (let px = left; px <= right; px++) {
      const edge = px >= right - Math.max(0, Math.round(half * 0.22)) && y % tier > tier * 0.35;
      canvas.set(px, base - height + y, edge ? colors.lit : colors.dark);
    }
  }
  for (let y = height - trunk; y < height; y++) canvas.set(x, base - height + y, colors.dark);
}

function drawForeground() {
  const canvas = new Canvas(WIDTH, HEIGHT);
  const random = createRandom(21);
  const rows = [
    { base: 238, step: 7, min: 16, max: 30, colors: { dark: '#231b52', lit: '#332870' } },
    { base: 256, step: 9, min: 24, max: 42, colors: { dark: '#18123c', lit: '#271e58' } },
    { base: 278, step: 11, min: 30, max: 52, colors: { dark: '#0f0b28', lit: '#1a1440' } },
  ];
  for (const row of rows) {
    for (let y = row.base - 8; y < HEIGHT; y++)
      for (let x = 0; x < WIDTH; x++) canvas.set(x, y, row.colors.dark);
    for (let x = -4; x < WIDTH + 8; x += row.step * (0.6 + random() * 0.8)) {
      drawPine(
        canvas,
        Math.round(x),
        row.base,
        Math.round(row.min + random() * (row.max - row.min)),
        row.colors,
        random,
      );
    }
  }

  // Penhasco: chão quase plano e a parte de baixo quebrada em degraus de rocha.
  const tip = 306;
  for (let x = tip; x < WIDTH; x++) {
    const top = Math.round(213 - Math.max(0, x - 400) * 0.09 + (fractalNoise(x / 14, 5) - 0.5) * 5);
    const steps = Math.floor((x - tip + fractalNoise(x / 9, 1) * 14) / 9);
    const bottom = Math.min(HEIGHT, top + 7 + steps * 7 + Math.round(fractalNoise(x / 3, 2) * 7));
    for (let y = top; y < bottom; y++) {
      const depth = y - top;
      const rock = fractalNoise(x / 9 + 60, y / 5);
      let color = rock > 0.62 ? '#2a2156' : rock > 0.42 ? '#1d1644' : '#140f34';
      if (y >= bottom - 2) color = '#0d0a22';
      if (depth < 4 + fractalNoise(x / 2, 8) * 4) color = '#1f4a66';
      if (depth < 2) color = '#3b8a94';
      if (depth === 0) color = '#7fe0d2';
      canvas.set(x, y, color);
    }
    if (random() > 0.45) {
      const blade = 1 + Math.floor(random() * 3);
      for (let i = 1; i <= blade; i++)
        canvas.set(x + (i > 2 ? 1 : 0), top - i, i === blade ? '#7fe0d2' : '#3b8a94');
    }
  }
  drawPine(canvas, 452, 214, 122, { dark: '#0f0b28', lit: '#2b4f78' }, random);
  drawPine(canvas, 478, 218, 92, { dark: '#0b0820', lit: '#1f3a60' }, random);
  drawPine(canvas, 424, 214, 58, { dark: '#130e32', lit: '#2f5f86' }, random);
  canvas.save(`${OUT}/foreground.png`);
}

/** Faixa de névoa que se repete na horizontal. */
function drawMist() {
  const height = 46;
  const canvas = new Canvas(WIDTH, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const blend = x / WIDTH;
      const sample = (offset) => fractalNoise((x + offset) / 46, y / 9);
      const density = sample(0) * (1 - blend) + sample(-WIDTH) * blend;
      const fade = 1 - Math.abs(y / height - 0.5) * 2;
      if (density * fade > 0.34 + dither(x, y) * 0.2) canvas.set(x, y, '#a779c4');
    }
  }
  canvas.save(`${OUT}/mist.png`);
}

drawSky();
drawStarShards();
drawMountains();
drawForeground();
drawMist();
