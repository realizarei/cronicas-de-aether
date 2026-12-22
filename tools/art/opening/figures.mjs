import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';

export const INK = '#0c0a24';
const CLOAK = ['#6f8fd0', '#46619f', '#2f4279', '#222f5c', '#181f42'];
const RIM = ['#f2ffff', '#a6f4ee', '#5fc6dc'];
const SCARF = ['#ffb08a', '#e8605a', '#b03a55', '#742848'];
const LEATHER = ['#c08a5c', '#8b5b42', '#5d3b3a', '#3c2630'];
const PAPER = ['#fff3d0', '#e6cc9c', '#b8966e'];
const HAIR = ['#a97ac8', '#74509c', '#50366f', '#36244e'];
const DRESS = ['#ffd9a0', '#f0a062', '#c06a4e', '#7f4148'];
const FIRE = ['#fffbe0', '#ffe27a', '#ffab45', '#c9603a'];

const pick = (ramp, light) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(light)))];

/** Desenha numa folha de quadros. `draw` recebe a camada, a escala e o quadro. */
export function sheet(width, height, frames, scale, draw) {
  const [w, h] = [Math.round(width * scale), Math.round(height * scale)];
  const canvas = new Canvas(w * frames, h);
  for (let frame = 0; frame < frames; frame++) {
    const layer = new Layer(w, h);
    draw(layer, scale, frame);
    layer.outline(INK).drawTo(canvas, frame * w);
  }
  return canvas;
}

/**
 * O Viajante. De capuz, capa e luvas: nada mostra o rosto, a raça ou a cor da pele.
 * Quadros 0 a 5: andando de costas. 6: parado, virando a cabeça. 7: acenando.
 */
export function traveler(layer, s, frame) {
  const still = frame > 5;
  const phase = still ? 0.6 : (frame / 6) * Math.PI * 2;
  const bob = still ? 0 : Math.abs(Math.sin(phase)) * 1.6;
  const cx = 44;
  const at = (x, y) => [x * s, (y - bob) * s];
  const wide = (value) => value * s;
  // Cachecol ao vento, atrás de tudo.
  for (const [lag, drop, thick] of [
    [0.7, 5, 4.2],
    [0, 0, 5],
  ])
    layer.stroke(
      bezier(
        at(cx + 2, 32),
        at(cx + 18, 26 + drop),
        at(cx + 24, 40 + drop + Math.sin(phase + lag) * 6),
        at(cx + 42, 30 + drop * 1.6 + Math.cos(phase + lag) * 6),
      ),
      (t) => wide(thick * (1 - t * 0.35)),
      (t, side) => pick(SCARF, 1.2 + side * 1.1 + (t > 0.9 ? 1 : 0) + lag),
    );
  // Botas.
  for (const side of [-1, 1]) {
    const lift = still ? 0 : Math.max(0, Math.sin(phase) * side) * 5;
    layer.stroke(
      bezier(
        at(cx + side * 7, 92),
        at(cx + side * 7, 98),
        at(cx + side * 7, 102 - lift),
        at(cx + side * 7.5, 107 - lift),
      ),
      () => wide(4.4),
      (_t, u) => pick(LEATHER, 2 + u),
    );
  }
  // Capa: abre para baixo, com dobras que correm no vento.
  const top = 34;
  const hem = 100;
  for (let y = Math.floor((top - bob) * s); y < (hem + 4) * s; y++) {
    const v = y / s + bob;
    const k = (v - top) / (hem - top);
    if (k < 0) continue;
    const sway = Math.sin(phase + k * 3) * 2.4 * k + k * k * 5;
    const half = 12 + k ** 0.8 * 13 + Math.sin(phase * 1 + k * 5) * k * 1.6;
    for (let x = Math.floor((cx + sway - half) * s); x < (cx + sway + half) * s; x++) {
      const u = (x / s - cx - sway) / half;
      const edge = hem + Math.sin(u * 9 + phase) * 2.2 - Math.abs(u) * 3;
      if (v > edge) continue;
      const fold = Math.sin(u * 8.5 + k * 1.4 + phase * 0.5) * 0.9 * (0.3 + k);
      const patch = Math.hypot((u - 0.34) * 2.6, (k - 0.72) * 6) < 0.7;
      const rim = Math.abs(u) > 1 - 1.5 / half ? RIM[u < 0 ? 1 : 2] : null;
      layer.set(
        x,
        y,
        rim ?? (patch ? LEATHER[(x + y) % 5 === 0 ? 0 : 1] : pick(CLOAK, 2.1 + fold + k * 0.6)),
      );
    }
  }
  // Bolsa, com o mapa enrolado saindo dela.
  layer.stroke(
    bezier(at(cx + 9, 35), at(cx + 2, 48), at(cx - 6, 58), at(cx - 13, 66)),
    () => wide(1.7),
    (_t, u) => pick(LEATHER, 1.6 + u),
  );
  layer.stroke(
    (t) => at(cx - 25 + t * 15, 50 + t * 17),
    () => wide(3.4),
    (t, u) => (t < 0.07 ? PAPER[2] : pick(PAPER, 0.8 + u)),
  );
  layer.polygon([at(cx - 22, 63), at(cx - 6, 63), at(cx - 7, 78), at(cx - 21, 78)], (x) =>
    pick(LEATHER, 0.8 + (x / s - cx + 22) / 8),
  );
  layer.polygon([at(cx - 22, 62), at(cx - 6, 62), at(cx - 14, 71)], LEATHER[1]);
  // Braço acenando, com luva.
  if (frame === 7) {
    layer.stroke(
      bezier(at(cx + 11, 42), at(cx + 24, 40), at(cx + 27, 26), at(cx + 25, 15)),
      (t) => wide(5.4 - t * 1.4),
      (_t, u) => pick(CLOAK, 1.8 + u),
    );
    layer.ellipse(...at(cx + 25, 10), wide(4.2), wide(4.8), (_x, _y, u, v) =>
      pick(LEATHER, 1.2 + u + v * 0.5),
    );
    for (const dx of [-3, 0, 3])
      layer.stroke(
        (t) => at(cx + 25 + dx * (1 + t * 0.4), 7 - t * 6),
        () => wide(1.25),
        LEATHER[1],
      );
  }
  // Ombreira da capa.
  layer.ellipse(...at(cx + 0.5, 42), wide(17), wide(10), (_x, y, u, v) => {
    if (y / s + bob > 47 + Math.cos(u * 6) * 2) return null;
    if (Math.abs(u) > 0.9) return RIM[u < 0 ? 1 : 2];
    return pick(CLOAK, 1 + u * 0.9 + v * 0.8);
  });
  // Capuz. Ao virar, só se vê a sombra lá dentro.
  const turn = still ? 3 : 0;
  layer.stroke(
    bezier(at(cx - 1, 9), at(cx + 9, 3), at(cx + 17, 9), at(cx + 15, 22)),
    (t) => wide(6.4 * (1 - t) + 1.2),
    (_t, side) => (side < -0.7 ? RIM[2] : pick(CLOAK, 1.6 + side)),
  );
  layer.ellipse(...at(cx + turn * 0.4, 23), wide(12.4), wide(17), (_x, _y, u, v) => {
    const r = Math.hypot(u, v);
    if (r > 0.89) return RIM[u < 0 ? 1 : 2];
    const seam = Math.abs(u - 0.1 + v * 0.12) < 0.07;
    return pick(
      CLOAK,
      1.5 + u * 0.9 + v * 0.7 + (seam ? 1 : 0) + (v > 0.45 ? Math.sin(u * 9) * 0.5 : 0),
    );
  });
  if (still) layer.ellipse(...at(cx + 10, 23), wide(4), wide(9), INK);
  // Volta do cachecol no pescoço.
  layer.ellipse(...at(cx, 35), wide(13.5), wide(5), (_x, _y, u, v) =>
    pick(SCARF, 1.2 + u * 0.8 + v),
  );
}

