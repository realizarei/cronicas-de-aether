import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { INK } from '../world/palette.mjs';
import { COPPER, EMBER } from './palette.mjs';

export const GRINDER = { width: 236, height: 190, frames: 6 };
/** Ferro velho, que já esqueceu a cor que tinha. */
const RUST = ['#d9b28c', '#a3705a', '#74494a', '#4f3341', '#352437', '#211728'];
const STEEL = ['#f2f4ff', '#b0b6cc', '#747a98', '#4a4d6c', '#2e2f4a', '#1b1a30'];
const pick = (ramp, light) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];

/**
 * A Forja Viva, vista de frente: uma boca de moer pedra com três coroas de dentes.
 * 0-3 correndo, 4 segurada, 5 desligada.
 */
function draw(layer, frame) {
  const [cx, cy] = [118, 104];
  const isOff = frame === 5;
  const isStuck = frame === 4;
  const spin = isOff ? 0.3 : frame * 0.41;
  const bob = frame % 2 && !isOff && !isStuck ? 2 : 0;
  const rust = (x, y, base) =>
    pick(
      RUST,
      base + (fractalNoise(x / 6, y / 7) - 0.5) * 2.6 + (fractalNoise(x / 2, y / 2) > 0.74 ? 1 : 0),
    );
  // Fumaça vira chaminé: quatro canos tortos por trás.
  for (const [x, h, bend] of [
    [-74, 66, -14],
    [-34, 88, -4],
    [30, 92, 6],
    [72, 70, 15],
  ]) {
    layer.stroke(
      bezier([cx + x, 84], [cx + x, 60], [cx + x + bend, 40], [cx + x + bend, 96 - h]),
      () => 9,
      (t, u, px, py) => rust(px, py, 2 + u * 1.7 + (Math.floor(t * 12) % 4 === 0 ? 1.2 : 0)),
    );
    layer.ellipse(cx + x + bend, 97 - h, 10, 4, isOff ? RUST[5] : EMBER[4]);
    if (!isOff) layer.ellipse(cx + x + bend, 97 - h, 6, 2.4, EMBER[2]);
  }
  // Pernas de garra, cravadas na pedra dos dois lados.
  for (const side of [-1, 1])
    for (const [y, out, lift] of [
      [92, 106, frame % 4 === 1 ? 8 : 0],
      [128, 110, frame % 4 === 3 ? 8 : 0],
      [152, 92, frame % 4 === 2 ? 7 : 0],
    ]) {
      const foot = [cx + side * out, Math.min(184, y + 30 - lift)];
      layer.stroke(
        bezier([cx + side * 62, y], [cx + side * 88, y - 24], [cx + side * out, y - 14], foot),
        (t) => 9 - t * 6,
        (t, u, px, py) => rust(px, py, 1.8 + u * 1.6 + (Math.abs(t - 0.5) < 0.05 ? 1.4 : 0)),
      );
    }
  // Carcaça.
  layer.ellipse(cx, cy + bob, 88, 78, (x, y, u, v) => {
    const plate = Math.abs(Math.sin(Math.atan2(v, u) * 5)) < 0.05 ? 1.5 : 0;
    const rivet = Math.abs(Math.hypot(u, v) - 0.93) < 0.02 && (x * 3 + y * 5) % 11 < 4;
    return rivet ? RUST[0] : rust(x, y, 1.8 + u * 0.9 + v * 1.3 + plate);
  });
  // A goela.
  layer.ellipse(cx, cy + 6 + bob, 70, 62, INK);
  layer.ellipse(cx, cy + 6 + bob, 66, 58, (x, y, u, v) => {
    const heat = Math.hypot(u, v) * 3.4 + (fractalNoise(x / 6 + frame * 5, y / 6) - 0.5) * 2;
    return isOff ? pick(['#2a1c30', '#1d1428', '#120d1c'], heat) : pick(EMBER, 1.2 + heat * 1.35);
  });
  // Três coroas de dentes, cada uma para um lado.
  for (const [radius, count, long, turn] of [
    [60, 17, 21, 1],
    [41, 12, 17, -1.4],
    [23, 8, 13, 1.9],
  ])
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + spin * turn;
      const at = (r, off) => [
        cx + Math.cos(a + off) * r,
        cy + 6 + bob + Math.sin(a + off) * r * 0.88,
      ];
      const lean = 0.16 * Math.sign(turn);
      layer.polygon(
        [
          at(radius + 6, -2.4 / radius - 0.05),
          at(radius + 6, 5.4 / radius),
          at(radius - long, lean),
        ],
        (x, y) => {
          if (fractalNoise(x / 3, y / 3) > 0.66) return RUST[2];
          return pick(
            STEEL,
            1 + Math.sin(a) * 1.3 + ((x + y) % 5 === 0 ? 0.8 : 0) + (isOff ? 1.6 : 0),
          );
        },
      );
    }
  // Olhos: cinco faróis, nenhum do mesmo tamanho.
  for (const [x, y, r] of [
    [-52, 42, 11],
    [-22, 32, 7],
    [6, 29, 9],
    [34, 34, 6],
    [58, 46, 10],
  ]) {
    layer.ellipse(cx + x, y + bob, r + 3, r + 3, (_x, _y, u, v) => pick(COPPER, 1.8 + u + v));
    layer.ellipse(cx + x, y + bob, r, r, (_x, _y, u, v) => {
      if (isOff) return pick(STEEL, 4 + u * 0.7);
      return pick(
        isStuck ? ['#ffffff', '#ff9a7a', '#e0502e', '#96303a'] : EMBER,
        Math.hypot(u, v) * 3,
      );
    });
    if (!isOff) layer.ellipse(cx + x, y + bob, r * 0.24 + 0.6, r * 0.62, INK);
  }
  // Correntes que ela arrastou de algum lugar.
  for (const [x, long] of [
    [-66, 44],
    [70, 52],
  ])
    for (let i = 0; i < long; i += 5)
      layer.ellipse(
        cx + x + Math.sin(i / 9 + frame) * 3,
        122 + i,
        i % 10 ? 1.6 : 2.8,
        2.6,
        STEEL[i % 10 ? 3 : 2],
      );
}

export function drawGrinder() {
  const { width, height, frames } = GRINDER;
  const canvas = new Canvas(width * frames, height);
  for (let frame = 0; frame < frames; frame++) {
    const layer = new Layer(width, height);
    draw(layer, frame);
    layer.outline(INK).drawTo(canvas, frame * width);
  }
  return canvas;
}

/** O botão de desligar: grande, vermelho e longe demais. */
export function drawButton(isPressed) {
  const layer = new Layer(40, 52);
  for (let y = 18; y < 50; y++)
    for (let x = 6; x < 34; x++)
      layer.set(x, y, pick(RUST, 1.8 + (x - 20) / 12 + (fractalNoise(x / 4, y / 5) - 0.5) * 2));
  for (let x = 6; x < 34; x++)
    for (const y of [20, 21, 46, 47]) layer.set(x, y, (x + y) % 8 < 4 ? '#ffd05a' : INK);
  layer.ellipse(20, 33, 10, 9, COPPER[2]);
  layer.ellipse(20, isPressed ? 33 : 30, 8, 7, (_x, _y, u, v) =>
    pick(
      isPressed ? ['#8a4040', '#5e2a36', '#3e1c2a'] : ['#ffb0a0', '#f0503c', '#a82a34'],
      0.9 + u + v,
    ),
  );
  const canvas = new Canvas(40, 52);
  layer.outline(INK).drawTo(canvas);
  return canvas;
}
