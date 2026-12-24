import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { finish, pick } from '../roots/props.mjs';
import { sheet } from '../sea/creatures.mjs';
import { GRASS, PLASTER, WOOD } from '../world/palette.mjs';

// A paleta do sonho: roxo fundo, lilás e rosa claro. Do claro ao escuro.
const DREAM = ['#f7c8e0', '#d9a3e0', '#b57edc', '#8459ae', '#5b4288', '#3a2a5e', '#2a1d4a'];
const SHADOW = ['#6d4f9e', '#4d3878', '#3a2a5e', '#2b1f4c', '#1d1438'];
const FIRE = ['#fffbe0', '#ffe27a', '#ffab45', '#e8623a'];
const WATER = ['#d9fbff', '#8fe3ee', '#58c0dc', '#3b97c6'];
const EYE = '#f7c8e0';

const rect = (layer, x0, y0, x1, y1, color) =>
  layer.polygon(
    [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    color,
  );
const grain = (ramp, base) => (x, y) => pick(ramp, base + (fractalNoise(x / 9, y / 3) - 0.5) * 1.6);

/** Mesa grande demais: o tampo é um platô. */
function table() {
  const layer = new Layer(96, 72);
  for (const x of [8, 78]) rect(layer, x, 20, x + 10, 70, grain(DREAM, 4));
  for (const x of [24, 64]) rect(layer, x, 18, x + 7, 58, grain(DREAM, 5));
  rect(layer, 2, 8, 94, 24, grain(DREAM, 2));
  rect(layer, 2, 24, 94, 30, grain(DREAM, 3.6));
  layer.ellipse(48, 12, 20, 5, DREAM[0]).ellipse(48, 12, 12, 3, DREAM[1]);
  return finish(layer);
}

function chair() {
  const layer = new Layer(72, 100);
  for (const x of [8, 56]) rect(layer, x, 2, x + 8, 98, grain(DREAM, 3.4));
  for (const y of [8, 24, 40]) rect(layer, 12, y, 60, y + 7, grain(DREAM, 2.4));
  rect(layer, 4, 54, 68, 68, grain(DREAM, 1.8));
  rect(layer, 4, 68, 68, 74, grain(DREAM, 4));
  for (const x of [20, 46]) rect(layer, x, 74, x + 6, 90, grain(DREAM, 5));
  return finish(layer);
}

function bigbed() {
  const layer = new Layer(108, 76);
  rect(layer, 4, 6, 18, 74, grain(DREAM, 4));
  rect(layer, 92, 30, 104, 74, grain(DREAM, 4));
  rect(layer, 16, 36, 96, 60, (x, y) =>
    pick(DREAM, 1.4 + (y > 50 ? 1.6 : 0) + (x % 16 < 2 ? 1 : 0)),
  );
  layer.ellipse(32, 34, 17, 9, DREAM[0]).ellipse(32, 36, 13, 5, DREAM[1]);
  rect(layer, 16, 60, 96, 66, DREAM[4]);
  return finish(layer);
}

function wardrobe() {
  const layer = new Layer(84, 112);
  rect(layer, 6, 12, 78, 104, grain(DREAM, 3.6));
  rect(layer, 2, 4, 82, 14, grain(DREAM, 2.2));
  for (const x of [12, 44]) {
    rect(layer, x, 22, x + 28, 94, grain(DREAM, 2.8));
    rect(layer, x + 3, 26, x + 25, 56, grain(DREAM, 3.4));
  }
  for (const x of [37, 46]) layer.ellipse(x, 62, 2.5, 2.5, DREAM[0]);
  for (const x of [8, 66]) rect(layer, x, 104, x + 10, 110, DREAM[5]);
  return finish(layer);
}

/** A porta fechada, do tamanho de uma parede. */
function door(isOpen) {
  const layer = new Layer(84, 112);
  rect(layer, 4, 4, 80, 112, grain(WOOD, 3.4));
  layer.ellipse(42, 14, 38, 12, grain(WOOD, 3.4));
  if (isOpen) {
    rect(layer, 12, 16, 72, 112, (_x, y) => pick(PLASTER, 0.2 + (112 - y) / 80));
    rect(layer, 12, 80, 72, 112, grain(GRASS, 1.4));
    rect(layer, 66, 16, 76, 112, grain(WOOD, 2));
  } else {
    rect(layer, 12, 16, 72, 112, (x, y) =>
      pick(WOOD, 1.8 + (x % 15 < 2 ? 1.4 : 0) + (fractalNoise(x / 3, y / 20) - 0.5) * 1.4),
    );
    for (const y of [28, 88]) rect(layer, 12, y, 72, y + 5, DREAM[5]);
    layer.ellipse(62, 66, 4, 4, FIRE[1]);
  }
  return finish(layer);
}

/** A barraca do acampamento, onde há uma cama. */
function tent() {
  const layer = new Layer(64, 48);
  layer.polygon(
    [
      [2, 46],
      [30, 6],
      [36, 6],
      [62, 46],
    ],
    (x, y) => pick(DREAM, 1.2 + x / 24 + (y % 9 < 1 ? 1 : 0)),
  );
  layer.polygon(
    [
      [18, 46],
      [32, 18],
      [46, 46],
    ],
    SHADOW[3],
  );
  rect(layer, 22, 38, 42, 46, DREAM[0]);
  rect(layer, 22, 42, 42, 46, DREAM[2]);
  return finish(layer);
}

/** Lareira de pedra, com o fogo em dois quadros. */
const hearth = () =>
  sheet(64, 60, 2, (layer, frame) => {
    rect(layer, 6, 14, 58, 58, grain(DREAM, 3.8));
    rect(layer, 2, 8, 62, 17, grain(DREAM, 2.4));
    layer.ellipse(32, 46, 18, 17, SHADOW[4]);
    rect(layer, 14, 46, 50, 56, SHADOW[4]);
    const sway = frame ? 3 : -3;
    for (const [x, high, color] of [
      [32, 24, FIRE[3]],
      [27, 17, FIRE[2]],
      [38, 18, FIRE[2]],
      [32, 13, FIRE[1]],
    ])
      layer.polygon(
        [
          [x - 8, 52],
          [x + sway, 52 - high],
          [x + 8, 52],
        ],
        color,
      );
    rect(layer, 16, 52, 48, 57, grain(WOOD, 3));
  });

function fountain() {
  const layer = new Layer(72, 58);
  layer.ellipse(36, 42, 34, 14, grain(DREAM, 3));
  layer.ellipse(36, 39, 28, 10, (x, y) => pick(WATER, 1.6 + Math.sin(x / 4 + y) * 0.8));
  rect(layer, 32, 14, 40, 40, grain(DREAM, 2));
  layer.ellipse(36, 15, 13, 5, grain(DREAM, 2.4)).ellipse(36, 13, 9, 3, WATER[1]);
  layer.ellipse(36, 5, 3, 4, WATER[0]);
  return finish(layer);
}

function log() {
  const layer = new Layer(28, 16);
  rect(layer, 4, 4, 22, 13, grain(WOOD, 2));
  layer.ellipse(23, 8.5, 4, 5, WOOD[0]).ellipse(23, 8.5, 2, 2.5, WOOD[2]);
  return finish(layer);
}

/** Mão que sai do chão: 0 aberta, 1 fechando. */
const hand = () =>
  sheet(32, 40, 2, (layer, frame) => {
    layer.stroke(
      bezier([16, 39], [12, 30], [20, 26], [16, 20]),
      (t) => 5 - t,
      (t) => pick(SHADOW, 2 - t * 2),
    );
    layer.ellipse(16, 19, 8, 7, SHADOW[0]);
    const curl = frame ? 6 : 0;
    for (const [dx, high] of [
      [-8, 9],
      [-3, 4],
      [3, 3],
      [8, 8],
    ])
      layer.stroke(
        bezier(
          [16 + dx * 0.6, 17],
          [16 + dx, 12],
          [16 + dx, high + curl],
          [16 + dx * (frame ? 0.5 : 1.3), high + curl],
        ),
        () => 1.8,
        SHADOW[0],
      );
  });

/**
 * O Pesadelo: um móvel que virou gente. 0 e 1 respirando, 2 erguendo os braços, 3 inclinado
 * para a investida, 4 gritando e 5 curvado, com a guarda aberta.
 */
const nightmare = () =>
  sheet(128, 128, 6, (layer, frame) => {
    const lean = frame === 3 ? 12 : 0;
    const slump = frame === 5 ? 14 : 0;
    const breath = frame === 1 ? 2 : 0;
    const cx = 64 + lean;
    const head = 34 + slump + breath;
    // Barra de lençol, que se arrasta no chão.
    layer.polygon(
      [
        [38, 122],
        [cx - 20, 62 + slump],
        [cx + 20, 62 + slump],
        [90, 122],
        [78, 116],
        [70, 125],
        [60, 117],
        [50, 125],
      ],
      (x, y) => pick(SHADOW, 1.2 + (y - 60) / 40 + (fractalNoise(x / 5, y / 14) - 0.5) * 2),
    );
    // Tronco de armário, com gavetas tortas.
    rect(layer, cx - 22, head + 16, cx + 22, head + 56, grain(SHADOW, 1.4));
    for (const y of [26, 40]) {
      rect(layer, cx - 17, head + y, cx + 17, head + y + 2, SHADOW[4]);
      layer.ellipse(cx, head + y + 6, 2.5, 2.5, DREAM[2]);
    }
    for (const s of [-1, 1]) {
      const up = frame === 2;
      const hx = cx + s * (up ? 46 : frame === 5 ? 26 : 44);
      const hy = up ? 16 : frame === 5 ? 114 : frame === 3 ? head + 30 : head + 62;
      layer.stroke(
        bezier(
          [cx + s * 20, head + 22],
          [cx + s * 40, head + (up ? 20 : 26)],
          [cx + s * 48, (head + hy) / 2 + 10],
          [hx, hy],
        ),
        (t) => 6 - t * 2,
        (t, side) => pick(SHADOW, 1.4 + side + t),
      );
      for (const [dx, dy] of [
        [-6, 9],
        [0, 12],
        [6, 9],
      ])
        layer.stroke(
          bezier(
            [hx, hy],
            [hx + dx / 2, hy + dy / 3],
            [hx + dx, hy + dy / 2],
            [hx + dx, up ? hy - dy : hy + dy],
          ),
          () => 1.6,
          SHADOW[0],
        );
      // Coroa de pés de cadeira.
      layer.stroke(
        bezier(
          [cx + s * 9, head - 10],
          [cx + s * 15, head - 18],
          [cx + s * 18, head - 26],
          [cx + s * 16, head - 32],
        ),
        () => 2.6,
        DREAM[4],
      );
    }
    layer.ellipse(cx, head, 18, 17, (_x, _y, u, v) => pick(SHADOW, 1.4 + u + v));
    const open = frame === 4;
    for (const s of [-1, 1])
      layer.ellipse(cx + s * 7, head - 3, 3.5, frame === 5 ? 1.2 : open ? 5 : 3, EYE);
    if (open) layer.ellipse(cx, head + 9, 8, 8, DREAM[2]).ellipse(cx, head + 9, 5, 6, SHADOW[4]);
    else rect(layer, cx - 6, head + 8, cx + 6, head + 10, SHADOW[4]);
  });

export const DREAM_ART = {
  table,
  chair,
  bigbed,
  wardrobe,
  door: () => door(false),
  'door-open': () => door(true),
  tent,
  hearth,
  fountain,
  log,
  hand,
  nightmare,
};

const noisy = (ramp, base, x, y, sx, sy) =>
  pick(ramp, base + (fractalNoise(x / sx, y / sy) - 0.5) * 1.6);

/** O quarto do pesadelo: tábuas roxas, parede lilás e um tapete grande demais. */
export function nightmareFloor({ width, height, floor, center }) {
  const canvas = new Canvas(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const inside = x >= floor.left - 8 && x <= floor.right + 8 && y <= floor.bottom + 8;
      const plank = y % 14 === 0 || (x + Math.floor(y / 14) * 37) % 76 === 0;
      let color = noisy(DREAM, plank ? 5.6 : 4.8, x, y, 14, 4);
      if (!inside) color = DREAM[6];
      else if (y < floor.top - 6) color = noisy(DREAM, x % 26 < 8 ? 2.6 : 3.3, x, y, 20, 20);
      else if (y < floor.top) color = DREAM[5];
      const u = (x - center.x) / 150;
      const v = (y - center.y) / 88;
      const ring = u * u + v * v;
      if (ring < 1) color = noisy(DREAM, ring > 0.82 ? 1 : ring > 0.66 ? 4 : 3, x, y, 3, 3);
      canvas.set(x, y, color);
    }
  }
  return canvas;
}

/** Do outro lado não há monstro: o quintal, a mesa e o prato vazio. */
export function yard({ width, height, floor, center }) {
  const canvas = new Canvas(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let color = noisy(GRASS, 1.6, x, y, 9, 7);
      if (y < floor.top - 6) color = x % 18 < 12 ? noisy(WOOD, 1.4, x, y, 3, 16) : GRASS[4];
      canvas.set(x, y, color);
    }
  }
  const layer = new Layer(150, 90);
  for (const x of [20, 118]) rect(layer, x, 40, x + 12, 84, grain(WOOD, 3));
  layer.ellipse(75, 36, 70, 30, grain(WOOD, 1));
  layer.ellipse(75, 33, 62, 24, grain(PLASTER, 0.6));
  layer.ellipse(75, 32, 20, 10, PLASTER[3]).ellipse(75, 31, 16, 7, PLASTER[0]);
  finishOnto(canvas, layer, center.x - 75, center.y - 60);
  return canvas;
}

function finishOnto(canvas, layer, x, y) {
  layer.outline('#241b45').drawTo(canvas, x, y);
}
