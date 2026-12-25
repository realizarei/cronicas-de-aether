// Pequeno "torno" em pixel art: as peças são descritas no espaço do corpo e giram nas 8 direções.
//
// As peças são descritas numa grade de 40 unidades de altura, com a cabeça de 11 a 25 e os pés em 39.
// `row` leva essa grade aos pixels do quadro: as pernas esticam mais que a cabeça, e a figura fica esguia.
export const SIZE = 56;
const CENTER = SIZE / 2;
const TAU = Math.PI * 2;
const INK = '#1a1033';
const WIDE = 1.2;
const NECK = 25;
const HIP = 32;
const FEET = 39;
const SCALE = { head: 1.2, torso: 1.3, legs: 1.8 };
const FLOOR = SIZE - 1;
const HIP_PIXEL = FLOOR - (FEET - HIP) * SCALE.legs;
const NECK_PIXEL = HIP_PIXEL - (HIP - NECK) * SCALE.torso;

/** Altura na grade → linha do quadro. */
export const row = (y) => {
  if (y > HIP) return HIP_PIXEL + (y - HIP) * SCALE.legs;
  return NECK_PIXEL + (y - NECK) * (y > NECK ? SCALE.torso : SCALE.head);
};

const wrap = (angle) => angle - TAU * Math.round(angle / TAU);

/** Tom do degradê [claro, médio, sombra, escuro] para uma luz de -1 a 1. */
export const tone = (ramp, lit) => ramp[lit > 0.34 ? 0 : lit > -0.22 ? 1 : lit > -0.68 ? 2 : 3];

export class Figure {
  /** Altura em que uma peça rígida, como a arma, está presa: dali ela não estica com o corpo. */
  anchor = null;

  constructor(yaw) {
    this.turn(yaw);
    this.pixels = new Map();
  }

  /** Vira o torno. As peças seguintes saem para esse lado; as já desenhadas ficam. */
  turn(yaw) {
    this.yaw = yaw;
    this.sin = Math.sin(yaw);
    this.cos = Math.cos(yaw);
  }

