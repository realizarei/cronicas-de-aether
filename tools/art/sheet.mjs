import { Layer } from './layer.mjs';
import { rampColor } from './noise.mjs';
import { Canvas } from './png.mjs';

/** Encolhe um desenho feito para outra medida: cada forma é refeita menor, sem borrar pixel. */
function shrink(layer, k) {
  const { polygon, ellipse, stroke, set } = layer;
  const back = (color) =>
    typeof color === 'function' ? (x, y, ...rest) => color(x / k, y / k, ...rest) : color;
  layer.polygon = (points, color) =>
    polygon.call(
      layer,
      points.map(([x, y]) => [x * k, y * k]),
      back(color),
    );
  layer.ellipse = (x, y, rx, ry, color) =>
    ellipse.call(layer, x * k, y * k, Math.max(0.8, rx * k), Math.max(0.8, ry * k), back(color));
  layer.stroke = (curve, widthAt, color) =>
    stroke.call(
      layer,
      (t) => curve(t).map((value) => value * k),
      (t) => Math.max(0.7, widthAt(t) * k),
      typeof color === 'function' ? (t, u, x, y) => color(t, u, x / k, y / k) : color,
    );
  // As formas já chegam na medida certa. Só o pixel solto precisa encolher aqui.
  layer.dot = (x, y, color) => set.call(layer, x * k, y * k, color);
}

/** Folha de quadros: desenha cada um numa camada, contorna e cola lado a lado. `drop` desce o desenho e `scale` o encolhe. */
export function sheet(width, height, frames, draw, line, drop = 0, scale = 1) {
  const canvas = new Canvas(width * frames, height);
  for (let frame = 0; frame < frames; frame++) {
    const layer = new Layer(width, height);
    // Os desenhos usam meias medidas; o pixel é sempre inteiro.
    const put = layer.set.bind(layer);
    layer.set = (x, y, color) => put(Math.round(x), Math.round(y) + drop, color);
    layer.dot = layer.set;
    if (scale !== 1) shrink(layer, scale);
    draw(layer, frame);
    layer.set = put;
    if (line) layer.outline(line);
    layer.drawTo(canvas, frame * width);
  }
  return canvas;
}

export const rect = (layer, x0, y0, x1, y1, color) =>
  layer.polygon(
    [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    color,
  );

/** Traço reto. */
export const line = (layer, [ax, ay], [bx, by], width, color) =>
  layer.stroke(
    (t) => [ax + (bx - ax) * t, ay + (by - ay) * t],
    typeof width === 'function' ? width : () => width,
    color,
  );

/** Pinta um retângulo direto na tela. A cor pode ser uma função que devolve nada. */
export const fill = (canvas, x0, y0, x1, y1, color) => {
  for (let y = Math.floor(y0); y < y1; y++)
    for (let x = Math.floor(x0); x < x1; x++) {
      const paint = typeof color === 'function' ? color(x, y) : color;
      if (paint) canvas.set(x, y, paint);
    }
};

/** Sombreado pontilhado para usar como cor de forma. */
export const shade = (ramp, light) => (x, y, u, v) =>
  rampColor(ramp, typeof light === 'function' ? light(x, y, u, v) : light, x, y);
