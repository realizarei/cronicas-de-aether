import { bezier, Layer } from '../layer.mjs';
import { dither, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { INK } from './figures.mjs';

const [WIDTH, HEIGHT] = [480, 270];
const GROUND = ['#8a86c8', '#5f5aa6', '#454086', '#312d69', '#232050', '#18153c'];
const WARM = ['#ffe9b0', '#ffc070', '#d98556', '#9a5a5c', '#64405e', '#3f2c54'];
const BRICK = ['#ffc890', '#d98a62', '#a45f58', '#744656', '#4e3350', '#332444'];
const PLASTER = ['#fff0cc', '#e2c4a8', '#a98fa0', '#776a94', '#52497a', '#383160'];
const WOOD = ['#e8a86a', '#a8704e', '#744c4a', '#503648', '#362740', '#241b33'];
const THATCH = ['#ffce88', '#c98d60', '#8a6262', '#5e4760', '#40335a', '#2b244a'];
const FIRE = ['#ffffff', '#fff3b8', '#ffd05c', '#ff9340', '#d9543c'];
const BREAD = ['#ffe9b8', '#f2b866', '#c47f42', '#8a5238'];
const LINEN = ['#ffffff', '#e6e2f4', '#b4aed8', '#827cb4', '#5a558c'];
const SCARF = ['#ffb08a', '#e8605a', '#b03a55', '#742848'];
const SHIRT = ['#a9c6e8', '#6f92c4', '#4a689c', '#344a78', '#243358'];
const MITT = ['#ffd9a0', '#f0a062', '#c06a4e', '#7f4148'];
const BOOT = ['#c08a5c', '#8b5b42', '#5d3b3a', '#3c2630'];

const OVEN = { x: 330, y: 178 };
const pick = (ramp, light) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];
/** Quanto falta da luz do forno em cada ponto, de 0 a 1. */
const cold = (x, y, reach = 170) => Math.min(1, Math.hypot(x - OVEN.x, (y - OVEN.y) * 1.2) / reach);

function piece(canvas, draw) {
  const layer = new Layer(WIDTH, HEIGHT);
  draw(layer);
  layer.outline(INK).drawTo(canvas);
}

