import { hash2 } from '../cells.mjs';
import { createRandom, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { BLOSSOM, GRASS, LEAF, PLASTER, STONE, WOOD } from '../world/palette.mjs';
import { BLOOD, DREAM, LINE, MASK, TIMBER, VOID } from './palette.mjs';

const WALL_TOP = 12;
const WINDOWS = [
  { x: 128, lean: 7 },
  { x: 512, lean: -9 },
];

/** O nada em volta da casa: um redemoinho com poucas estrelas. */
function abyss(x, y, center) {
  const [dx, dy] = [x - center.x, (y - center.y) * 1.5];
  const turn = Math.atan2(dy, dx) * 2 + Math.hypot(dx, dy) / 58;
  const arm = Math.sin(turn + fractalNoise(x / 60, y / 60) * 7);
  return rampColor(VOID, 3.4 - arm * 1.3 + (fractalNoise(x / 22, y / 18) - 0.5) * 2, x, y);
}

/** Tábuas que entortam, com nós que parecem olhos. */
function plank(x, y, light) {
  const bent = y + Math.sin(x / 74) * 6 + Math.sin(x / 27 + 2) * 1.6;
  const row = Math.floor(bent / 15);
  const long = 88 + hash2(row, 4) * 50;
  const along = x + hash2(row, 1) * 200;
  const piece = Math.floor(along / long);
  const [u, v] = [along - piece * long, bent - row * 15];
  if (v < 1 || u < 1) return TIMBER[5];
  if (v < 2) return rampColor(TIMBER, 2.2 - light, x, y);
  const tone = hash2(piece, row, 3);
  const knot = Math.hypot((u - long * 0.55) / 2.1, v - 8);
  if (tone > 0.72 && knot < 6) {
    if (knot < 1.6) return LINE;
    if (knot < 2.6) return rampColor(DREAM, 2.6 - light, x, y);
    return Math.floor(knot) % 2 ? TIMBER[4] : TIMBER[3];
  }
  const grain = (fractalNoise(x / 24 + row * 5, bent / 1.8) - 0.5) * 2.2;
  return rampColor(TIMBER, 3 + (tone - 0.5) * 1.3 + grain - light, x, y);
}

/** O tapete é um olho aberto. */
function rug(x, y, center, light) {
  const [u, v] = [(x - center.x) / 154, (y - center.y) / 90];
  const far = Math.hypot(u, v) + (fractalNoise(x / 9, y / 9) - 0.5) * 0.02;
  if (far > 1) return null;
  const angle = Math.atan2(v, u);
  const weave = ((x + y) % 2) * 0.35;
  const paint = (ramp, base) => rampColor(ramp, base + weave - light * 0.8, x, y);
  if (far > 0.95) return (Math.floor(angle * 60) & 1) === 0 ? null : paint(DREAM, 1.4);
  if (far > 0.91) return paint(DREAM, 5);
  if (far > 0.75) {
    const petal = Math.abs(Math.sin(angle * 9));
    const at = (far - 0.75) / 0.16;
    return petal > at + 0.12 ? paint(BLOOD, 1.5 + at) : paint(DREAM, 4.4);
  }
  if (far > 0.71) return paint(DREAM, 1.8);
  // Pálpebras, íris e pupila.
  const lid = 0.4 * (1 - (u / 0.7) ** 2);
  if (Math.abs(v) > lid) return paint(DREAM, 4.3 + (Math.floor(far * 40) % 3 === 0 ? 0.8 : 0));
  if (Math.abs(v) > lid - 0.04) return paint(DREAM, 6);
  const iris = Math.hypot(u * 1.75, v);
  if (iris < 0.14) return LINE;
  if (iris < 0.34)
    return paint(DREAM, 2 + Math.abs(Math.sin(angle * 17)) * 1.6 + (iris > 0.31 ? 2 : 0));
  return paint(
    MASK,
    1.7 + Math.abs(v) * 3 + (Math.abs(Math.sin(angle * 5 + far * 9)) < 0.06 ? 1.4 : 0),
  );
}

/** O papel de parede descasca, e atrás dele alguém olha. */
function wallpaper(x, y, floorTop) {
  const bend = x + Math.sin(y / 26) * 5;
  const hole = fractalNoise(x / 34 + 3, y / 26 + 8);
  if (hole > 0.66) return hole < 0.68 ? DREAM[2] : VOID[5];
  if (y > floorTop - 14) return y > floorTop - 12 ? rampColor(TIMBER, 2.6, x, y) : LINE;
  const stripe = Math.floor(bend / 13) & 1;
  const [mx, my] = [((bend % 26) + 26) % 26, (y + stripe * 11) % 24];
  const motif = Math.hypot(mx - 6.5 - stripe * 13, (my - 12) * 0.7) < 3.4;
  const shade = 3.1 + stripe * 0.8 + (y < 34 ? (34 - y) / 14 : 0);
  return rampColor(
    DREAM,
    shade - (motif ? 1.1 : 0) + (fractalNoise(x / 15, y / 11) - 0.5) * 1.3,
    x,
    y,
  );
}

function box(canvas, x0, y0, x1, y1, color) {
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const paint = typeof color === 'function' ? color(x, y) : color;
      if (paint) canvas.set(x, y, paint);
    }
}

