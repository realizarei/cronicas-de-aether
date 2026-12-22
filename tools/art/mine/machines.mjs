import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { pick } from '../roots/props.mjs';
import { INK } from '../world/palette.mjs';
import { COPPER, EMBER, IRON } from './palette.mjs';
import { box } from './props.mjs';

function sheet(width, height, frames, draw) {
  const canvas = new Canvas(width * frames, height);
  for (let frame = 0; frame < frames; frame++) {
    const layer = new Layer(width, height);
    draw(layer, frame);
    layer.outline(INK).drawTo(canvas, frame * width);
  }
  return canvas;
}
const metal =
  (ramp, x0, x1, base = 0.6) =>
  (x, y) =>
    pick(ramp, base + ((x - x0) / (x1 - x0)) * 2.6 + (fractalNoise(x / 5, y / 4) - 0.5));
const lamp = (layer, x, y, r, lit = true) =>
  layer.ellipse(x, y, r, r, (_x, _y, u, v) =>
    pick(lit ? EMBER : IRON, (lit ? 0.3 : 3) + Math.hypot(u, v) * 2.6),
  );

/** Um martelo de ferreiro que anda pulando na própria cabeça. 0-3 parado, 4-5 encolhendo, 6 no ar, 7 batendo, 8-11 desmontando. */
function marreta(layer, frame) {
  const dying = frame >= 8 ? (frame - 7) / 4 : 0;
  const squash = [0, 1, 2, 1, 4, 7, -4, 6][frame] ?? 2;
  const floor = 47;
  const top = floor - 20 + squash;
  const lean = dying * 14;
  // Cabo com uma mola.
  const handle = frame === 6 ? 24 : 21 - squash;
  for (let y = Math.max(1, top - handle); y < top; y++)
    for (let x = -3; x < 3; x++)
      layer.set(
        Math.round(24 + x + lean * ((top - y) / handle)),
        Math.round(y + dying * 14),
        pick(COPPER, 0.8 + (x + 3) * 0.4 + ((y >> 1) % 3 === 0 ? 1 : 0)),
      );
  layer.ellipse(24 + lean, Math.max(4, top - handle) + dying * 16, 5, 4, (_x, _y, u, v) =>
    pick(IRON, 1.2 + u + v),
  );
  box(
    layer,
    7 - Math.max(0, squash) / 2,
    Math.round(top + dying * 8),
    41 + Math.max(0, squash) / 2,
    floor,
    metal(IRON, 7, 41),
  );
  for (const x of [7, 36])
    box(layer, x, Math.round(top + dying * 8), x + 5, floor, metal(COPPER, x, x + 5));
  if (frame < 10) {
    const y = Math.round(top + 9 + dying * 6);
    for (const x of [18, 30]) lamp(layer, x, y, frame === 5 || frame === 6 ? 4 : 3.2, frame < 8);
    box(layer, 20, y + 5, 29, y + 7, frame < 8 ? EMBER[4] : INK);
    if (frame === 4 || frame === 5)
      for (const [x, d] of [
        [15, 1],
        [31, -1],
      ])
        for (let i = 0; i < 5; i++) layer.set(x + i, y - 5 + (d > 0 ? i >> 1 : 2 - (i >> 1)), INK);
  }
}

