import { bezier, Layer } from '../layer.mjs';
import { createRandom, fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { INK } from '../world/palette.mjs';

const ROOFS = {
  purple: ['#e6c2ff', '#b886e2', '#8a5cbe', '#613f96', '#43306f', '#2f2354'],
  slate: ['#c8d4f6', '#93a4d6', '#6a7bb4', '#4c5a8e', '#36416c', '#262d50'],
  red: ['#ffc09a', '#ee7f62', '#c4544f', '#933a49', '#662b40', '#451f34'],
  orange: ['#ffe0a0', '#f8b55c', '#d98343', '#a65a3a', '#743d37', '#4d2a30'],
  teal: ['#c2f7e0', '#71d3ba', '#429e9a', '#30757f', '#265564', '#1c3b4b'],
};
const PLASTER = ['#fffaf0', '#fdebd0', '#efcfae', '#cfa691', '#9f7a7c', '#6f5668'];
const BEAM = ['#c98f5c', '#96613f', '#6e4433', '#4c2f2c', '#352126'];
const STONE = ['#f2eef8', '#cfc8e0', '#a69fc2', '#7c769e', '#59547a', '#3d395a'];
const GLASS = ['#fffbe0', '#ffe9a0', '#ffc861', '#ee9a48', '#b86644'];
const LEAF = ['#d9ee86', '#9ed061', '#66a954', '#3f8150', '#2a5f4a', '#1e4640'];
const FIRE = ['#ffffff', '#fff3b0', '#ffcf55', '#ff9035', '#d8502f', '#7c2c33'];
const GOLD = ['#fffbd0', '#ffdf78', '#e9a63f', '#a9682f'];
const PETALS = ['#ff9fc4', '#ffd166', '#ffffff', '#ff8f6b', '#c9a4ff'];

const pick = (ramp, light) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];
const rect = (layer, x0, y0, w, h, color) => {
  for (let y = y0; y < y0 + h; y++)
    for (let x = x0; x < x0 + w; x++)
      layer.set(x, y, typeof color === 'function' ? color(x - x0, y - y0) : color);
};

const stoneAt = (x, y, base = 2) => {
  const line = Math.floor(y / 7);
  const shift = x + (line % 2) * 6 + Math.floor(fractalNoise(line * 9, 2) * 5);
  const cell = Math.floor(shift / 12);
  const [dx, dy] = [((shift % 12) + 12) % 12, y % 7];
  if (dx === 0 || dy === 0) return STONE[5];
  const tone = base + (fractalNoise(cell * 5.1, line * 3.3) - 0.5) * 3;
  return pick(STONE, tone + (dy === 1 || dx === 1 ? -1 : dy === 6 || dx === 11 ? 1 : 0));
};
const plasterAt = (x, y, w) =>
  pick(PLASTER, 0.8 + (x / w) * 1.3 + (fractalNoise(x / 13, y / 10) - 0.5) * 1.5);
const plankAt = (x, y) => {
  const line = Math.floor(y / 8);
  const joint = (x + line * 23) % 58 === 0;
  if (y % 8 === 0 || joint) return BEAM[4];
  return pick(BEAM, (y % 8 === 1 ? 0.3 : 1.4) + (fractalNoise(x / 16, line * 7 + y / 5) - 0.5) * 2);
};

/** Viga com luz em cima e sombra embaixo. */
const beam = (layer, x, y, w, h) =>
  rect(layer, x, y, w, h, (dx, dy) =>
    h > w
      ? pick(BEAM, 0.8 + (dx / w) * 2.4 + (fractalNoise(dx, (y + dy) / 6) - 0.5))
      : pick(BEAM, 0.6 + (dy / h) * 2.6 + (fractalNoise((x + dx) / 9, dy) - 0.5)),
  );

