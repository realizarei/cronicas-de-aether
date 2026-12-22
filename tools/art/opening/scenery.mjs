import { bezier, Layer } from '../layer.mjs';
import { dither, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { INK } from './figures.mjs';

export const VIEW = { width: 480, height: 270 };
const NIGHT = ['#8a6fc0', '#6a4fa6', '#4a3a8c', '#322a70', '#211d56', '#15133e', '#0c0a2a'];
const GLOW = ['#ffffff', '#d2fffa', '#8ff0e6', '#4cc4d2', '#2f86ac', '#2a5590', '#273a74'];
const LAND = ['#5a5aa8', '#41408a', '#2e2d6a', '#201f4f', '#161438', '#0e0c28'];
const CLOUD = ['#fff6ff', '#e6d6ff', '#b9a4ec', '#8571c8', '#5a4aa0', '#3a3178', '#241f56'];
const GATE = ['#fff6cf', '#f2cf86', '#c18f5c', '#8a5e58', '#57405c', '#352a50', '#211b40'];

const pick = (ramp, light) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];
const stars = (canvas, count, below) => {
  for (let i = 0; i < count; i++) {
    const x = (i * 7919 + 13) % canvas.width;
    const y = (i * 104729 + 7) % below;
    canvas.set(x, y, i % 5 ? '#b9b4ee' : '#ffffff');
    if (i % 17 === 0)
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        canvas.set(x + dx, y + dy, '#8f8ad0');
  }
};

/** Céu de uma noite sem Estrela: o lugar dela ainda brilha, rachado. */
export function sky() {
  const { width, height } = VIEW;
  const canvas = new Canvas(width, height);
  const [cx, cy] = [312, 92];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const drift = (fractalNoise(x / 90, y / 26) - 0.5) * 2.4;
      const far = Math.hypot((x - cx) * 0.8, y - cy);
      const base = 5.8 - (y / height) * 4 + drift;
      const halo = far / 25 + drift * 0.4;
      canvas.set(
        x,
        y,
        halo + dither(x, y) * 2.2 < 6.4
          ? rampColor(GLOW, Math.max(1.2, halo + 1), x, y)
          : rampColor(NIGHT, base, x, y),
      );
    }
  stars(canvas, 260, 190);
  // Rachaduras de luz a partir de onde a Estrela estava.
  const layer = new Layer(width, height);
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2 + 0.3;
    const long = 46 + ((i * 37) % 60);
    let [x, y] = [cx, cy];
    for (let k = 0; k < 6; k++) {
      const turn = angle + (fractalNoise(i * 7 + k, 3) - 0.5) * 1.7;
      const [nx, ny] = [x + (Math.cos(turn) * long) / 6, y + (Math.sin(turn) * long * 0.8) / 6];
      const [fx, fy] = [x, y];
      layer.stroke(
        (t) => [fx + (nx - fx) * t, fy + (ny - fy) * t],
        () => 1.5 - k * 0.2,
        k < 3 ? GLOW[0] : GLOW[1],
      );
      [x, y] = [nx, ny];
    }
  }
  layer.ellipse(cx, cy, 10, 10, (_x, _y, u, v) => (Math.abs(u * v) < 0.09 ? '#ffffff' : null));
  layer.drawTo(canvas);
  return canvas;
}