/** Janela torta, com uma lua grande demais do lado de fora. */
function crookedWindow(canvas, { x: cx, lean }) {
  box(canvas, cx - 46, 14, cx + 46, 92, (x, y) => {
    const u = x - cx - ((92 - y) / 78) * lean;
    const arch = y < 40 ? 30 * Math.sqrt(Math.max(0, 1 - ((40 - y) / 24) ** 2)) : 30;
    if (Math.abs(u) > arch + 5) return null;
    if (Math.abs(u) > arch || y > 86) return rampColor(TIMBER, 1.4 + (u + 30) / 40, x, y);
    if (Math.abs(u) < 1.5 || Math.abs(y - 52) < 1.5) return TIMBER[2];
    const moon = Math.hypot(u + 6, y - 46);
    if (moon < 19)
      return rampColor(
        MASK,
        (moon > 16 ? 1.6 : 0.5) + (fractalNoise(x / 5, y / 5) > 0.6 ? 1 : 0),
        x,
        y,
      );
    return rampColor(['#8459ae', '#5b4288', '#43306f'], moon / 17 - 1, x, y);
  });
}

/** Retratos com o rosto riscado. */
function portrait(canvas, x0, y0, wide, tall, lean) {
  box(canvas, x0 - 4, y0 - 6, x0 + wide + 4, y0 + tall + 6, (x, y) => {
    const v = y - y0 - ((x - x0) / wide - 0.5) * lean;
    const u = x - x0;
    if (u < 0 || u >= wide || v < 0 || v >= tall) return null;
    if (u < 3 || u >= wide - 3 || v < 3 || v >= tall - 3)
      return rampColor(TIMBER, 1.2 + v / tall, x, y);
    const [hx, hy] = [u - wide / 2, v - tall * 0.42];
    if (Math.abs(hx + hy * 0.8 + Math.sin(v) * 2) < 1 && Math.abs(hy) < tall * 0.3) return BLOOD[2];
    if (Math.hypot(hx, hy) < wide * 0.2) return MASK[3];
    if (v > tall * 0.62 && Math.abs(hx) < wide * 0.33) return DREAM[5];
    return DREAM[4];
  });
}

/** Luz da lua no chão, em losangos que vêm das janelas. */
function moonlight(x, y, floor) {
  for (const { x: cx } of WINDOWS) {
    const deep = y - floor.top;
    if (deep < 0 || deep > 190) continue;
    const u = x - cx - (cx < 320 ? 1 : -1) * deep * 0.46;
    const wide = 30 + deep * 0.08;
    if (Math.abs(u) < wide && Math.abs(u) > 2 && Math.abs(deep - 92) > 2)
      return 1.35 * (1 - deep / 240);
  }
  return 0;
}

