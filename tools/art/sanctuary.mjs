// Desenha o santuário da deusa em public/assets/sanctuary. Uso: node tools/art/sanctuary.mjs [prévia]
import { Layer } from './layer.mjs';
import { createRandom, dither, fractalNoise, rampColor } from './noise.mjs';
import { Canvas } from './png.mjs';

const OUT = 'public/assets/sanctuary';
const TAU = Math.PI * 2;
// Estas medidas têm par em src/game/scenes/sanctuaryLayout.ts.
const WORLD = { width: 640, height: 560 };
const FLOOR = { x: 320, y: 300, rx: 270, ry: 150 };
const DAIS = { x: 320, y: 190, rx: 66, ry: 20, steps: 3, rise: 4 };

const INK = '#0d0a22';
const STONE = ['#8a7fd0', '#6a5fb0', '#544a92', '#453b80', '#3a3270', '#2b2458', '#1d1844'];
const GOLD = { light: '#ffe2a0', mid: '#d99a4c', dark: '#8f5a3c' };
const AETHER = {
  white: '#e6fffb',
  light: '#a6f4ee',
  mid: '#6ef3e0',
  dark: '#38b6cf',
  deep: '#23648c',
};

const mod = (value, size) => ((value % size) + size) % size;
const slabTone = (a, b) => fractalNoise(a * 7.3 + 11, b * 5.9 + 3);

function drawVoid() {
  const canvas = new Canvas(480, 270);
  const ramp = ['#080617', '#0b0820', '#120d30', '#1c1546', '#2c2062', '#43297a', '#5e348a'];
  const random = createRandom(99);
  for (let y = 0; y < 270; y++) {
    for (let x = 0; x < 480; x++) {
      const band = 1 - Math.abs(y - 150 + (x - 240) * 0.32) / 150;
      const cloud = fractalNoise(x / 55 + 9, y / 34 + 2);
      canvas.set(x, y, rampColor(ramp, band * 3 + (cloud - 0.42) * 7, x, y));
      if (cloud > 0.66 && (cloud - 0.66) * 7 > dither(x, y)) canvas.set(x, y, '#2f5f98');
    }
  }
  for (let i = 0; i < 260; i++) {
    const x = Math.floor(random() * 480);
    const y = Math.floor(random() * 270);
    const roll = random();
    canvas.set(x, y, roll > 0.85 ? '#ffffff' : roll > 0.4 ? '#a9a4e6' : '#5f55a8');
    if (roll > 0.96)
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        canvas.set(x + dx, y + dy, '#7f78cc');
  }
  canvas.save(`${OUT}/void.png`);
}

function floorColor(x, y) {
  const nx = (x + 0.5 - FLOOR.x) / FLOOR.rx;
  const ny = (y + 0.5 - FLOOR.y) / FLOOR.ry;
  const r = Math.hypot(nx, ny);
  if (r > 1) return null;
  const angle = mod(Math.atan2(ny, nx), TAU);

  // Emblema da Estrela no centro.
  const star = (count, long, base) => {
    const step = TAU / count;
    const local = Math.abs(mod(angle + step / 2, step) - step / 2);
    return (long * base) / (long * Math.sin(local) + base * Math.cos(local));
  };
  if (r < 0.31) {
    const reach = Math.max(star(4, 0.25, 0.055), star(8, 0.15, 0.07));
    if (Math.abs(r - 0.285) < 0.011) return y < FLOOR.y ? GOLD.mid : GOLD.light;
    if (r < reach) {
      const facet = Math.floor(angle / (TAU / 8)) % 2 === 0;
      if (r > reach - 0.022) return AETHER.mid;
      return facet ? '#2f6f9c' : AETHER.deep;
    }
    return fractalNoise(x / 6, y / 4) > 0.6 ? STONE[5] : '#241d50';
  }
  if (r > 0.9 && r < 0.915) return y < FLOOR.y ? GOLD.dark : GOLD.mid;

  const width = (r - 0.31) / 0.69;
  const rings = 6;
  const ring = Math.floor(width * rings);
  const inRing =
    (width * rings - ring) * ((FLOOR.ry * 0.69) / rings) * (0.75 + 0.8 * Math.abs(nx / r));
  const ringSize = ((FLOOR.ry * 0.69) / rings) * (0.75 + 0.8 * Math.abs(nx / r));
  const sectors = 18 + ring * 5;
  const position = (angle / TAU) * sectors + ring * 0.37;
  const sector = Math.floor(position);
  const slabPixels =
    (TAU / sectors) * r * (FLOOR.rx * Math.abs(ny / r) + FLOOR.ry * Math.abs(nx / r));
  const along = (position - sector) * slabPixels;
  if (inRing < 1.1 || along < 1.1) return STONE[6];
  const tone = slabTone(sector, ring);
  const worn = fractalNoise(x / 13, y / 8);
  let shade = 3 + Math.floor(tone * 2.4) + (worn > 0.64 ? 1 : 0);
  if (inRing < 2.2 || along < 2.2) shade -= 1;
  if (inRing > ringSize - 1.2 || along > slabPixels - 1.2) shade += 1;
  if (worn < 0.27 && fractalNoise(x / 2, y / 2) > 0.5) return '#2d5a72';
  return STONE[Math.max(1, Math.min(5, shade))];
}