/** Lampião de mineiro que aprendeu a voar. 0-3 flutuando, 4-5 enchendo, 6-7 jogando, 8-11 apagando. */
function lampiao(layer, frame) {
  const dying = frame >= 8 ? (frame - 7) / 4 : 0;
  const bob = [0, -1, -2, -1, -2, -3, 1, 0][frame] ?? 0;
  const cy = 24 + bob + dying * 17;
  const swell = frame === 4 ? 1 : frame === 5 ? 2.4 : frame === 6 ? -1.5 : 0;
  layer.stroke(
    bezier([15, cy - 11], [14, cy - 22], [34, cy - 22], [33, cy - 11]),
    () => 1.3,
    IRON[1],
  );
  layer.ellipse(24, cy, 11 + swell, 12 + swell, (_x, _y, u, v) =>
    dying
      ? pick(IRON, 3 + dying * 2 + u)
      : pick(EMBER, Math.hypot(u, v) * (frame === 5 ? 2.2 : 3.6) + 0.2),
  );
  box(layer, 11, Math.round(cy - 13 - swell / 2), 37, Math.round(cy - 9), metal(COPPER, 11, 37));
  box(layer, 12, Math.round(cy + 9), 36, Math.round(cy + 14 + swell / 2), metal(COPPER, 12, 36));
  for (const x of [12, 35])
    box(layer, x, Math.round(cy - 9), x + 2, Math.round(cy + 9), IRON[x < 20 ? 1 : 3]);
  if (dying > 0.6) return;
  const y = Math.round(cy - 2);
  for (const x of [19, 27]) box(layer, x, y - (frame === 5 ? 0 : 1), x + 3, y + 3, INK);
  layer.ellipse(
    24.5,
    y + 6,
    frame === 6 ? 3.6 : frame >= 4 && frame < 6 ? 1.4 : 2.4,
    frame === 6 ? 3 : 1.2,
    INK,
  );
  // Asinhas de lata.
  for (const side of [-1, 1]) {
    const up = frame % 2 ? -5 : 3;
    layer.polygon(
      [
        [24 + side * 13, cy - 3],
        [24 + side * 22, cy - 4 + up],
        [24 + side * 20, cy + 3 + up],
        [24 + side * 13, cy + 5],
      ],
      (x) => pick(IRON, 1.2 + Math.abs(x - 24) / 12),
    );
  }
}

