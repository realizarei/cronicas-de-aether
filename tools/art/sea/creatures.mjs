import { bezier, Layer } from '../layer.mjs';
import { Canvas } from '../png.mjs';
import { pick } from '../roots/props.mjs';
import { INK } from '../world/palette.mjs';
import { GOLD, PINK, RED, SEA, TEAL, VIOLET } from './palette.mjs';

const [W, H] = [60, 52];
const FLOOR = 47;
const CX = W / 2;

export function sheet(width, height, frames, draw) {
  const canvas = new Canvas(width * frames, height);
  for (let frame = 0; frame < frames; frame++) {
    const layer = new Layer(width, height);
    draw(layer, frame);
    layer.outline(INK).drawTo(canvas, frame * width);
  }
  return canvas;
}

/** 0-3 andando de lado, 4-5 mirando, 6-7 correndo, 8-11 caindo, 12 enterrado. */
function siri(layer, frame) {
  if (frame === 12) {
    layer.ellipse(CX, FLOOR, 17, 5, (_x, _y, u) => pick(['#fff6dc', '#d9cfae', '#aebfa6'], 1 + u));
    for (const s of [-1, 1]) {
      layer.stroke(
        (t) => [CX + s * 5, FLOOR - 2 - t * 7],
        () => 1.2,
        RED[2],
      );
      layer.ellipse(CX + s * 5, FLOOR - 10, 2.6, 2.6, '#ffffff').set(CX + s * 5, FLOOR - 10, INK);
    }
    return;
  }
  const dying = frame >= 8 ? (frame - 7) / 4 : 0;
  const run = frame === 6 || frame === 7;
  const aim = frame === 4 || frame === 5;
  const bob = frame % 2;
  const cy = FLOOR - 13 + bob + dying * 6;
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const step = ((frame + i) % 2 ? 3 : -2) * (run ? 1.5 : 1);
      layer.stroke(
        bezier(
          [CX + s * 11, cy + 3],
          [CX + s * (17 + i * 2), cy - 2],
          [CX + s * (19 + i * 2), cy + 2],
          [CX + s * (17 + i * 3), FLOOR + step * 0.4 - i],
        ),
        () => 1.9,
        RED[2],
      );
    }
  const lift = aim ? 12 : run ? 2 : 5;
  for (const s of [-1, 1]) {
    const [x, y] = [CX + s * (19 - dying * 4), cy - lift + dying * 12];
    layer.stroke(
      bezier([CX + s * 11, cy - 1], [CX + s * 17, cy + 1], [x + s * 2, y + 8], [x, y + 3]),
      () => 2.6,
      RED[2],
    );
    layer.ellipse(x, y, 7.4, 6.4, (_x, _y, u, v) =>
      v < -0.1 && Math.abs(u) < (aim && bob ? 0.12 : 0.36) ? null : pick(RED, 0.8 + u + v),
    );
  }
  layer.ellipse(CX, cy, 16, 10.5 - dying * 4, (x, y, u, v) =>
    pick(
      RED,
      0.8 + u * 0.8 + v * 1.3 + (Math.hypot((x - CX) / 5, (y - cy + 3) / 3) < 1 ? -0.8 : 0),
    ),
  );
  for (const s of [-1, 1]) {
    layer.stroke(
      (t) => [CX + s * 5, cy - 8 - t * 6 * (1 - dying)],
      () => 1.4,
      RED[1],
    );
    layer.ellipse(CX + s * 5, cy - 15 + dying * 6, 3.4, 3.4, '#ffffff');
    if (dying)
      layer
        .set(CX + s * 5 - 1, Math.round(cy - 15 + dying * 6), INK)
        .set(CX + s * 5 + 1, Math.round(cy - 15 + dying * 6), INK);
    else layer.ellipse(CX + s * 5 + (aim ? 0 : 0.6), cy - 15, 1.5, 1.8, INK);
  }
  layer.stroke(
    bezier(
      [CX - 5, cy + 3],
      [CX - 2, cy + (aim ? 1 : 6)],
      [CX + 2, cy + (aim ? 1 : 6)],
      [CX + 5, cy + 3],
    ),
    () => 0.9,
    INK,
  );
}