/** Quintal da padaria em Aurora, à noite. O céu fica vazio, para as estrelas aparecerem atrás. */
export function yard() {
  const canvas = new Canvas(WIDTH, HEIGHT);
  // Mata ao fundo.
  for (let x = 0; x < WIDTH; x++) {
    const top = 138 + (fractalNoise(x / 34, 4) - 0.5) * 46 + (fractalNoise(x / 7, 9) - 0.5) * 10;
    for (let y = Math.floor(top); y < 200; y++)
      canvas.set(
        x,
        y,
        rampColor(GROUND, 3.4 + (y - top) / 50 + (fractalNoise(x / 6, y / 5) - 0.5) * 1.4, x, y),
      );
  }
  // Chão de terra e capim, dourado perto do forno.
  for (let y = 184; y < HEIGHT; y++)
    for (let x = 0; x < WIDTH; x++) {
      const far = cold(x, y + 30);
      const grain = (fractalNoise(x / 13, y / 6) - 0.5) * 1.6;
      const ramp = far + (dither(x, y) - 0.5) * 0.25 < 0.72 ? WARM : GROUND;
      canvas.set(x, y, rampColor(ramp, (ramp === WARM ? far * 5.4 + 0.6 : 2.6) + grain, x, y));
    }
  // Cerca.
  piece(canvas, (layer) => {
    for (const y of [168, 184])
      layer.stroke(
        (t) => [t * 210, y + Math.sin(t * 9) * 1.4],
        () => 2.6,
        (_t, u, x, py) => pick(WOOD, 1.4 + cold(x, py) * 2.6 + u * 0.6),
      );
    for (let x = 14; x < 210; x += 32)
      for (let y = 156; y < 200; y++)
        for (let i = -3; i < 4; i++)
          layer.set(x + i, y, pick(WOOD, 1 + cold(x, y) * 2.8 + i * 0.16));
  });
  // Casa da padaria, à direita, com telhado de palha e janela acesa.
  piece(canvas, (layer) => {
    for (let y = 88; y < 212; y++)
      for (let x = 372; x < WIDTH; x++)
        layer.set(
          x,
          y,
          pick(PLASTER, 0.9 + cold(x, y) * 3.4 + (fractalNoise(x / 10, y / 7) - 0.5) * 1.1),
        );
    for (const x of [372, 424, 474])
      for (let y = 88; y < 212; y++)
        for (let i = 0; i < 6; i++)
          layer.set(x + i, y, pick(WOOD, 1.2 + cold(x, y) * 2.6 + i * 0.12));
  });
  piece(canvas, (layer) => {
    for (let y = 34; y < 100; y++)
      for (let x = Math.floor(394 - (y - 34) * 0.86); x < WIDTH; x++)
        layer.set(
          x,
          y,
          pick(
            THATCH,
            1.6 +
              (y < 40 ? -0.8 : 0) +
              cold(x, y) * 2 +
              (fractalNoise(x / 3, y / 16) - 0.5) * 2.2 +
              (y > 94 ? 1.2 : 0),
          ),
        );
  });
  piece(canvas, (layer) => {
    for (let y = 124; y < 160; y++)
      for (let x = 432; x < 468; x++) {
        const bar =
          Math.abs(x - 450) < 1.5 ||
          Math.abs(y - 142) < 1.5 ||
          x < 435 ||
          x > 464 ||
          y < 127 ||
          y > 156;
        layer.set(x, y, bar ? WOOD[2] : pick(FIRE, 1.4 + Math.hypot(x - 450, y - 142) / 18));
      }
  });
  // Placa com um pão.
  piece(canvas, (layer) => {
    for (let y = 104; y < 126; y++)
      for (let x = 382; x < 418; x++)
        layer.set(x, y, pick(WOOD, 1 + cold(x, y) * 2 + (y % 7 === 0 ? 0.8 : 0)));
    layer.ellipse(400, 115, 12, 6.5, (_x, _y, u, v) =>
      pick(BREAD, 1 + v + (Math.abs(((u * 3 + 6) % 1.4) - 0.7) < 0.16 ? -1 : 0)),
    );
  });
  // Forno de barro com a boca acesa e a chaminé.
  piece(canvas, (layer) => {
    for (let y = 92; y < 140; y++)
      for (let x = 322; x < 338; x++)
        layer.set(x, y, pick(BRICK, 1.6 + (x - 322) / 9 + ((y >> 2) % 3 === 0 ? 0.7 : 0)));
    layer.ellipse(OVEN.x, 184, 48, 50, (x, y, u, v) =>
      y > 212
        ? null
        : pick(
            BRICK,
            1 +
              Math.hypot(u + 0.1, v) * 1.6 +
              u * 0.5 +
              (Math.floor(y / 7) % 2 && (x + (Math.floor(y / 14) % 2) * 8) % 16 === 0 ? 1 : 0),
          ),
    );
  });
  piece(canvas, (layer) =>
    layer.ellipse(OVEN.x, 190, 24, 23, (x, y, u, v) =>
      y > 208
        ? null
        : pick(FIRE, 0.2 + Math.hypot(u, v * 0.8) * 3.4 + (fractalNoise(x / 4, y / 5) - 0.5) * 2),
    ),
  );
  // Mesa com pães, e um deles queimado.
  piece(canvas, (layer) => {
    for (let y = 206; y < 214; y++)
      for (let x = 172; x < 262; x++)
        layer.set(x, y, pick(WOOD, 0.6 + cold(x, y) * 2.6 + (y > 211 ? 1 : 0)));
    for (const x of [178, 250])
      for (let y = 214; y < 238; y++)
        for (let i = 0; i < 6; i++)
          layer.set(x + i, y, pick(WOOD, 1.6 + cold(x, y) * 2.4 + i * 0.1));
  });
  for (const [x, ramp] of [
    [190, BREAD],
    [214, ['#8a5a58', '#583a48', '#3a2838', '#241a2a']],
    [240, BREAD],
  ])
    piece(canvas, (layer) =>
      layer.ellipse(x, 200, 13, 7, (_x, _y, u, v) =>
        pick(
          ramp,
          1.1 + v * 1.2 - u * 0.4 + (Math.abs(((u * 3 + 6) % 1.5) - 0.75) < 0.17 ? -1 : 0),
        ),
      ),
    );
  // Sacos de farinha e roupa no varal.
  for (const [x, y, r] of [
    [404, 212, 17],
    [430, 218, 20],
  ])
    piece(canvas, (layer) => {
      layer.ellipse(x, y, r, r * 0.95, (_x, _y, u, v) => pick(LINEN, 1.2 + u * 1.3 + v * 0.8));
      layer.polygon(
        [
          [x - 6, y - r + 3],
          [x + 6, y - r + 3],
          [x + 9, y - r - 7],
          [x - 8, y - r - 6],
        ],
        (px) => pick(LINEN, 1 + (px - x) / 8),
      );
    });
  piece(canvas, (layer) => {
    layer.stroke(bezier([20, 96], [80, 116], [150, 116], [214, 98]), () => 0.9, WOOD[3]);
    for (const [x, w, h] of [
      [56, 24, 32],
      [94, 18, 24],
      [128, 30, 36],
    ])
      for (let y = 0; y < h; y++)
        for (let i = 0; i < w; i++)
          layer.set(
            Math.round(x + i + Math.sin(y / 9 + x) * 1.6),
            110 + y,
            pick(LINEN, 2 + Math.sin(i / 4 + y / 13) * 0.8),
          );
  });
  return canvas;
}

