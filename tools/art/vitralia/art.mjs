import { mosaic } from '../cells.mjs';
import { bezier, Layer } from '../layer.mjs';
import { Canvas } from '../png.mjs';
import { pick } from '../roots/props.mjs';
import { DEEP, GLASS, LINE, ROSE, STAINS, VIOLET } from './palette.mjs';
import { relicario } from './relicario.mjs';

const WOOL = ['#f0e4d4', '#c9a9a6', '#96707a'];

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
const sheet = (width, height, frames, draw, line = LINE) => {
  const canvas = new Canvas(width * frames, height);
  for (let frame = 0; frame < frames; frame++) {
    const layer = new Layer(width, height);
    // Os desenhos usam meias medidas; o pixel é sempre inteiro.
    const put = layer.set.bind(layer);
    layer.set = (x, y, color) => put(Math.round(x), Math.round(y), color);
    draw(layer, frame);
    layer.outline(line).drawTo(canvas, frame * width);
  }
  return canvas;
};

/** 36x52 por quadro: fechada, aberta, rachada, quase quebrando. O vidro é vazio de verdade. */
function cases() {
  return sheet(36, 52, 4, (layer, frame) => {
    rect(layer, 2, 45, 34, 51, GLASS[3]);
    rect(layer, 3, 45, 33, 46, GLASS[0]);
    rect(layer, 4, 3, 32, 7, GLASS[2]);
    rect(layer, 8, 1, 28, 3, GLASS[1]);
    rect(layer, 4, 7, 6, 45, GLASS[1]);
    rect(layer, 30, 7, 32, 45, GLASS[3]);
    if (frame === 1) {
      // A porta aberta, de lado.
      layer.polygon(
        [
          [30, 8],
          [35, 11],
          [35, 48],
          [30, 45],
        ],
        (x, y) => ((x + y) % 7 < 2 ? GLASS[0] : (x + y) % 2 ? GLASS[2] : null),
      );
      return;
    }
    for (let i = 0; i < 9; i++) {
      layer.set(8 + i, 20 - i, GLASS[0]);
      if (i < 5) layer.set(9 + i, 24 - i, GLASS[0]);
      layer.set(20 + i, 42 - i, GLASS[1]);
    }
    rect(layer, 24, 26, 26, 30, GLASS[0]);
    if (frame >= 2)
      for (let i = 0; i < 14; i++) {
        layer.set(18 + (i % 4) - i / 3, 22 + i, GLASS[0]);
        layer.set(18 + i / 2, 24 + (i % 3), GLASS[0]);
      }
    if (frame === 3)
      for (let i = 0; i < 16; i++) {
        layer.set(12 + i, 34 + ((i * 3) % 5), GLASS[0]);
        layer.set(22 - (i % 3), 8 + i, GLASS[0]);
      }
  });
}

/** Casa de vidro gótica: telhado de vitral, paredes que deixam ver quem mora ali. */
const house = (seed) => () =>
  sheet(92, 124, 1, (layer) => {
    const roof = STAINS[seed % 3];
    layer.polygon(
      [
        [2, 60],
        [46, 4],
        [90, 60],
      ],
      (x, y) => {
        const cell = mosaic(x, y, 11, seed);
        if (cell.edge < 1.1) return LINE;
        return pick(cell.id > 0.62 ? GLASS : roof, 0.7 + cell.id + (x - 46) / 50);
      },
    );
    for (const s of [-1, 1])
      layer.stroke(
        (t) => [46 + s * 45 * t, 3 + 58 * t],
        () => 1.8,
        s < 0 ? GLASS[0] : GLASS[2],
      );
    layer.polygon(
      [
        [42, 6],
        [46, -4],
        [50, 6],
      ],
      GLASS[0],
    );
    // Parede: um pixel sim, um não, para o que está atrás aparecer.
    rect(layer, 10, 60, 82, 120, (x, y) => {
      const shine = (x + y) % 38 < 3 || (x + y) % 38 === 6;
      if (shine) return GLASS[0];
      if (y > 112 || y < 63) return GLASS[3];
      return (x + y) % 2
        ? pick(GLASS, 2.2 + (x - 46) / 40 + (y - 60) / 60)
        : pick(DEEP, 0.6 + (y - 60) / 50);
    });
    for (const x of [8, 30, 60, 80])
      rect(layer, x, 58, x + 4, 121, (px) => GLASS[px === x ? 0 : 2]);
    rect(layer, 6, 117, 86, 122, (_x, y) => GLASS[y < 119 ? 0 : 3]);
    // Porta em ogiva.
    layer.ellipse(47, 90, 11, 15, GLASS[0]);
    rect(layer, 36, 90, 58, 120, GLASS[0]);
    layer.ellipse(47, 90, 8.5, 12, roof[1]);
    rect(layer, 39, 90, 55, 120, (x, y) =>
      x === 47 || y % 10 === 0 ? LINE : pick(roof, 1 + (y - 90) / 22),
    );
    layer.ellipse(51, 104, 1.5, 1.5, GLASS[0]);
    for (const x of [21, 70]) {
      layer.ellipse(x, 84, 6, 13, GLASS[1]);
      layer.ellipse(x, 84, 4.4, 11, (px, y) =>
        Math.round(px) === x || y % 7 === 0
          ? LINE
          : pick(STAINS[(seed + 1) % 3], 0.5 + (y - 74) / 16),
      );
    }
    layer.ellipse(46, 38, 8, 8, GLASS[0]);
    layer.ellipse(46, 38, 6, 6, (_x, _y, u, v) =>
      Math.abs(u * v) < 0.06 ? LINE : pick(STAINS[(seed + 2) % 3], 0.8 + Math.hypot(u, v)),
    );
  });