function drawIsland() {
  const canvas = new Canvas(WORLD.width, WORLD.height);
  const random = createRandom(5);
  for (let x = FLOOR.x - FLOOR.rx; x < FLOOR.x + FLOOR.rx; x++) {
    const nx = (x + 0.5 - FLOOR.x) / FLOOR.rx;
    const edge = Math.floor(FLOOR.y + FLOOR.ry * Math.sqrt(Math.max(0, 1 - nx * nx)));
    const hang = (1 - nx * nx) * 78 + (fractalNoise(x / 17, 4) - 0.4) * 58 * (1 - nx * nx) + 12;
    for (let y = edge - 2; y < Math.min(WORLD.height, edge + 12 + hang); y++) {
      const depth = y - edge;
      let color;
      if (depth < 12) {
        const joint = mod(Math.round(Math.asin(Math.max(-1, Math.min(1, nx))) * 150), 16) === 0;
        color =
          depth < 1
            ? STONE[0]
            : depth < 3
              ? STONE[2]
              : depth === 7
                ? GOLD.dark
                : joint
                  ? STONE[6]
                  : depth > 10
                    ? STONE[6]
                    : STONE[4];
      } else {
        const rock = fractalNoise(x / 10 + 30, y / 6) * 4 + (depth / (hang + 12)) * 3;
        color = rampColor(
          ['#4a3f86', '#3a3270', '#2b2458', '#1f1948', '#161136', '#100c2a'],
          rock - 0.6,
          x,
          y,
        );
        if (depth > hang + 10) color = INK;
      }
      canvas.set(x, y, color);
    }
    if (random() > 0.95 && Math.abs(nx) < 0.85) {
      const start = Math.floor(edge + 16 + random() * hang * 0.6);
      const length = 6 + Math.floor(random() * 9);
      for (let i = 0; i < length; i++) {
        const half = Math.floor((1 - i / length) * 2.6);
        for (let dx = -half; dx <= half; dx++)
          canvas.set(x + dx, start + i, dx < 0 ? AETHER.light : dx > 0 ? AETHER.dark : AETHER.mid);
      }
    }
  }
  for (let y = FLOOR.y - FLOOR.ry; y < FLOOR.y + FLOOR.ry; y++) {
    for (let x = FLOOR.x - FLOOR.rx; x < FLOOR.x + FLOOR.rx; x++) {
      const color = floorColor(x, y);
      if (color) canvas.set(x, y, color);
    }
  }

  // Degraus do altar da deusa, do maior para o menor.
  for (let step = 0; step < DAIS.steps; step++) {
    const rx = DAIS.rx - step * 10;
    const ry = DAIS.ry - step * 3.4;
    const top = DAIS.y - step * DAIS.rise;
    const layer = new Layer(WORLD.width, WORLD.height);
    layer.ellipse(DAIS.x, top + DAIS.rise, rx, ry, (x) =>
      mod(x - DAIS.x, 13) === 0 ? STONE[6] : STONE[4],
    );
    layer.ellipse(DAIS.x, top, rx, ry, (x, y, u, v) => {
      const r = Math.hypot(u, v);
      if (r > 0.95) return v > 0 ? GOLD.light : GOLD.mid;
      return rampColor(
        ['#a89ee6', '#8a7fd0', '#6a5fb0', '#544a92'],
        r * 2.6 + (fractalNoise(x / 7, y / 4) - 0.5) * 1.5,
        x,
        y,
      );
    });
    layer.outline((_x, y) => (y > top ? STONE[6] : null));
    layer.drawTo(canvas);
  }
  canvas.save(`${OUT}/island.png`);
  return canvas;
}