  /** Refaz a figura perguntando, para cada pixel novo, de onde ele vem. */
  remap(from) {
    const next = new Map();
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        const [sx, sy] = from(x, y);
        if (sx < 0 || sy < 0 || sx >= SIZE || sy >= SIZE) continue;
        const pixel = this.pixels.get(sy * SIZE + sx);
        if (pixel) next.set(y * SIZE + x, { ...pixel });
      }
    this.pixels = next;
  }

  /** O corpo cai para a frente a partir dos pés: de lado, entorta; de frente, encurta. */
  bend(lean) {
    const side = lean * this.sin;
    const down = 1 - Math.max(-0.12, lean * this.cos) * 0.22;
    this.remap((x, y) => {
      const sy = Math.round(FLOOR - (FLOOR - y) / down);
      return [Math.round(x - side * (FLOOR - sy)), sy];
    });
  }

  /**
   * Uma cambalhota, em voltas. De lado o corpo gira na tela; de frente e de costas ele passa
   * de cabeça para baixo, mostrando o outro lado.
   */
  tumble(turns) {
    const rows = [...this.pixels.keys()].map((index) => Math.floor(index / SIZE));
    const middle = (Math.min(...rows) + FLOOR) / 2;
    const isSide = Math.abs(this.sin) > 0.5;
    const angle = turns * TAU * Math.sign(this.sin || 1);
    const [sin, cos] = [Math.round(Math.sin(angle)), Math.round(Math.cos(angle))];
    this.remap((x, y) => {
      const [dx, dy] = [x - CENTER, y - middle];
      if (isSide)
        return [Math.round(CENTER + dx * cos + dy * sin), Math.round(middle - dx * sin + dy * cos)];
      // No meio da volta só se vê o topo ou a sola: a bola fica mais baixa.
      const tall = cos === 0 ? 0.72 : cos;
      return [x, Math.round(middle + dy / tall)];
    });
    // A bola volta a encostar no chão.
    const low = Math.max(...[...this.pixels.keys()].map((index) => Math.floor(index / SIZE)));
    const gap = FLOOR - 1 - low;
    if (gap) this.remap((x, y) => [x, y - gap]);
  }

  /** Corpo (x para o lado, z para a frente) → tela (x) e profundidade (z). */
  project(x, z) {
    return {
      x: CENTER + (x * this.cos + z * this.sin) * WIDE,
      z: (z * this.cos - x * this.sin) * WIDE,
    };
  }

  row(y) {
    return this.anchor === null ? row(y) : row(this.anchor) + (y - this.anchor) * WIDE;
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
    const from = Math.round(this.row(top));
    const to = Math.round(this.row(bottom));
    for (let y = from; y < to; y++) {
      const k = (y + 0.5 - from) / (to - from);
      const rx = half(k) * WIDE;
      if (!(rx > 0)) continue;
      const rz = rx * flat;
      const [ox, oz] = at(k);
      const center = this.project(ox, oz);
      const width = Math.max(0.5, Math.hypot(rx * this.cos, rz * this.sin));
      const depth = Math.hypot(rx * this.sin, rz * this.cos);
      const unit = Math.floor(top + k * (bottom - top) + 0.001);
      for (let x = Math.floor(center.x - width); x <= center.x + width; x++) {
        const u = (x + 0.5 - center.x) / width;
        if (Math.abs(u) > 1) continue;
        const lit = -(u * 0.6 + (k * 2 - 1) * 0.55);
        const color = paint(wrap(Math.asin(u) - this.yaw), unit, lit, k);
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
    const [px, py] = [Math.floor(point.x), Math.floor(this.row(y))];
    this.put(px, py, point.z, color, group);
    // Preenche o vão que a escala abre entre dois pontos vizinhos.
    this.put(px + 1, py, point.z - 0.01, color, group);
    this.put(px, py + 1, point.z - 0.01, color, group);
  }

  /** Traço entre pontos do corpo, com espessura em pixels. */
  line(points, color, group, thick = 1) {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]];
      for (let s = 0; s <= 40; s++) {
        const p = a.map((value, axis) => value + ((b[axis] - value) * s) / 40);
        const k = (i - 1 + s / 40) / (points.length - 1);
        const paint = typeof color === 'function' ? color(k) : color;
        const size = Math.max(
          1,
          Math.round((typeof thick === 'function' ? thick(k) : thick) * WIDE),
        );
        const at = this.project(p[0], p[2]);
        for (let dx = 0; dx < size; dx++)
          for (let dy = 0; dy < size; dy++)
            this.put(
              Math.floor(at.x - size / 2 + dx + 0.5),
              Math.floor(this.row(p[1]) - size / 2 + dy + 0.5),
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
        if (other && other.group !== pixel.group && other.z - pixel.z > 1.9) {
          shaded.push([pixel, shadeOf(pixel.color)]);
          break;
        }
      }
    }
    for (const [pixel, color] of shaded) pixel.color = color;
    // O contorno puxa a cor da peça vizinha: nada de linha preta igual em tudo.
    const edge = new Map();
    const touch = (index, color, isBelow) => {
      if (index < 0 || index >= SIZE * SIZE || this.pixels.has(index)) return;
      if (!edge.has(index) || isBelow) edge.set(index, isBelow ? INK : outlineOf(color));
    };
    for (const [index, { color }] of this.pixels) {
      const x = index % SIZE;
      if (x > 0) touch(index - 1, color);
      if (x < SIZE - 1) touch(index + 1, color);
      touch(index - SIZE, color);
      touch(index + SIZE, color, true);
    }
    for (const [index, color] of edge) this.pixels.set(index, { z: 0, color, group: 'ink' });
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

const inks = new Map();
function outlineOf(hex) {
  let result = inks.get(hex);
  if (!result) {
    const value = Number.parseInt(hex.slice(1), 16);
    const mix = (shift, ink) => Math.round(((value >> shift) & 255) * 0.24 + ink * 0.78);
    result = `#${[mix(16, 26), mix(8, 14), mix(0, 48)].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
    inks.set(hex, result);
  }
  return result;
}