/** 0-3 flutuando, 4-5 carregando, 6-7 choque, 8-11 caindo, 12 mole no chão. */
function medusa(layer, frame) {
  if (frame === 12) {
    layer.ellipse(CX, FLOOR - 3, 19, 6, (_x, _y, u, v) => pick(VIOLET, 0.8 + u + v));
    layer.ellipse(CX - 5, FLOOR - 5, 6, 2, VIOLET[0]);
    for (const s of [-1, 1])
      layer.stroke(
        (t) => [CX + s * 5 - 2 + t * 4, FLOOR - 2],
        () => 0.9,
        INK,
      );
    return;
  }
  const dying = frame >= 8 ? (frame - 7) / 4 : 0;
  const charge = frame === 4 || frame === 5;
  const zap = frame === 6 || frame === 7;
  const pulse = [0, 1.5, 2.5, 1.5, 4, 5, -3, -2][frame] ?? 0;
  const cy = 17 + [0, -1, -2, -1][frame % 4] + dying * 20;
  const ramp = zap
    ? ['#ffffff', '#fffbd0', '#ffe07a', '#f6b13f']
    : charge
      ? ['#ffffff', ...PINK.slice(0, 3)]
      : VIOLET;
  for (let i = -2; i <= 2; i++) {
    const sway = Math.sin(frame * 1.5 + i) * 3;
    layer.stroke(
      bezier(
        [CX + i * 5.5, cy + 6],
        [CX + i * 5.5 + sway, cy + 14],
        [CX + i * 5.5 - sway, cy + 20],
        [CX + i * 6 + sway, cy + 27 - Math.abs(i) * 2 - dying * 20],
      ),
      (t) => 2.4 - t * 1.4,
      (_t, u) => pick(ramp, 1 + u),
    );
  }
  layer.ellipse(CX, cy, 17 + pulse, 14 - pulse * 0.5, (x, _y, u, v) =>
    v > 0.45 + Math.sin(x * 0.9) * 0.12 ? null : pick(ramp, 0.8 + u * 0.9 + v * 1.4),
  );
  layer.ellipse(CX - 6, cy - 6, 4, 2.6, '#ffffff');
  for (const s of [-1, 1]) {
    if (dying)
      layer.stroke(
        (t) => [CX + s * 6 - 2 + t * 4, cy + 1],
        () => 0.9,
        INK,
      );
    else layer.ellipse(CX + s * 6, cy, 2.2, charge || zap ? 1.2 : 2.8, INK);
  }
  layer.ellipse(CX, cy + 4, charge ? 1.2 : 2.2, zap ? 2.4 : 1.2, INK);
}

/** Rosto de Maresia prendendo a respiração: 0 séria, 1 bochechuda, 2 vesga, 3 língua, 4 gargalhada. */
export const FACE = { width: 150, height: 140, frames: 5 };
function maresia(layer, frame) {
  const cx = 75;
  const puff = [0, 9, 5, 2, 0][frame];
  // Cabelo de onda.
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++)
      layer.stroke(
        bezier(
          [cx + s * 18, 24],
          [cx + s * (50 + i * 4), 20 + i * 8],
          [cx + s * (42 + i * 6), 70 + i * 8],
          [cx + s * (56 + i * 3), 98 + i * 10],
        ),
        (t) => 13 - t * 7,
        (t, u) => pick(SEA, 1 + u * 1.3 + i * 0.35 + (Math.sin(t * 16) > 0.7 ? -0.8 : 0)),
      );
  layer.ellipse(cx, 72, 38 + puff, 44, (_x, _y, u, v) =>
    pick(['#e8fff8', '#b4efe2', '#7ccfd0', '#4d9db4'], 0.7 + u * 0.9 + v * 0.8),
  );
  for (const s of [-1, 1])
    layer.ellipse(cx + s * (26 + puff * 0.7), 86, 11 + puff, 9 + puff * 0.8, (_x, _y, u, v) =>
      Math.hypot(u, v) < 0.7 && puff > 3
        ? '#ff9fbe'
        : pick(['#ffc4d6', '#b4efe2', '#7ccfd0'], Math.hypot(u, v) * 2),
    );
  layer.ellipse(cx, 32, 34, 17, (x, _y, u, v) =>
    pick(SEA, 0.8 + u + v + (Math.sin(x * 0.4) > 0.6 ? -0.6 : 0)),
  );
  layer.ellipse(cx, 18, 13, 11, (_x, _y, u, v) =>
    pick(PINK, 0.8 + v + (Math.abs(Math.sin(u * 6)) < 0.3 ? 1.4 : 0)),
  );
  for (const s of [-1, 1]) {
    const x = cx + s * 17;
    if (frame === 4)
      layer.stroke(bezier([x - 9, 68], [x - 4, 58], [x + 4, 58], [x + 9, 68]), () => 2.2, INK);
    else {
      layer.ellipse(x, 64, 10, frame === 3 && s > 0 ? 3 : 11, '#ffffff');
      const look = frame === 2 ? -s * 5 : 0;
      layer
        .ellipse(x + look, 65, 5, frame === 3 && s > 0 ? 2 : 6.4, TEAL[3])
        .ellipse(x + look, 65, 2.4, 3, INK);
      layer.set(x + look - 2, 62, '#ffffff');
    }
    const lift = frame === 3 ? s * 5 : frame === 1 ? -3 : 0;
    layer.stroke(
      bezier([x - 10, 49 + lift], [x - 3, 44 + lift], [x + 3, 44 + lift], [x + 10, 49 - lift]),
      () => 2,
      SEA[5],
    );
  }
  if (frame === 4) {
    layer.ellipse(cx, 94, 19, 14, (_x, y) => (y < 90 ? '#ffffff' : '#7a2a55'));
    layer.ellipse(cx, 103, 10, 5, PINK[1]);
    for (const s of [-1, 1]) layer.ellipse(cx + s * 32, 74, 3, 5, '#d6f4ff');
  } else if (frame === 3) {
    layer.ellipse(cx, 94, 12, 6, '#7a2a55');
    layer.ellipse(cx + 3, 102, 7, 11, (_x, _y, u) => PINK[Math.abs(u) < 0.14 ? 2 : 1]);
  } else layer.ellipse(cx, 95, frame ? 5 : 9, frame ? 4 : 2, PINK[3]);
  for (let i = 0; i < 5; i++)
    layer.ellipse(cx - 24 + i * 12, 36 + Math.abs(i - 2) * 2, 3, 3, GOLD[i % 2]);
}

export const SEA_CREATURES = {
  siri: () => sheet(W, H, 13, siri),
  medusa: () => sheet(W, H, 13, medusa),
  maresia: () => sheet(FACE.width, FACE.height, FACE.frames, maresia),
};
