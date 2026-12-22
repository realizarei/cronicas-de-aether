import { Layer } from '../layer.mjs';

/** Camada que desenha tudo reduzido, sem borrar: as formas é que encolhem, não os pixels. */
export class ScaledLayer extends Layer {
  constructor(width, height, scale) {
    super(Math.round(width * scale), Math.round(height * scale));
    this.scale = scale;
  }

  /** As cores continuam recebendo as medidas do desenho original. */
  unscale(color) {
    if (typeof color !== 'function') return color;
    return (x, y, ...rest) => color(x / this.scale, y / this.scale, ...rest);
  }

  polygon(points, color) {
    const { scale } = this;
    return super.polygon(
      points.map(([x, y]) => [x * scale, y * scale]),
      this.unscale(color),
    );
  }

  ellipse(cx, cy, rx, ry, color) {
    const { scale } = this;
    return super.ellipse(cx * scale, cy * scale, rx * scale, ry * scale, this.unscale(color));
  }

  stroke(curve, widthAt, color) {
    const { scale } = this;
    return super.stroke(
      (t) => curve(t).map((value) => value * scale),
      (t) => Math.max(0.8, widthAt(t) * scale),
      color,
    );
  }

  /** Um ponto do desenho original. */
  dot(x, y, color) {
    return this.set(Math.round(x * this.scale), Math.round(y * this.scale), color);
  }
}

/** Retângulo nas medidas do desenho original. */
export function block(layer, x0, y0, x1, y1, color) {
  const { scale } = layer;
  for (let y = Math.round(y0 * scale); y < Math.round(y1 * scale); y++)
    for (
      let x = Math.round(x0 * scale);
      x < Math.max(Math.round(x1 * scale), Math.round(x0 * scale) + 1);
      x++
    )
      layer.set(x, y, typeof color === 'function' ? color(x / scale, y / scale) : color);
}