/** Árvore soprada: tronco torcido e folhas que são placas de vidro. */
function tree() {
  return sheet(76, 104, 1, (layer) => {
    const bark = (_t, u) => pick(GLASS, 1.6 + u * 1.5);
    layer.stroke(bezier([38, 102], [28, 82], [46, 66], [38, 44]), (t) => 5 - t * 2.4, bark);
    for (const [x, y, from] of [
      [14, 46, 62],
      [62, 40, 58],
      [24, 22, 52],
      [52, 18, 50],
    ])
      layer.stroke(
        bezier([38, from], [38, from - 8], [x, y + 14], [x, y]),
        (t) => 2.6 - t * 1.4,
        bark,
      );
    for (let i = 0; i < 34; i++) {
      const a = i * 2.4;
      const far = Math.sqrt(i / 34);
      const [x, y] = [38 + Math.cos(a) * far * 31, 32 + Math.sin(a) * far * 26];
      const size = 6.5 - far * 1.5;
      const ramp = i % 4 === 0 ? VIOLET : i % 7 === 0 ? ROSE : GLASS;
      layer.polygon(
        [
          [x, y - size * 1.3],
          [x + size, y],
          [x, y + size * 1.3],
          [x - size, y],
        ],
        (px, py) => {
          const edge = Math.abs(px - x) / size + Math.abs(py - y) / (size * 1.3);
          if (edge > 0.86) return px < x ? GLASS[0] : GLASS[3];
          return pick(ramp, px < x ? (py < y ? 0.4 : 1.3) : py < y ? 1.2 : 2.2);
        },
      );
    }
  });
}

/** O cesto de meias da entrada. */
function socks() {
  return sheet(24, 20, 1, (layer) => {
    for (const [x, color] of [
      [6, WOOL[0]],
      [12, WOOL[1]],
      [17, WOOL[0]],
    ])
      layer.ellipse(x, 8, 4, 5, color);
    layer.polygon(
      [
        [1, 9],
        [23, 9],
        [20, 19],
        [4, 19],
      ],
      (x, y) => ((x + y) % 4 === 0 ? GLASS[1] : GLASS[3]),
    );
  });
}

/** Cacos que caem do teto: três formas de 16x16. */
function rubble() {
  return sheet(16, 16, 3, (layer, frame) => {
    const shape = [
      [
        [8, 1],
        [14, 13],
        [3, 11],
      ],
      [
        [3, 3],
        [13, 2],
        [10, 14],
        [5, 9],
      ],
      [
        [2, 8],
        [8, 4],
        [14, 9],
        [7, 14],
      ],
    ][frame];
    layer.polygon(shape, (x, y) => (x + y < 14 ? GLASS[0] : x + y < 19 ? GLASS[1] : GLASS[2]));
  });
}

export const VITRALIA_ART = {
  case: cases,
  boss: relicario,
  house: house(0),
  'house-rose': house(1),
  'house-blue': house(2),
  tree,
  socks,
  rubble,
};