/** Colinas e ruínas ao longe. */
export function hills() {
  const { width, height } = VIEW;
  const wide = width + 80;
  const canvas = new Canvas(wide, height);
  for (const [level, rough, seed, tone] of [
    [150, 38, 2, 0.4],
    [172, 26, 9, 1.4],
  ])
    for (let x = 0; x < wide; x++) {
      const top =
        level +
        (fractalNoise(x / 74 + seed, seed) - 0.5) * rough * 2.2 +
        (fractalNoise(x / 12, seed + 4) - 0.5) * 7;
      for (let y = Math.floor(top); y < height; y++)
        canvas.set(
          x,
          y,
          rampColor(
            LAND,
            tone +
              (y - top) / 34 +
              (fractalNoise(x / 14, y / 7) - 0.5) * 0.9 -
              (y - top < 1.6 ? 0.9 : 0),
            x,
            y,
          ),
        );
    }
  // Torres partidas.
  for (const [x, h, w] of [
    [88, 40, 9],
    [104, 26, 7],
    [410, 52, 11],
    [430, 30, 8],
    [468, 40, 7],
  ])
    for (let y = 0; y < h; y++)
      for (let i = 0; i < w; i++)
        if (y > fractalNoise(i / 2, x) * 12)
          canvas.set(x + i, 176 - h + y, LAND[i < 2 ? 1 : i > w - 3 ? 4 : 3]);
  return canvas;
}

/** A planície, com estrelas caídas cravadas no chão. */
export function plain() {
  const { width, height } = VIEW;
  const wide = width + 160;
  const canvas = new Canvas(wide, height);
  const fallen = Array.from({ length: 30 }, (_, i) => {
    const near = ((i * 47) % 30) / 30;
    return { x: (i * 149 + 31) % wide, y: 190 + near ** 1.3 * 74, r: 2.4 + near * 6, tone: i % 4 };
  });
  for (let x = 0; x < wide; x++) {
    const top = 180 + (fractalNoise(x / 66, 5) - 0.5) * 16;
    for (let y = Math.floor(top); y < height; y++) {
      const k = (y - top) / (height - top);
      let light = 0;
      for (const { x: sx, y: sy, r } of fallen)
        light = Math.max(light, 1 - Math.hypot((x - sx) / (r * 5.4), (y - sy) / (r * 2)));
      const grass = (fractalNoise(x / 2.3, y / (4 + k * 8)) - 0.5) * 2;
      if (light > 0.04) canvas.set(x, y, rampColor(GLOW, 6.4 - light * 4 + grass * 0.7, x, y));
      else canvas.set(x, y, rampColor(LAND, 1.7 + k * 2.6 + grass, x, y));
    }
  }
  const layer = new Layer(wide, height);
  const hues = [
    ['#ffffff', '#c9fff8', '#6ef3e0', '#38b6cf'],
    ['#ffffff', '#fff0b8', '#ffc861', '#d6863c'],
    ['#ffffff', '#ffdcea', '#ff9fc4', '#c0648f'],
    ['#ffffff', '#e4d8ff', '#b59aff', '#7758cf'],
  ];
  for (const { x, y, r, tone } of fallen.toSorted((a, b) => a.y - b.y)) {
    const lean = ((x * 13) % 7) / 7 - 0.5;
    layer.polygon(
      [
        [x + lean * r * 2, y - r * 3.1],
        [x + r, y - r * 0.7],
        [x + r * 0.45, y + r * 0.4],
        [x - r * 0.5, y + r * 0.4],
        [x - r, y - r * 0.9],
      ],
      (px) => pick(hues[tone], 1 + (px - x) / r),
    );
  }
  layer.drawTo(canvas);
  return canvas;
}

/** Capim escuro bem perto da câmera. */
export function grass() {
  const layer = new Layer(VIEW.width + 240, 84);
  for (let i = 0; i < 190; i++) {
    const x = (i * 71) % layer.width;
    const tall = 18 + ((i * 29) % 46) * (0.5 + fractalNoise(x / 60, 2) * 0.8);
    const lean = 5 + ((i * 13) % 14);
    layer.stroke(
      bezier(
        [x, 84],
        [x + 1, 84 - tall * 0.5],
        [x + lean * 0.4, 84 - tall * 0.8],
        [x + lean, 84 - tall],
      ),
      (t) => 2.2 * (1 - t) + 0.4,
      (t) => (t > 0.86 && i % 3 === 0 ? GLOW[4] : LAND[i % 4 === 0 ? 4 : 5]),
    );
  }
  const canvas = new Canvas(layer.width, layer.height);
  layer.drawTo(canvas);
  return canvas;
}