/** Telhas arredondadas, fileira por fileira, com a beirada mais baixa no meio. */
function roof(layer, { left, right, top, bottom, slope, ramp, seed = 1 }) {
  const tall = bottom - top;
  const mid = (left + right) / 2;
  const sag = (x) => Math.round(3 * (1 - ((x - mid) / ((right - left) / 2)) ** 2));
  for (let x = left; x < right; x++)
    for (let y = top; y < bottom + 4; y++) {
      const low = y - sag(x) + 2;
      const k = (low - top) / tall;
      if (k > 1 || k < 0) continue;
      const inset = (1 - k) * slope;
      if (x < left + inset || x >= right - inset) continue;
      const line = Math.floor((low - top) / 8);
      const dy = (low - top) % 8;
      const shift = x + (line % 2) * 6 + 600;
      const dx = shift % 12;
      const cell = Math.floor(shift / 12);
      const curve = Math.abs(dx - 5.5) > 4.4 ? 1 : 0;
      const tone = (fractalNoise(cell * 3.7 + seed, line * 5.3) - 0.5) * 2;
      const side = ((x - left) / (right - left)) * 1.5;
      let light = 1.1 + side + tone + (dy < 2 ? 1.3 : dy > 5 ? -0.5 : 0);
      if (dx === 0) light += 1.2;
      if (dy === 7 - curve || (dy > 6 && curve)) light = 4.6;
      if (low - top < 4) light = low - top < 1 ? 0 : low - top === 3 ? 4 : 0.7;
      // Musgo nas telhas velhas.
      const moss = fractalNoise(x / 13 + seed * 4, low / 10);
      layer.set(x, y, moss > 0.71 && dy > 1 ? pick(LEAF, 1.6 + dy / 4) : pick(ramp, light));
      if (k > 0.965) layer.set(x, y, ramp[5]);
    }
}

function windowAt(layer, x, y, w, h, { shutters, box = true, ramp = ROOFS.teal } = {}) {
  if (shutters)
    for (const side of [-1, 1]) {
      const from = side < 0 ? x - 9 : x + w + 2;
      rect(layer, from, y - 1, 7, h + 2, (dx, dy) =>
        dy % 4 === 0 ? ramp[4] : pick(ramp, 1.4 + dx / 5 + (side > 0 ? 0.7 : 0)),
      );
    }
  rect(layer, x - 2, y - 2, w + 4, h + 4, (dx, dy) =>
    dy < 2 ? BEAM[0] : dx < 2 ? BEAM[1] : BEAM[3],
  );
  rect(layer, x, y, w, h, (dx, dy) => {
    if (dx === Math.floor(w / 2) || dy === Math.floor(h * 0.44)) return BEAM[2];
    const shine = dx - dy > w * 0.1 && dx - dy < w * 0.32;
    return shine ? GLASS[0] : pick(GLASS, 1 + (dy / h) * 2 + (dx / w) * 0.6);
  });
  if (!box) return;
  rect(layer, x - 4, y + h + 2, w + 8, 6, (_dx, dy) => BEAM[dy < 1 ? 0 : dy < 4 ? 1 : 3]);
  const random = createRandom(x * 7 + y);
  for (let i = 0; i < w * 1.1; i++) {
    const [px, py] = [x - 4 + random() * (w + 7), y + h - 2 + random() * 5];
    layer.ellipse(px, py, 1.9, 1.7, pick(LEAF, 1 + random() * 2));
  }
  for (let i = 0; i < w / 2.6; i++) {
    const px = Math.floor(x - 3 + (i * 2.6 * (w + 6)) / w);
    const py = Math.floor(y + h - 3 + random() * 4);
    const petal = PETALS[Math.floor(random() * PETALS.length)];
    layer
      .set(px, py, petal)
      .set(px + 1, py, petal)
      .set(px, py + 1, petal)
      .set(px + 1, py - 1, '#ffffff');
  }
}

