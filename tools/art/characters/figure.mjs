// Pequeno "torno" em pixel art: as peças são descritas no espaço do corpo e giram nas 8 direções.
export const SIZE = 40;
const CENTER = SIZE / 2;
const TAU = Math.PI * 2;
const INK = '#1a1033';

const wrap = (angle) => angle - TAU * Math.round(angle / TAU);

/** Tom do degradê [claro, médio, sombra, escuro] para uma luz de -1 a 1. */
export const tone = (ramp, lit) => ramp[lit > 0.3 ? 0 : lit > -0.25 ? 1 : lit > -0.7 ? 2 : 3];

export class Figure {
  constructor(yaw) {
    this.yaw = yaw;
    this.sin = Math.sin(yaw);
    this.cos = Math.cos(yaw);
    this.pixels = new Map();
  }

  /** Corpo (x para o lado, z para a frente) → tela (x) e profundidade (z). */
  project(x, z) {
    return { x: CENTER + x * this.cos + z * this.sin, z: z * this.cos - x * this.sin };
  }

  put(x, y, z, color, group) {
    if (!color || x < 0 || y < 0 || x >= SIZE || y >= SIZE) return;
    const index = y * SIZE + x;
    const current = this.pixels.get(index);
    if (!current || z >= current.z) this.pixels.set(index, { z, color, group });
  }

  /**
   * Sólido de revolução entre `top` e `bottom`. `half(k)` dá a meia largura, com k de 0 a 1 na altura.
   * `paint(az, y, lit)` recebe o ângulo no corpo (0 é a frente) e pode devolver null para furar a peça.
   */
  solid({ top, bottom, half, flat = 1, at = () => [0, 0], group, paint }) {
    const from = Math.round(top);
    const to = Math.round(bottom);
    for (let y = from; y < to; y++) {
      const k = (y + 0.5 - from) / (to - from);
      const rx = half(k);
      if (rx <= 0) continue;
      const rz = rx * flat;
      const [ox, oz] = at(k);
      const center = this.project(ox, oz);
      const width = Math.max(0.5, Math.hypot(rx * this.cos, rz * this.sin));
      const depth = Math.hypot(rx * this.sin, rz * this.cos);
      for (let x = Math.floor(center.x - width); x <= center.x + width; x++) {
        const u = (x + 0.5 - center.x) / width;
        if (Math.abs(u) > 1) continue;
        const lit = -(u * 0.6 + (k * 2 - 1) * 0.55);
        const color = paint(wrap(Math.asin(u) - this.yaw), y, lit, k);
        this.put(x, y, center.z + depth * Math.sqrt(1 - u * u), color, group);
      }
    }
  }

  ball(x, y, z, radius, ramp, group, paint) {
    this.solid({
      top: y - radius,
      bottom: y + radius,
      half: (k) => radius * Math.sqrt(1 - (k * 2 - 1) ** 2) + 0.15,
      at: () => [x, z],
      group,
      paint: paint ?? ((_az, _y, lit) => tone(ramp, lit)),
    });
  }

  /** Ponto solto no espaço do corpo; serve para asas, penas e outras peças finas. */
  dot(x, y, z, color, group) {
    const point = this.project(x, z);
    this.put(Math.floor(point.x), Math.floor(y), point.z, color, group);
  }

  /** Traço entre pontos do corpo, com espessura em pixels. */
  line(points, color, group, thick = 1) {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]];
      for (let s = 0; s <= 24; s++) {
        const p = a.map((value, axis) => value + ((b[axis] - value) * s) / 24);
        const k = (i - 1 + s / 24) / (points.length - 1);
        const paint = typeof color === 'function' ? color(k) : color;
        const size = typeof thick === 'function' ? thick(k) : thick;
        const at = this.project(p[0], p[2]);
        for (let dx = 0; dx < size; dx++)
          for (let dy = 0; dy < size; dy++)
            this.put(
              Math.floor(at.x - size / 2 + dx + 0.5),
              Math.floor(p[1] - size / 2 + dy + 0.5),
              at.z,
              paint,
              group,
            );
      }
    }
  }

  /** Detalhe pintado sobre uma peça já visível, sem vazar para as outras. */
  decal(x, y, group, color) {
    const pixel = this.pixels.get(y * SIZE + x);
    if (pixel?.group === group) pixel.color = color;
  }

  /** Escurece onde uma peça passa na frente da outra e contorna a silhueta. */
  finish(shadeOf) {
    const shaded = [];
    for (const [index, pixel] of this.pixels) {
      const x = index % SIZE;
      for (const [step, valid] of [
        [-1, x > 0],
        [1, x < SIZE - 1],
        [-SIZE, true],
      ]) {
        const other = valid && this.pixels.get(index + step);
        if (other && other.group !== pixel.group && other.z - pixel.z > 1.6) {
          shaded.push([pixel, shadeOf(pixel.color)]);
          break;
        }
      }
    }
    for (const [pixel, color] of shaded) pixel.color = color;
    const edge = new Set();
    for (const index of this.pixels.keys()) {
      const x = index % SIZE;
      if (x > 0 && !this.pixels.has(index - 1)) edge.add(index - 1);
      if (x < SIZE - 1 && !this.pixels.has(index + 1)) edge.add(index + 1);
      for (const step of [-SIZE, SIZE]) {
        const next = index + step;
        if (next >= 0 && next < SIZE * SIZE && !this.pixels.has(next)) edge.add(next);
      }
    }
    for (const index of edge) this.pixels.set(index, { z: 0, color: INK, group: 'ink' });
  }
}

const cache = new Map();
/** Versão mais escura e arroxeada de uma cor, para sombras entre peças. */
export function darker(hex) {
  let result = cache.get(hex);
  if (!result) {
    const value = Number.parseInt(hex.slice(1), 16);
    const mix = (shift, cool) => Math.round(((value >> shift) & 255) * 0.62 + cool * 0.12);
    result = `#${[mix(16, 40), mix(8, 20), mix(0, 110)].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
    cache.set(hex, result);
  }
  return result;
}
