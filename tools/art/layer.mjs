import { insidePolygon } from './noise.mjs';

const paint = (color, ...args) => (typeof color === 'function' ? color(...args) : color);

/** Camada de desenho: formas com sombreamento próprio, contornadas e coladas uma sobre a outra. */
export class Layer {
  /** `top` e `side` são a folga em volta, para o que passa um pouco da borda não sair cortado. */
  constructor(width, height, { top = 0, side = 0 } = {}) {
    this.width = width;
    this.height = height;
    this.top = top;
    this.side = side;
    this.cells = new Map();
  }

  set(x, y, color) {
    const isInside = x >= -this.side && x < this.width + this.side && y >= -this.top;
    if (color && isInside && y < this.height) this.cells.set(this.keyOf(x, y), color);
    return this;
  }

  has(x, y) {
    return x >= -this.side && x < this.width + this.side && this.cells.has(this.keyOf(x, y));
  }

  /** Largura e altura com a folga. */
  get fullWidth() {
    return this.width + this.side * 2;
  }

  get fullHeight() {
    return this.height + this.top;
  }

  keyOf(x, y) {
    return (y + this.top) * this.fullWidth + x + this.side;
  }

  polygon(points, color) {
    const ys = points.map((point) => point[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      for (let x = -this.side; x < this.width + this.side; x++) {
        if (insidePolygon(points, x + 0.5, y + 0.5)) this.set(x, y, paint(color, x, y));
      }
    }
    return this;
  }

  /** A função de cor recebe também a posição relativa, de -1 a 1 em cada eixo. */
  ellipse(cx, cy, rx, ry, color) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x + 0.5 - cx) / rx;
        const v = (y + 0.5 - cy) / ry;
        if (u * u + v * v <= 1) this.set(x, y, paint(color, x, y, u, v));
      }
    }
    return this;
  }

  /** Traço ao longo de uma curva. A cor recebe `t` (0 a 1 no comprimento) e `side` (-1 a 1 na largura). */
  stroke(curve, widthAt, color) {
    const samples = Array.from({ length: 73 }, (_, i) => ({
      t: i / 72,
      p: curve(i / 72),
      w: widthAt(i / 72),
    }));
    const reach = Math.max(...samples.map((sample) => sample.w)) + 1;
    const xs = samples.map((sample) => sample.p[0]);
    const ys = samples.map((sample) => sample.p[1]);
    for (let y = Math.floor(Math.min(...ys) - reach); y <= Math.max(...ys) + reach; y++) {
      for (let x = Math.floor(Math.min(...xs) - reach); x <= Math.max(...xs) + reach; x++) {
        let best = null;
        for (let i = 0; i < samples.length; i++) {
          const { p, w } = samples[i];
          const ratio = Math.hypot(x + 0.5 - p[0], y + 0.5 - p[1]) / Math.max(w, 0.01);
          if (ratio <= 1 && (!best || ratio < best.ratio)) best = { ratio, i };
        }
        if (!best) continue;
        const { t, p } = samples[best.i];
        const next = samples[Math.min(72, best.i + 1)].p;
        const previous = samples[Math.max(0, best.i - 1)].p;
        const cross =
          (next[0] - previous[0]) * (y + 0.5 - p[1]) - (next[1] - previous[1]) * (x + 0.5 - p[0]);
        this.set(x, y, paint(color, t, best.ratio * Math.sign(cross), x, y));
      }
    }
    return this;
  }

  outline(color) {
    const edge = [];
    for (const index of this.cells.keys()) {
      const x = (index % this.fullWidth) - this.side;
      const y = Math.floor(index / this.fullWidth) - this.top;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        if (!this.has(x + dx, y + dy)) edge.push([x + dx, y + dy]);
    }
    for (const [x, y] of edge) this.set(x, y, paint(color, x, y));
    return this;
  }

  drawTo(canvas, offsetX = 0, offsetY = 0) {
    for (const [index, color] of this.cells) {
      canvas.set(
        (index % this.fullWidth) + offsetX,
        Math.floor(index / this.fullWidth) + offsetY,
        color,
      );
    }
  }
}

/** Curva de Bézier cúbica. */
export const bezier = (a, b, c, d) => (t) => {
  const s = 1 - t;
  return [0, 1].map(
    (i) => s ** 3 * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t ** 3 * d[i],
  );
};