export function nightmareFloor({ width, height, floor, center }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(5);
  const bottom = floor.bottom + 9;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const row = Math.floor((y + 4) / 15);
      const left = floor.left - 9 - hash2(row, 7) * 16;
      const right = floor.right + 9 + hash2(row, 8) * 16;
      const wallEdge = WALL_TOP + (fractalNoise(x / 12, 5) - 0.5) * 22;
      const inWall = y < floor.top && y > wallEdge && x > 14 && x < width - 14;
      if (inWall) canvas.set(x, y, wallpaper(x, y, floor.top));
      else if (y >= floor.top && y < bottom && x > left && x < right) {
        const far = Math.hypot((x - center.x) / 330, (y - center.y) / 215);
        const shade = y < floor.top + 9 ? 1.1 : 0;
        const light = moonlight(x, y, floor) + 0.75 - far * far * 1.7 - shade;
        const edge = x < left + 1.5 || x > right - 1.5;
        canvas.set(x, y, edge ? LINE : (rug(x, y, center, light) ?? plank(x, y, light)));
      } else if (
        y >= bottom &&
        y < bottom + 12 + hash2(Math.floor(x / 7), 2) * 9 &&
        x > left &&
        x < right
      )
        canvas.set(
          x,
          y,
          y < bottom + 2 ? TIMBER[1] : rampColor(TIMBER, 3.4 + (y - bottom) / 7, x, y),
        );
      else canvas.set(x, y, abyss(x, y, center));
    }
  for (const hung of WINDOWS) crookedWindow(canvas, hung);
  portrait(canvas, 196, 34, 30, 38, 5);
  portrait(canvas, 236, 26, 22, 26, -4);
  portrait(canvas, 404, 30, 34, 42, -7);
  portrait(canvas, 44, 38, 24, 30, 6);
  portrait(canvas, 572, 32, 26, 34, -5);
  // Olhos no escuro, e o pó que brilha.
  for (let i = 0; i < 190; i++) {
    const [x, y] = [Math.floor(random() * width), Math.floor(random() * height)];
    const isOut = x < floor.left - 28 || x > floor.right + 28 || y > bottom + 22 || y < 8;
    if (isOut) canvas.set(x, y, i % 4 ? DREAM[3] : DREAM[0]);
  }
  return canvas;
}

/** Do outro lado não há monstro: o quintal de manhã, a mesa e o prato vazio. */
export function yard({ width, height, floor, center }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(17);
  const fence = floor.top + 4;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (y < 64) {
        const hill = 38 + Math.sin(x / 70) * 9 + Math.sin(x / 23) * 3;
        const sun = Math.hypot(x - 452, y - 30);
        canvas.set(
          x,
          y,
          y > hill
            ? rampColor(['#d8c0c8', '#a8b89c', '#7ea58a'], (y - hill) / 14, x, y)
            : sun < 15
              ? '#fff6e2'
              : rampColor(['#fff0dc', '#ffdcc4', '#f7c8d0', '#d9b4dc'], sun / 105, x, y),
        );
        continue;
      }
      const path =
        Math.abs(x - center.x - Math.sin(y / 34) * 12) - 25 - fractalNoise(x / 8, y / 8) * 10;
      const beam = (x + y * 0.7) % 190 < 62 ? 0.7 : 0;
      const tuft = fractalNoise(x / 4, y / 3) * 1.8 + fractalNoise(x / 36, y / 30) * 2;
      const color =
        path < 0 && y > center.y + 30
          ? rampColor(
              ['#f3d6a2', '#e3bb82', '#cc9c69'],
              0.4 + fractalNoise(x / 5, y / 4) * 1.6,
              x,
              y,
            )
          : rampColor(GRASS, tuft - 0.3 - beam + (y < fence + 14 ? 1.2 : 0), x, y);
      canvas.set(x, y, color);
    }
  // Cerca de ripas, com a trepadeira por cima.
  for (let x = 0; x < width; x++) {
    const [slat, u] = [Math.floor(x / 15), x % 15];
    const top = 56 + hash2(slat, 1) * 9 + Math.abs(u - 6) * 0.7;
    if (u < 13)
      for (let y = Math.floor(top); y < fence; y++)
        canvas.set(
          x,
          y,
          u === 0 || u === 12 || y < top + 1
            ? WOOD[3]
            : rampColor(
                WOOD,
                0.5 + u / 12 + hash2(slat, 2) + (fractalNoise(x / 2, y / 13) - 0.5) * 1.6,
                x,
                y,
              ),
        );
    for (const y of [74, 94]) for (let k = 0; k < 4; k++) canvas.set(x, y + k, WOOD[k < 1 ? 0 : 2]);
    const vine = 58 + fractalNoise(x / 13, 4) * 40 - 14;
    for (let y = 50; y < vine; y++)
      if (fractalNoise(x / 4, y / 4) > 0.42)
        canvas.set(x, y, rampColor(LEAF, 1 + fractalNoise(x / 3, y / 3) * 3, x, y));
  }
  for (let i = 0; i < 330; i++) {
    const [x, y] = [
      Math.floor(random() * width),
      fence + 8 + Math.floor(random() * (height - fence - 12)),
    ];
    if (Math.hypot((x - center.x) / 1.7, y - center.y - 10) < 62 || Math.abs(x - center.x) < 44)
      continue;
    const ramp = [BLOSSOM, PLASTER, ['#ffd0a0', '#e88f6a']][i % 3];
    canvas.set(x, y + 2, LEAF[4]);
    for (const [dx, dy] of [
      [0, 0],
      [1, 0],
      [-1, 0],
      [0, -1],
      [0, 1],
    ])
      canvas.set(x + dx, y + dy, ramp[dx || dy ? 1 : 0]);
  }
  supper(canvas, center);
  return canvas;
}