function column(broken) {
  const width = 26;
  const height = 84;
  const layer = new Layer(width, height);
  const block = (x0, x1, y0, y1, gold) => {
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const u = (x - x0) / (x1 - x0 - 1);
        if (gold) layer.set(x, y, u < 0.35 ? GOLD.light : u < 0.75 ? GOLD.mid : GOLD.dark);
        else layer.set(x, y, STONE[y === y0 ? 0 : Math.min(5, 1 + Math.floor(u * 4))]);
      }
    }
  };
  for (let y = 10; y < 74; y++) {
    if (broken && y < 40 + Math.floor(fractalNoise(y, 3) * 2)) continue;
    for (let x = 6; x < 20; x++) {
      if (broken && y < 40 + fractalNoise(x / 2.5, 8) * 15) continue;
      const u = (x - 6) / 13;
      const flute = x % 3 === 0 ? 1 : 0;
      const crack = Math.abs(x - 12 - Math.sin(y / 5) * 3) < 0.8 && y > 48 && y < 63 ? 2 : 0;
      layer.set(x, y, STONE[Math.min(6, Math.floor(u * 4.4) + flute + crack)]);
    }
  }
  if (!broken) {
    block(3, 23, 1, 5);
    block(4, 22, 5, 7, true);
    block(5, 21, 7, 11);
  }
  block(5, 21, 71, 74, true);
  block(4, 22, 74, 78);
  block(2, 24, 78, 83);
  const canvas = new Canvas(width, height);
  layer.outline(INK).drawTo(canvas);
  canvas.save(`${OUT}/${broken ? 'column-broken' : 'column'}.png`);
  return canvas;
}

function brazier() {
  const canvas = new Canvas(24, 34);
  const layer = new Layer(24, 34);
  layer.polygon(
    [
      [9, 14],
      [15, 14],
      [14, 27],
      [10, 27],
    ],
    (x) => STONE[Math.min(5, 1 + (x - 9))],
  );
  layer.ellipse(12, 29, 8, 3.4, (_x, _y, u, v) => STONE[v < -0.3 ? 1 : u > 0.3 ? 5 : 3]);
  layer.polygon(
    [
      [2, 7],
      [22, 7],
      [18, 14],
      [15, 16],
      [9, 16],
      [6, 14],
    ],
    (x, y) => (y < 9 ? GOLD.light : x < 9 ? GOLD.mid : x < 16 ? '#b9783f' : GOLD.dark),
  );
  layer.ellipse(12, 7, 9.6, 2.6, (_x, _y, _u, v) => (v < 0 ? AETHER.deep : AETHER.mid));
  layer.outline(INK).drawTo(canvas);
  canvas.save(`${OUT}/brazier.png`);
  return canvas;
}