/**
 * O Viajante antes de ser o Viajante: padeiro, de costas. O lenço na cabeça, as mangas e as
 * luvas de forno escondem quem ele é, e o cachecol já é o mesmo.
 * Quadros 0 e 1: mexendo no forno. 2: virado para a luz. 3: estendendo a mão.
 */
export function baker(layer, s, frame) {
  const at = (x, y) => [x * s, y * s];
  const wide = (value) => value * s;
  const cx = 46;
  const lit = frame < 2 ? 1 : -1;
  const shade = (ramp, base) => (_t, u) => pick(ramp, base - u * lit * 0.9);
  for (const side of [-1, 1])
    layer.stroke(
      bezier(
        at(cx + side * 8, 82),
        at(cx + side * 8, 92),
        at(cx + side * 9, 100),
        at(cx + side * 9, 108),
      ),
      () => wide(5.4),
      shade(BOOT, 1.6),
    );
  const arm = (side, [ex, ey], [hx, hy]) => {
    layer.stroke(
      bezier(at(cx + side * 13, 45), at(cx + side * 20, 52), at(ex, ey), at(hx, hy)),
      (t) => wide(5.6 - t),
      shade(SHIRT, 1.5),
    );
    layer.ellipse(...at(hx, hy), wide(6), wide(5.4), (_x, _y, u, v) =>
      pick(MITT, 1 + v - u * lit * 0.6),
    );
    layer.ellipse(...at(hx - 4 * lit, hy - 5), wide(2.6), wide(3), MITT[1]);
  };
  if (frame === 3) arm(-1, [cx - 28, 56], [cx - 36, 48]);
  else if (frame === 2) arm(-1, [cx - 24, 66], [cx - 20, 74]);
  for (let y = Math.floor(38 * s); y < 92 * s; y++) {
    const k = (y / s - 38) / 54;
    const half = 14 + k * 5 + Math.sin(k * 3) * 2;
    for (let x = Math.floor((cx - half) * s); x < (cx + half) * s; x++) {
      const u = (x / s - cx) / half;
      const strap = Math.abs(Math.abs(u) - 0.1 - (1 - k) * 0.52) < 0.09 && k < 0.5;
      const apron = k > 0.52 && (Math.abs(u) > 0.42 || k < 0.6);
      layer.set(
        x,
        y,
        strap || apron
          ? pick(LINEN, 1.2 - u * lit * 0.9 + k * 0.5)
          : pick(SHIRT, 1.8 - u * lit * 1.3 + Math.sin(u * 7 + k * 4) * 0.4),
      );
    }
  }
  // Laço do avental.
  for (const side of [-1, 1]) {
    layer.ellipse(...at(cx + side * 5, 67), wide(4.6), wide(3), LINEN[side * lit > 0 ? 0 : 1]);
    layer.stroke(
      (t) => at(cx + side * (2 + t * 5), 69 + t * 13),
      () => wide(1.7),
      LINEN[1],
    );
  }
  if (frame < 2) {
    // As duas mãos na pá de pão, que entra no forno.
    const push = frame * 5;
    layer.stroke(
      (t) => at(cx + 6 + push + t * 42, 64 - t * 7),
      () => wide(1.7),
      (t) => (t > 0.8 ? '#fff3b8' : BOOT[1]),
    );
    arm(1, [cx + 28 + push, 66], [cx + 28 + push, 61]);
    arm(-1, [cx - 6, 74], [cx + 9 + push, 65]);
  } else arm(1, [cx + 24, 66], [cx + 21, 76]);
  // Lenço de padeiro, amarrado atrás, e o cachecol.
  layer.ellipse(...at(cx, 22), wide(13.5), wide(14), (x, y, u, v) =>
    (Math.floor(x / 4) + Math.floor(y / 4)) % 4 === 0 && x % 4 < 2 && y % 4 < 2
      ? SCARF[1]
      : pick(LINEN, 1.1 - u * lit * 1 + v * 0.7 + Math.sin(u * 6 + v * 3) * 0.35),
  );
  for (const side of [-1, 1])
    layer.stroke(
      bezier(at(cx, 28), at(cx + side * 6, 31), at(cx + side * 8, 37), at(cx + side * 11, 41)),
      (t) => wide(2.8 - t),
      LINEN[side * lit > 0 ? 0 : 2],
    );
  layer.ellipse(...at(cx, 28), wide(3.2), wide(2.6), LINEN[1]);
  layer.ellipse(...at(cx, 38), wide(14.5), wide(5), (_x, _y, u, v) =>
    pick(SCARF, 1.2 - u * lit * 0.8 + v),
  );
}