/** Porta em arco com batente de pedra, do tamanho de gente. */
function doorAt(layer, x, bottom, ramp = BEAM, w = 25, h = 43) {
  const arch = (dx, dy, half, tall) => {
    const r = half;
    return dy >= r ? Math.abs(dx) <= half : Math.hypot(dx, dy - r) <= r && dy < tall;
  };
  const half = w / 2;
  for (let y = 0; y < h + 5; y++)
    for (let dx = -half - 6; dx <= half + 6; dx++)
      if (arch(dx, y, half + 5, h + 5))
        layer.set(
          Math.round(x + dx),
          bottom - h - 5 + y,
          (y + Math.round(dx) * 2 + 60) % 9 === 0
            ? STONE[4]
            : pick(STONE, 1.2 + (dx + half) / w + (y < 3 ? -1 : 0)),
        );
  for (let y = 0; y < h; y++)
    for (let dx = -half; dx <= half; dx++)
      if (arch(dx, y, half, h)) {
        const board = Math.round(dx + half) % 6;
        const band = Math.abs(y - h * 0.42) < 1.5 || Math.abs(y - h * 0.8) < 1.5;
        layer.set(
          Math.round(x + dx),
          bottom - h + y,
          band
            ? '#4a4668'
            : board === 0
              ? (ramp[4] ?? ramp[3])
              : pick(ramp, 1.2 + (dx + half) / w + (y < 5 ? 1 : 0)),
        );
      }
  layer.ellipse(x + half - 5, bottom - 18, 2, 2, GOLD[1]);
  rect(
    layer,
    Math.round(x - half - 8),
    bottom - 2,
    w + 17,
    4,
    (_dx, dy) => STONE[dy === 0 ? 0 : dy < 3 ? 2 : 4],
  );
}

/** Lanterna de parede. */
function sconce(layer, x, y) {
  rect(layer, x - 1, y - 5, 3, 3, '#4a4668');
  layer.ellipse(x + 0.5, y + 1, 4, 5, (_x, _y, u, v) => pick(GLASS, Math.hypot(u, v) * 2.6));
  rect(layer, x - 3, y - 4, 8, 2, '#5b5680');
  rect(layer, x - 2, y + 5, 6, 2, '#3a3658');
}

/** Hera subindo pela quina. */
function ivy(layer, x, bottom, tall, spread, seed) {
  const random = createRandom(seed);
  for (let i = 0; i < tall * 1.5; i++) {
    const k = random();
    const px = x + (random() - 0.5) * spread * (1.25 - k * 0.7) + Math.sin(k * 7 + seed) * 4;
    const py = bottom - k * tall;
    layer.ellipse(px, py, 2.4, 2, (_x, _y, u, v) =>
      pick(LEAF, 1.6 + u + v * 1.4 + (random() - 0.5)),
    );
  }
  for (let i = 0; i < tall / 9; i++) {
    const [px, py] = [
      Math.round(x + (random() - 0.5) * spread * 0.7),
      Math.round(bottom - random() * tall),
    ];
    layer.set(px, py, '#ffffff').set(px + 1, py, '#ffd6e8');
  }
}

function chimney(layer, x, top, tall) {
  rect(layer, x, top, 20, tall, (dx, dy) => stoneAt(dx + 3, dy, 2 + dx / 14));
  rect(layer, x - 3, top - 4, 26, 6, (dx, dy) =>
    dy === 0 ? STONE[0] : pick(STONE, 1.4 + dx / 14),
  );
  rect(layer, x + 3, top - 9, 5, 6, (dx) => pick(ROOFS.red, 2 + dx / 3));
  rect(layer, x + 11, top - 8, 5, 5, (dx) => pick(ROOFS.red, 2 + dx / 3));
}

/** Frontão: a empena virada para a frente, que tira a casa de ser uma caixa. */
function gable(layer, { x, top, half, tall, ramp, wall }) {
  for (let y = 0; y < tall; y++) {
    const reach = (y / tall) * half;
    for (let dx = -reach; dx <= reach; dx++)
      layer.set(Math.round(x + dx), top + y, wall(Math.round(dx + half), y));
  }
  beam(layer, x - 2, top + 8, 4, tall - 9);
  beam(
    layer,
    Math.round(x - half * 0.72),
    top + Math.round(tall * 0.72),
    Math.round(half * 1.44),
    4,
  );
  for (const side of [-1, 1])
    layer.stroke(
      (t) => [x + side * t * (half + 7), top - 3 + t * (tall + 5)],
      () => 4.6,
      (t, u) =>
        Math.floor(t * 9.9) !== Math.floor(t * 9.9 - 0.13)
          ? ramp[4]
          : pick(ramp, 1.4 + (side > 0 ? 1 : 0) - u * side * 1.3),
    );
  layer.ellipse(x, top - 3, 4, 4, (_x, _y, u, v) => pick(ramp, 1 + u + v));
}

const finish = (layer) => {
  const canvas = new Canvas(layer.width, layer.height);
  layer.outline(INK).drawTo(canvas);
  return canvas;
};