/** A menina que ficou, de costas, com uma lanterna. Quadros: 0 e 1 parada, 2 na ponta dos pés. */
export function girl(layer, s, frame) {
  const tip = frame === 2 ? 3 : 0;
  const sway = frame === 1 ? 1 : 0;
  const at = (x, y) => [x * s, (y - tip) * s];
  const wide = (value) => value * s;
  for (const x of [20, 28])
    layer.stroke(
      (t) => at(x, 60 + t * (12 + tip)),
      () => wide(2.2),
      (_t, u) => pick(LEATHER, 2 + u),
    );
  for (let y = Math.floor((34 - tip) * s); y < (64 - tip) * s; y++) {
    const k = (y / s + tip - 34) / 30;
    const half = 7 + k * 10;
    for (let x = Math.floor((24 + sway * k - half) * s); x < (24 + sway * k + half) * s; x++) {
      const u = (x / s - 24 - sway * k) / half;
      const lit = u > 0.55 ? -1.1 : 0;
      layer.set(
        x,
        y,
        k > 0.88 ? PAPER[1] : pick(DRESS, 1.7 + Math.sin(u * 7 + sway) * 0.8 + k * 0.4 + lit),
      );
    }
  }
  // Braço erguido com a lanterna.
  layer.stroke(
    bezier(at(30, 38), at(37, 40), at(41, 36), at(43, 29)),
    () => wide(2.8),
    (_t, u) => pick(DRESS, 1.2 + u),
  );
  layer.stroke(
    (t) => at(43, 29 + t * 4),
    () => wide(0.8),
    LEATHER[2],
  );
  layer.ellipse(...at(43.5, 39), wide(5), wide(6), (_x, _y, u, v) =>
    pick(FIRE, Math.hypot(u, v) * 2.3),
  );
  for (const y of [33, 45]) layer.ellipse(...at(43.5, y), wide(4), wide(1.4), LEATHER[1]);
  // Cabelo com duas tranças, iluminado pela lanterna.
  layer.ellipse(...at(24, 21), wide(12), wide(12.5), (x, y, u, v) =>
    pick(
      HAIR,
      1.6 -
        u * 0.9 +
        v * 0.5 +
        (fractalNoise(x / (2 * s), y / (9 * s)) - 0.5) * 1.6 +
        (Math.abs(u) < 0.05 ? 1 : 0),
    ),
  );
  for (const side of [-1, 1]) {
    layer.stroke(
      bezier(
        at(24 + side * 9, 26),
        at(24 + side * 13, 33),
        at(24 + side * 11, 40),
        at(24 + side * 12 + sway, 49),
      ),
      (t) => wide(3.6 - t * 1.4),
      (t, u) => pick(HAIR, 1.5 + u - side * 0.5 + (Math.floor(t * 9) % 2 ? 0.8 : 0)),
    );
    layer.ellipse(...at(24 + side * 12 + sway, 50), wide(2.8), wide(2), SCARF[1]);
  }
}