/** Mesa posta para um, com duas cadeiras. */
function supper(canvas, { x: cx, y: cy }) {
  const oval = (x0, y0, rx, ry, color) =>
    box(canvas, Math.floor(x0 - rx), Math.floor(y0 - ry), x0 + rx + 1, y0 + ry + 1, (x, y) => {
      const far = Math.hypot((x - x0) / rx, (y - y0) / ry);
      return far > 1 ? null : typeof color === 'function' ? color(x, y, far) : color;
    });
  oval(cx + 6, cy + 30, 92, 24, (x, y) => rampColor(GRASS, 4 + ((x + y) % 2) * 0.6, x, y));
  for (const side of [-1, 1]) {
    const x0 = cx + side * 92 - 13;
    box(canvas, x0 + (side < 0 ? 0 : 20), cy - 42, x0 + (side < 0 ? 6 : 26), cy + 28, (x, y) =>
      rampColor(WOOD, 1.6 + (fractalNoise(x / 3, y / 12) - 0.5) * 2, x, y),
    );
    box(canvas, x0, cy, x0 + 26, cy + 8, WOOD[1]);
    box(canvas, x0, cy + 7, x0 + 26, cy + 10, WOOD[3]);
    box(canvas, x0 + (side < 0 ? 20 : 0), cy + 10, x0 + (side < 0 ? 25 : 5), cy + 28, WOOD[2]);
  }
  for (const x of [cx - 50, cx + 42])
    box(canvas, x, cy + 6, x + 9, cy + 38, (px) => WOOD[px < x + 3 ? 1 : 3]);
  oval(cx, cy + 5, 76, 30, WOOD[4]);
  oval(cx, cy, 76, 30, (x, y, far) =>
    far > 0.95
      ? WOOD[2]
      : (x + y) % 34 < 3 || (x - y + 600) % 34 < 3
        ? BLOSSOM[2]
        : rampColor(PLASTER, 0.4 + far * 1.4, x, y),
  );
  oval(cx, cy + 2, 23, 11, STONE[3]);
  oval(cx, cy, 23, 11, (x, y, far) =>
    far > 0.86 ? '#ffffff' : far > 0.6 ? STONE[0] : rampColor(STONE, 0.9 + (y - cy) / 14, x, y),
  );
  box(canvas, cx - 32, cy - 7, cx - 30, cy + 8, STONE[2]);
  box(canvas, cx + 30, cy - 7, cx + 32, cy + 8, STONE[2]);
  oval(cx + 42, cy - 8, 6, 4, STONE[1]);
  box(canvas, cx + 36, cy - 8, cx + 48, cy, STONE[2]);
}