/** Casa de frente, com telhado grande e parede embaixo. O chão fica 3 pixels acima do fim do desenho. */
function cottage({
  w = 132,
  roofTall = 66,
  wallTall = 58,
  ramp,
  wall,
  before,
  after,
  timber = true,
}) {
  const pad = 16;
  const head = 26;
  const layer = new Layer(w + pad * 2, head + roofTall + wallTall + 4);
  const bottom = layer.height - 4;
  const wallTop = bottom - wallTall;
  const at = { left: pad, right: pad + w, mid: pad + w / 2, bottom, wallTop, head, ramp };
  before?.(layer, at);
  const paint = { plaster: plasterAt, stone: stoneAt, wood: plankAt }[wall];
  rect(layer, pad + 5, wallTop - 10, w - 10, wallTall + 10, (x, y) => paint(x, y, w));
  if (timber) {
    for (const x of [pad + 5, pad + w - 11]) beam(layer, x, wallTop - 4, 6, wallTall);
    beam(layer, pad + 5, wallTop + Math.round(wallTall * 0.36), w - 10, 5);
  }
  // Alicerce de pedra.
  rect(layer, pad + 3, bottom - 10, w - 6, 11, (x, y) => stoneAt(x, y + 1, 2.2));
  after?.under?.(layer, at);
  // A sombra do beiral cai na parede.
  for (let y = wallTop - 4; y < wallTop + 9; y++)
    for (let x = pad + 5; x < pad + w - 5; x++)
      if (y < wallTop + 6 || (x + y) % 2) {
        const color = layer.cells.get(y * layer.width + x);
        if (color) layer.set(x, y, shade(color));
      }
  roof(layer, {
    left: pad - 9,
    right: pad + w + 9,
    top: head,
    bottom: head + roofTall,
    slope: 24,
    ramp,
    seed: w + roofTall,
  });
  after?.over?.(layer, at);
  return finish(layer);
}

const shades = new Map();
function shade(hex) {
  let result = shades.get(hex);
  if (!result) {
    const value = Number.parseInt(hex.slice(1), 16);
    const mix = (shift, cool) => Math.round(((value >> shift) & 255) * 0.58 + cool);
    result = `#${[mix(16, 16), mix(8, 10), mix(0, 42)].map((c) => Math.min(255, c).toString(16).padStart(2, '0')).join('')}`;
    shades.set(hex, result);
  }
  return result;
}

function star(layer, cx, cy, r, colors) {
  layer.polygon(
    Array.from({ length: 8 }, (_, i) => {
      const [a, s] = [(i / 8) * Math.PI * 2 - Math.PI / 2, i % 2 ? r * 0.36 : r];
      return [cx + Math.cos(a) * s, cy + Math.sin(a) * s];
    }),
    (x, y) => pick(colors, 1 + (x - cx + y - cy) / r),
  );
}

/** Placa pendurada num braço de ferro. */
function sign(layer, x, y, draw) {
  rect(layer, x - 2, y - 7, 24, 2, '#4a4668');
  for (const dx of [2, 17]) rect(layer, x + dx, y - 5, 1, 5, '#6b6694');
  rect(layer, x, y, 20, 17, (dx, dy) =>
    dx === 0 || dy === 0 ? BEAM[0] : dx === 19 || dy === 16 ? BEAM[3] : BEAM[1],
  );
  draw(x + 10, y + 8);
}

function banner(layer, x, y, ramp, tall = 34) {
  rect(layer, x - 2, y - 3, 18, 3, BEAM[1]);
  for (let dy = 0; dy < tall; dy++)
    for (let dx = 0; dx < 14; dx++) {
      if (dy > tall - 7 && Math.abs(dx - 6.5) < 7 - (tall - dy)) continue;
      layer.set(
        x + dx,
        y + dy,
        dx < 1 || dx > 12 ? GOLD[2] : pick(ramp, 1.6 + dx / 9 + Math.sin(dy / 4) * 0.4),
      );
    }
}