/** Forja Viva. 0-1 andando, 2 martelo no alto, 3 martelada, 4 puxando ar, 5 cuspindo, 6-7 broca, 8-9 tonta e aberta, 10 cansando, 11 apagada. */
export const FORGE_FRAME = { width: 152, height: 136, frames: 12 };
function forja(layer, frame) {
  const cx = 76;
  const off = frame === 11;
  const open = frame === 8 || frame === 9;
  const breath = frame === 4 ? 4 : frame === 5 ? -3 : 0;
  const bob = frame === 1 || frame === 7 || frame === 9 ? 1 : 0;
  // Esteiras.
  for (const side of [-1, 1]) {
    layer.ellipse(cx + side * 25, 122, 21, 10, (x, _y, u, v) =>
      Math.hypot(u, v) > 0.76
        ? pick(IRON, 2 + ((x + frame * 2) % 5 < 2 ? 2 : 0) + v)
        : pick(IRON, 4 + v),
    );
    for (const x of [-10, 0, 10])
      layer.ellipse(cx + side * 25 + x, 122, 4, 4, (_x, _y, u, v) => pick(COPPER, 1.4 + u + v));
  }
  // Chaminés.
  for (const [x, h] of [
    [-19, 22],
    [15, 30],
  ]) {
    box(layer, cx + x, 40 - h + bob, cx + x + 13, 52, metal(IRON, cx + x, cx + x + 13, 1));
    box(
      layer,
      cx + x - 2,
      38 - h + bob,
      cx + x + 15,
      43 - h + bob,
      metal(COPPER, cx + x - 2, cx + x + 15),
    );
  }
  // Barriga de ferro.
  layer.ellipse(cx, 80 + bob, 41 + breath, 41 + breath, (x, y, u, v) => {
    const seam = Math.abs(u) > 0.5 && Math.abs(u) < 0.535;
    const rivet = Math.abs(Math.abs(u) - 0.62) < 0.035 && y % 9 < 3;
    return rivet
      ? IRON[0]
      : pick(
          IRON,
          1.7 + u * 1.5 + v * 1.1 + (seam ? 1.2 : 0) + (fractalNoise(x / 6, y / 5) - 0.5) * 1.1,
        );
  });
  layer.ellipse(cx, 80 + bob, 41 + breath, 41 + breath, (_x, y, u) =>
    y > 63 + bob && y < 70 + bob ? pick(COPPER, 1.2 + u * 1.5 + (y > 67 + bob ? 0.8 : 0)) : null,
  );
  // Boca da fornalha.
  const [mw, mh] = frame === 5 ? [23, 18] : frame === 4 ? [15, 10] : open ? [27, 24] : [20, 13];
  const my = 94 + bob;
  layer.ellipse(cx, my, mw + 4, mh + 4, (_x, _y, u, v) => pick(COPPER, 1.4 + u + v));
  layer.ellipse(cx, my, mw, mh, (x, y, u, v) =>
    off
      ? '#1d1530'
      : pick(
          EMBER,
          (frame === 10 ? 3.4 : open || frame === 5 ? 0 : 1) +
            Math.hypot(u, v) * 2.6 +
            (fractalNoise(x / 4 + frame * 9, y / 4) - 0.5) * 2,
        ),
  );
  if (!open)
    for (const x of [-12, -4, 4, 12])
      if (frame !== 5) box(layer, cx + x - 1, my - mh, cx + x + 2, my + mh, IRON[off ? 4 : 3]);
  if (open)
    // Lá dentro, uma pedrinha viva que bate.
    layer.polygon(
      [
        [cx, my - 13],
        [cx + 9, my],
        [cx, my + 13],
        [cx - 9, my],
      ],
      (x) => (x < cx ? '#ffffff' : '#a6f4ee'),
    );
  // Olhos: dois mostradores.
  for (const side of [-1, 1]) {
    const [x, y] = [cx + side * 16, 53 + bob];
    layer.ellipse(x, y, 10, 10, (_x, _y, u, v) => pick(COPPER, 1.2 + u + v));
    layer.ellipse(x, y, 7, 7, (_x, _y, u, v) =>
      off ? IRON[5] : pick(EMBER, (frame === 10 ? 3 : 0.3) + Math.hypot(u, v) * 2.2),
    );
    if (off || frame === 10)
      box(layer, x - 8, y - 8, x + 8, off ? y + 3 : y - 1, metal(IRON, x - 8, x + 8, 1.4));
    else if (open)
      for (let i = -4; i <= 4; i++)
        layer
          .set(x + i, y + i, INK)
          .set(x + i, y - i, INK)
          .set(x + i + 1, y + i, INK)
          .set(x + i + 1, y - i, INK);
    else {
      layer.ellipse(x, y + 1, 2.4, 2.8, INK);
      for (let i = 0; i < 12; i++)
        for (let k = 0; k < 3; k++)
          layer.set(x - 6 + i, y - 9 + k + (side < 0 ? i >> 2 : (11 - i) >> 2), IRON[4]);
    }
  }
  // Braço do martelo, à esquerda.
  const hand =
    frame === 2
      ? [24, 24]
      : frame === 3
        ? [28, 112]
        : off || frame === 10
          ? [18, 112]
          : open
            ? [14, 104]
            : [20, 84 + bob * 2];
  const arm = (from, to) => {
    const mid = [(from[0] + to[0]) / 2 + (to[0] < cx ? -8 : 8), (from[1] + to[1]) / 2 - 4];
    layer.stroke(
      bezier(from, mid, mid, to),
      () => 5,
      (t, u) => pick(t * 9 - Math.floor(t * 9) < 0.35 ? COPPER : IRON, 1.6 + u * 1.5),
    );
  };
  arm([cx - 36, 72 + bob], hand);
  box(
    layer,
    hand[0] - 15,
    hand[1] - 10,
    hand[0] + 15,
    hand[1] + 11,
    metal(IRON, hand[0] - 15, hand[0] + 15),
  );
  for (const x of [-15, 10])
    box(
      layer,
      hand[0] + x,
      hand[1] - 11,
      hand[0] + x + 5,
      hand[1] + 12,
      metal(COPPER, hand[0] + x, hand[0] + x + 5),
    );
  // Braço da broca, à direita.
  const drilling = frame === 6 || frame === 7;
  const wrist = drilling
    ? [122, 84]
    : off || frame === 10
      ? [130, 100]
      : open
        ? [136, 92]
        : [130, 72 - bob * 2];
  arm([cx + 36, 72 + bob], wrist);
  const long = drilling ? 42 : 30;
  for (let i = 0; i < long; i++) {
    const half = 12 * (1 - i / long) + 0.5;
    for (let x = -Math.round(half); x <= half; x++) {
      const groove = (i + x * 0.6 + frame * 3 + 60) % 7 < 2;
      layer.set(
        Math.round(wrist[0] + x),
        wrist[1] + 4 + i,
        groove ? COPPER[3] : pick(IRON, 1.2 + (x / 12) * 2),
      );
    }
  }
  box(
    layer,
    wrist[0] - 14,
    wrist[1] - 5,
    wrist[0] + 14,
    wrist[1] + 5,
    metal(COPPER, wrist[0] - 14, wrist[0] + 14),
  );
}

export const MACHINES = {
  marreta: () => sheet(48, 52, 12, marreta),
  lampiao: () => sheet(48, 52, 12, lampiao),
  forja: () => sheet(FORGE_FRAME.width, FORGE_FRAME.height, FORGE_FRAME.frames, forja),
};