function flame() {
  const size = { width: 20, height: 26, frames: 8 };
  const canvas = new Canvas(size.width * size.frames, size.height);
  for (let frame = 0; frame < size.frames; frame++) {
    const t = (frame / size.frames) * TAU;
    for (let y = 0; y < size.height; y++) {
      const k = 1 - y / (size.height - 1);
      const lean = Math.sin(t - k * 4.2) * 3.2 * k;
      const height = 0.86 + Math.sin(t * 2) * 0.08;
      if (k > height) continue;
      const half = 7.2 * Math.sin(Math.min(1, (1 - k / height) * 1.25 + 0.02) * 1.9) ** 0.9;
      for (let x = 0; x < size.width; x++) {
        const u = Math.abs(x + 0.5 - size.width / 2 - lean) / Math.max(0.6, half);
        if (u > 1) continue;
        const heat = u * 1.1 + k * 0.9;
        canvas.set(
          frame * size.width + x,
          y,
          heat < 0.5
            ? '#ffffff'
            : heat < 0.85
              ? AETHER.light
              : heat < 1.2
                ? AETHER.mid
                : AETHER.dark,
        );
      }
    }
  }
  canvas.save(`${OUT}/flame.png`);
  return canvas;
}

function altar() {
  const canvas = new Canvas(44, 36);
  const layer = new Layer(44, 36);
  layer.ellipse(22, 27, 20, 7.6, (_x, _y, u) => STONE[u < -0.4 ? 3 : u > 0.4 ? 6 : 4]);
  layer.ellipse(22, 24, 20, 7.6, (_x, _y, u, v) =>
    Math.hypot(u, v) > 0.88 ? (v > 0 ? GOLD.light : GOLD.mid) : STONE[2],
  );
  layer.ellipse(22, 20, 12, 5, (_x, _y, u) => STONE[u < -0.4 ? 2 : u > 0.4 ? 5 : 3]);
  layer.ellipse(22, 14, 12, 5, (_x, _y, u, v) => (Math.hypot(u, v) > 0.8 ? STONE[0] : STONE[5]));
  for (let y = 14; y < 20; y++)
    for (let x = 10; x < 34; x++)
      if (!layer.has(x, y)) layer.set(x, y, STONE[x < 15 ? 2 : x > 28 ? 5 : 3]);
  layer.outline(INK).drawTo(canvas);
  canvas.save(`${OUT}/altar.png`);
  return canvas;
}

/** Quadro 0: cristal adormecido. Quadro 1: desperto. */
function crystal() {
  const canvas = new Canvas(32, 24);
  const tones = [
    ['#8a86b8', '#6a6598', '#544f80', '#403a68'],
    [AETHER.white, AETHER.light, AETHER.mid, AETHER.dark],
  ];
  tones.forEach((tone, frame) => {
    const layer = new Layer(16, 24);
    layer.polygon(
      [
        [8, 1],
        [13.5, 8],
        [13.5, 15],
        [8, 23],
        [2.5, 15],
        [2.5, 8],
      ],
      (x, y) => {
        if (y < 8 + Math.abs(x - 8) * 0.2) return x < 8 ? tone[0] : tone[1];
        return x < 5 ? tone[1] : x < 9 ? tone[frame ? 0 : 1] : x < 11 ? tone[2] : tone[3];
      },
    );
    layer.outline(INK).drawTo(canvas, frame * 16);
  });
  canvas.save(`${OUT}/crystal.png`);
  return canvas;
}

drawVoid();
const island = drawIsland();
const props = [column(false), column(true), brazier(), flame(), altar(), crystal()];

if (process.argv[2]) {
  const preview = new Canvas(WORLD.width * 2, WORLD.height);
  const paste = (source, left, top, scale) => {
    const big = scale === 1 ? source : source.scaled(scale);
    for (let y = 0; y < big.height; y++) {
      for (let x = 0; x < big.width; x++) {
        const from = (y * big.width + x) * 4;
        const at = ((top + y) * preview.width + left + x) * 4;
        if (big.data[from + 3] && left + x < preview.width && top + y < preview.height)
          big.data.copy(preview.data, at, from, from + 4);
      }
    }
  };
  for (let y = 0; y < preview.height; y++)
    for (let x = 0; x < preview.width; x++) preview.set(x, y, '#120d30');
  paste(island, 0, 0, 1);
  paste(props[0], 660, 10, 3);
  paste(props[1], 750, 10, 3);
  paste(props[2], 840, 10, 4);
  paste(props[4], 950, 10, 4);
  paste(props[5], 1130, 10, 4);
  paste(props[3], 660, 290, 3);
  preview.save(process.argv[2]);
}