export const COTTAGE_ART = {
  /** A casa da Anciã: a mais alta, com a janela da estrela. */
  'house-maelis': () =>
    cottage({
      w: 168,
      roofTall: 78,
      wallTall: 64,
      ramp: ROOFS.purple,
      wall: 'plaster',
      before: (layer, { right, head }) => chimney(layer, right - 44, head - 8, 60),
      after: {
        under: (layer, { left, right, mid, bottom }) => {
          windowAt(layer, left + 20, bottom - 44, 22, 22, { shutters: true, ramp: ROOFS.purple });
          windowAt(layer, right - 42, bottom - 44, 22, 22, { shutters: true, ramp: ROOFS.purple });
          doorAt(layer, mid, bottom, ROOFS.purple, 27, 45);
          for (const dx of [-26, 25]) sconce(layer, mid + dx, bottom - 34);
        },
        over: (layer, { left, right, mid, bottom, wallTop, ramp }) => {
          gable(layer, {
            x: mid,
            top: wallTop - 56,
            half: 40,
            tall: 52,
            ramp,
            wall: (x, y) => plasterAt(x, y, 80),
          });
          layer.ellipse(mid, wallTop - 20, 13, 13, BEAM[1]);
          layer.ellipse(mid, wallTop - 20, 10.5, 10.5, (_x, _y, u, v) =>
            pick(GLASS, 1 + Math.hypot(u + 0.3, v + 0.3) * 1.8),
          );
          star(layer, mid, wallTop - 20, 9, ['#ffffff', '#a6f4ee', '#6ef3e0', '#38b6cf']);
          ivy(layer, left + 8, bottom, 74, 18, 5);
          ivy(layer, right - 8, bottom, 44, 16, 9);
        },
      },
    }),
  /** A forja de Bram: pedra, chaminé larga e a boca de fogo aberta para a rua. */
  'house-forge': () =>
    cottage({
      w: 152,
      roofTall: 62,
      wallTall: 58,
      ramp: ROOFS.slate,
      wall: 'stone',
      timber: false,
      before: (layer, { left, head }) => {
        rect(layer, left + 18, head - 16, 34, 70, (dx, dy) => stoneAt(dx, dy, 2 + dx / 20));
        rect(layer, left + 14, head - 21, 42, 7, (dx, dy) =>
          dy === 0 ? STONE[0] : pick(STONE, 1.4 + dx / 22),
        );
      },
      after: {
        under: (layer, { left, right, bottom }) => {
          const x = left + 42;
          for (let y = 0; y < 50; y++)
            for (let dx = -31; dx <= 31; dx++) {
              const outer = y > 28 ? Math.abs(dx) <= 31 : Math.hypot(dx, y - 29) <= 31;
              const inner = y > 28 ? Math.abs(dx) <= 24 : Math.hypot(dx, y - 29) <= 24;
              if (!outer) continue;
              const flame =
                Math.abs(dx) / 24 + (50 - y) / 44 + (fractalNoise(dx / 6 + 9, y / 8) - 0.5) * 1.1;
              layer.set(
                x + dx,
                bottom - 50 + y,
                inner
                  ? pick(FIRE, flame * 3.6 - 0.4)
                  : (dx * 3 + y * 5 + 400) % 13 < 2
                    ? STONE[4]
                    : pick(STONE, 1 + (dx + 31) / 34),
              );
            }
          // Brasas e lenha.
          for (const [dx, dy, r] of [
            [-14, 3, 6],
            [0, 2, 7],
            [13, 3, 6],
          ])
            layer.ellipse(x + dx, bottom - dy, r, 3.4, (px) =>
              (px * 7) % 5 < 2 ? FIRE[3] : '#4a2a33',
            );
          doorAt(layer, right - 44, bottom, BEAM, 25, 43);
          windowAt(layer, right - 23, bottom - 40, 13, 18, { box: false });
        },
        over: (layer, { right, wallTop }) => {
          sign(layer, right - 82, wallTop + 6, (cx, cy) => {
            rect(layer, cx - 6, cy - 3, 12, 3, '#e8ecff');
            rect(layer, cx - 8, cy - 3, 3, 2, '#a3aed2');
            rect(layer, cx - 2, cy, 5, 3, '#a3aed2');
            rect(layer, cx - 4, cy + 3, 9, 2, '#626c98');
          });
        },
      },
    }),
  /** O dojo de Ivo: madeira, portas de papel e pontas viradas para cima. */
  'house-dojo': () =>
    cottage({
      w: 176,
      roofTall: 64,
      wallTall: 56,
      ramp: ROOFS.red,
      wall: 'wood',
      after: {
        under: (layer, { mid, left, right, bottom }) => {
          rect(layer, mid - 28, bottom - 46, 56, 46, (dx, dy) => {
            const rail = dx % 14 < 2 || dy % 15 < 2 || dx > 53 || dx === 27 || dx === 28;
            return rail
              ? BEAM[dy < 2 ? 1 : 3]
              : pick(['#fffdf0', '#fff0cc', '#f7d9a0', '#dba873'], 0.6 + dy / 24);
          });
          rect(
            layer,
            mid - 34,
            bottom - 2,
            68,
            4,
            (_dx, dy) => STONE[dy === 0 ? 0 : dy < 3 ? 2 : 4],
          );
          banner(layer, left + 17, bottom - 45, ROOFS.red);
          banner(layer, right - 31, bottom - 45, ROOFS.red);
          for (const x of [left + 24, right - 24]) star(layer, x, bottom - 30, 5, GOLD);
          for (const dx of [-37, 36]) sconce(layer, mid + dx, bottom - 32);
        },
        over: (layer, { left, right, head, ramp }) => {
          for (const side of [-1, 1]) {
            const [x, y] = [side < 0 ? left - 6 : right + 6, head + 62];
            layer.stroke(
              bezier(
                [x - side * 20, y + 1],
                [x - side * 6, y + 1],
                [x + side * 3, y - 3],
                [x + side * 8, y - 13],
              ),
              (t) => 3.8 - t * 2,
              (t, u) => (t > 0.8 ? GOLD[1] : pick(ramp, 2 + u)),
            );
            layer.stroke(
              bezier(
                [side < 0 ? left + 17 : right - 17, head + 2],
                [side < 0 ? left + 13 : right - 13, head],
                [side < 0 ? left + 11 : right - 11, head - 5],
                [side < 0 ? left + 10 : right - 10, head - 11],
              ),
              (t) => 3.6 - t * 1.6,
              (_t, u) => pick(GOLD, 1.4 + u),
            );
          }
        },
      },
    }),
  /** Casa da horta. */
  'house-orange': () =>
    cottage({
      w: 128,
      roofTall: 64,
      wallTall: 58,
      ramp: ROOFS.orange,
      wall: 'plaster',
      before: (layer, { right, head }) => chimney(layer, right - 38, head - 6, 50),
      after: {
        under: (layer, { left, right, bottom }) => {
          doorAt(layer, left + 34, bottom, ROOFS.teal);
          windowAt(layer, right - 50, bottom - 42, 24, 21, { shutters: true, ramp: ROOFS.teal });
          sconce(layer, left + 58, bottom - 34);
        },
        over: (layer, { left, wallTop, bottom, right, ramp }) => {
          gable(layer, {
            x: left + 34,
            top: wallTop - 44,
            half: 29,
            tall: 40,
            ramp,
            wall: (x, y) => plasterAt(x, y, 58),
          });
          windowAt(layer, left + 28, wallTop - 20, 12, 12, { box: false });
          ivy(layer, right - 7, bottom, 58, 18, 21);
        },
      },
    }),
  /** Casa perto do portão. */
  'house-teal': () =>
    cottage({
      w: 132,
      roofTall: 66,
      wallTall: 58,
      ramp: ROOFS.teal,
      wall: 'plaster',
      before: (layer, { left, head }) => chimney(layer, left + 18, head - 6, 50),
      after: {
        under: (layer, { left, right, bottom }) => {
          windowAt(layer, left + 23, bottom - 42, 24, 21, { shutters: true, ramp: ROOFS.orange });
          doorAt(layer, right - 36, bottom, ROOFS.orange);
          sconce(layer, right - 60, bottom - 34);
        },
        over: (layer, { right, left, wallTop, bottom, ramp }) => {
          gable(layer, {
            x: right - 36,
            top: wallTop - 46,
            half: 30,
            tall: 42,
            ramp,
            wall: (x, y) => plasterAt(x, y, 60),
          });
          windowAt(layer, right - 42, wallTop - 21, 12, 12, { box: false });
          ivy(layer, left + 7, bottom, 66, 18, 33);
        },
      },
    }),
};
