import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { finish, pick } from '../roots/props.mjs';
import { sheet } from '../sea/creatures.mjs';
import { GRASS, PLASTER, WOOD } from '../world/palette.mjs';
import { nightmare } from './nightmare.mjs';

// A paleta do sonho: roxo fundo, lilás e rosa claro. Do claro ao escuro.
const DREAM = ['#f7c8e0', '#d9a3e0', '#b57edc', '#8459ae', '#5b4288', '#3a2a5e', '#2a1d4a'];
const SHADOW = ['#6d4f9e', '#4d3878', '#3a2a5e', '#2b1f4c', '#1d1438'];
const FIRE = ['#fffbe0', '#ffe27a', '#ffab45', '#e8623a'];
const WATER = ['#d9fbff', '#8fe3ee', '#58c0dc', '#3b97c6'];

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