/** A porta no céu, com a escada de nuvens. */
export function gate() {
  const { width, height } = VIEW;
  const canvas = new Canvas(width, height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const far = Math.hypot((x - 240) * 0.9, y - 112) / 34;
      canvas.set(
        x,
        y,
        rampColor(
          NIGHT,
          Math.min(6, far * 0.8 + 1 + (fractalNoise(x / 70, y / 40) - 0.5) * 2),
          x,
          y,
        ),
      );
    }
  stars(canvas, 200, 200);
  const layer = new Layer(width, height);
  // Batente e folhas, com vinte estrelas gravadas: uma para cada reino.
  const inside = (x, y, grow) => {
    const dx = Math.abs(x - 240);
    const half = 56 + grow;
    if (dx > half || y > 206) return false;
    return y > 74 ? true : dx < half * Math.sqrt(Math.max(0, 1 - ((74 - y) / (62 + grow)) ** 2));
  };
  for (let y = 0; y < 208; y++)
    for (let x = 160; x < 320; x++) {
      if (!inside(x, y, 13)) continue;
      const door = inside(x, y, 0);
      const side = (x - 240) / 70;
      const panel = door && (Math.abs(Math.abs(x - 240) - 28) > 20 || (y + 6) % 46 < 3);
      const tone =
        (door ? 3.2 : 1.6) +
        side * 1 +
        (fractalNoise(x / 3, y / 30) - 0.5) * 0.9 +
        (panel ? 0.9 : 0) +
        (!door && !inside(x, y, 11) ? -1 : 0);
      layer.set(x, y, pick(GATE, tone));
    }
  for (let i = 0; i < 20; i++) {
    const s = i % 2 ? 1 : -1;
    const [x, y] = [240 + s * (18 + ((i >> 1) % 2) * 22), 60 + Math.floor(i / 4) * 30];
    layer.polygon(
      [
        [x, y - 6],
        [x + 1.8, y - 1.8],
        [x + 6, y],
        [x + 1.8, y + 1.8],
        [x, y + 6],
        [x - 1.8, y + 1.8],
        [x - 6, y],
        [x - 1.8, y - 1.8],
      ],
      GATE[0],
    );
  }
  for (let y = 13; y < 206; y++)
    for (const x of [239, 240]) layer.set(x, y, GLOW[(y >> 2) % 3 ? 0 : 1]);
  // Escada.
  for (let i = 0; i < 9; i++)
    for (let y = 0; y < 8; y++)
      for (let x = 240 - 40 - i * 9; x < 240 + 40 + i * 9; x++)
        layer.set(
          x,
          205 + i * 7 + y,
          y < 2
            ? CLOUD[i < 3 ? 0 : 1]
            : rampColor(CLOUD, 1.8 + i * 0.36 + y * 0.12 + Math.abs(x - 240) / 90, x, y),
        );
  layer.outline(INK).drawTo(canvas);
  return canvas;
}

/** Nuvens que cruzam na frente da porta. */
export function clouds() {
  const wide = VIEW.width + 200;
  const canvas = new Canvas(wide, 110);
  for (let i = 0; i < 90; i++) {
    const cx = (i * 97) % wide;
    const r = 18 + ((i * 41) % 26);
    const cy = 82 + ((i * 53) % 34) - fractalNoise(cx / 80, 3) * 34;
    for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(110, cy + r); y++)
      for (let x = Math.floor(cx - r); x < cx + r; x++) {
        const [u, v] = [(x - cx) / r, (y - cy) / (r * 0.8)];
        if (u * u + v * v > 0.9 + (fractalNoise(x / 5, y / 4) - 0.5) * 0.3) continue;
        canvas.set(
          ((x % wide) + wide) % wide,
          y,
          rampColor(
            CLOUD,
            2.6 +
              v * 1.9 -
              Math.max(0, 0.4 - Math.abs(cx - wide / 2) / 300) +
              (fractalNoise(x / 9, y / 6) - 0.5),
            x,
            y,
          ),
        );
      }
  }
  return canvas;
}
