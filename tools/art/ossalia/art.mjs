import { hash2 } from '../cells.mjs';
import { bezier } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { pick } from '../roots/props.mjs';
import { line, rect, sheet } from '../sheet.mjs';
import { BONE, FROST, LINE, NIGHT, ORANGE, PINK, STONE, TEAL } from './palette.mjs';
import { blade, reaper } from './reaper.mjs';

export function flower(layer, x, y, size, ramp) {
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    layer.ellipse(
      x + Math.cos(a) * size * 0.6,
      y + Math.sin(a) * size * 0.5,
      size * 0.48,
      size * 0.42,
      ramp[i < 4 ? 1 : 2],
    );
  }
  layer.ellipse(x, y, size * 0.36, size * 0.3, ramp[0]);
}

const skullFace = (layer, x, y, size) => {
  layer.ellipse(x, y, size, size, (_x, _y, u, v) => pick(BONE, 0.8 + u + v * 0.7));
  layer.ellipse(x, y + size * 0.85, size * 0.6, size * 0.42, BONE[1]);
  for (const s of [-1, 1]) {
    layer.ellipse(x + s * size * 0.42, y, size * 0.33, size * 0.36, PINK[2]);
    layer.ellipse(x + s * size * 0.42, y, size * 0.22, size * 0.25, LINE);
  }
  layer.ellipse(x, y + size * 0.42, size * 0.12, size * 0.16, LINE);
  for (let i = -2; i <= 2; i++)
    line(
      layer,
      [x + i * size * 0.2, y + size * 0.74],
      [x + i * size * 0.2, y + size * 1.02],
      0.5,
      BONE[3],
    );
};

/** Casa colonial pintada, com a caveira da família em cima da porta. */
const house = (wall, trim) => () =>
  sheet(
    116,
    134,
    1,
    (layer) => {
      // Fachada com o alto em curva.
      layer.polygon(
        [
          [6, 130],
          [6, 48],
          [16, 48],
          [20, 32],
          [36, 30],
          [42, 14],
          [58, 7],
          [74, 14],
          [80, 30],
          [96, 32],
          [100, 48],
          [110, 48],
          [110, 130],
        ],
        (x, y) =>
          pick(
            wall,
            1.7 +
              (x - 58) / 70 +
              (y - 60) / 90 +
              (fractalNoise(x / 7, y / 7) - 0.5) * 1.1 +
              (hash2(x >> 2, y >> 2) > 0.95 ? 1 : 0),
          ),
      );
      const top = [
        [4, 48],
        [16, 47],
        [20, 31],
        [36, 29],
        [42, 13],
        [58, 6],
        [74, 13],
        [80, 29],
        [96, 31],
        [100, 47],
        [112, 48],
      ];
      for (let i = 1; i < top.length; i++)
        line(layer, top[i - 1], top[i], 2.4, (_t, u) => trim[u < 0 ? 0 : 2]);
      rect(layer, 4, 60, 112, 64, (_x, y) => trim[y < 62 ? 1 : 3]);
      rect(layer, 4, 124, 112, 131, (x, y) => ((x + y) % 9 < 4 ? trim[2] : trim[3]));
      // Porta em arco, com luz de vela dentro.
      layer.ellipse(58, 88, 16, 17, trim[1]);
      rect(layer, 42, 88, 74, 130, trim[1]);
      layer.ellipse(58, 89, 12.5, 13.5, NIGHT[3]);
      rect(layer, 45, 89, 71, 130, (x, y) =>
        x === 58 || y % 14 === 0 ? NIGHT[5] : pick(NIGHT, 1.4 + (x % 13) / 7),
      );
      layer.ellipse(63, 110, 1.4, 1.4, ORANGE[0]);
      for (const x of [24, 92]) {
        rect(layer, x - 10, 74, x + 10, 104, trim[1]);
        rect(layer, x - 7, 77, x + 7, 101, (px, y) =>
          Math.abs(px - x) < 1 || Math.abs(y - 89) < 1
            ? NIGHT[4]
            : pick(ORANGE, 0.4 + (y - 76) / 18 + Math.abs(px - x) / 10),
        );
        rect(layer, x - 12, 104, x + 12, 109, (_x, y) => trim[y < 106 ? 0 : 3]);
        for (let i = -2; i <= 2; i++)
          flower(layer, x + i * 5, 103 - (i % 2) * 2, 3.6, i % 2 ? PINK : ORANGE);
      }
      skullFace(layer, 58, 40, 11);
      for (const [x, y, ramp] of [
        [42, 36, ORANGE],
        [45, 27, PINK],
        [53, 23, ORANGE],
        [63, 23, TEAL],
        [71, 27, PINK],
        [74, 36, ORANGE],
      ])
        flower(layer, x, y, 5, ramp);
    },
    LINE,
  );

/** O coreto: teto de babado, colunas e o tablado. */
const bandstand = () =>
  sheet(
    136,
    130,
    1,
    (layer) => {
      layer.ellipse(68, 114, 60, 14, (_x, _y, u, v) =>
        v > 0.3 ? STONE[4] : pick(STONE, 1 + u + v),
      );
      layer.ellipse(68, 108, 60, 14, (x, _y, u, v) =>
        Math.hypot(u, v) > 0.9
          ? PINK[2]
          : pick(ORANGE, 2.2 + (Math.floor(x / 6) % 2) * 0.6 + v * 0.5),
      );
      for (const x of [16, 40, 96, 120]) {
        rect(
          layer,
          x - 2,
          48,
          x + 3,
          x === 16 || x === 120 ? 106 : 100,
          (px) => BONE[px < x ? 0 : px < x + 2 ? 1 : 3],
        );
        line(layer, [x, 60], [x + 1, 98], 0.9, (t) => (Math.floor(t * 12) % 2 ? PINK[2] : TEAL[2]));
      }
      layer.polygon(
        [
          [4, 50],
          [68, 6],
          [132, 50],
        ],
        (x, y) => {
          const stripe = Math.floor(Math.atan2(x - 68, y + 6) * 14);
          return pick(stripe % 2 ? PINK : TEAL, 1.5 + (x - 68) / 60 + (y - 30) / 50);
        },
      );
      for (let i = 0; i < 11; i++)
        layer.ellipse(10 + i * 11.6, 51, 6.4, 7, (_x, _y, _u, v) =>
          pick(i % 2 ? ORANGE : PINK, 1.2 + v),
        );
      line(layer, [4, 47], [132, 47], 1.4, BONE[0]);
      skullFace(layer, 68, 32, 9);
      flower(layer, 68, 6, 7, ORANGE);
    },
    LINE,
  );

/** O tambor do Otto. */
const drum = () =>
  sheet(
    28,
    24,
    1,
    (layer) => {
      rect(layer, 3, 7, 25, 19, (x, y) =>
        (x + y) % 8 < 3 ? BONE[1] : pick(PINK, 1.2 + (x - 6) / 9),
      );
      layer.ellipse(14, 19, 11, 4, PINK[3]);
      layer.ellipse(14, 7, 11, 4.4, (_x, _y, u, v) => (Math.hypot(u, v) > 0.8 ? TEAL[2] : BONE[0]));
    },
    LINE,
  );

/** A fonte: uma caveira gigante que chora água verde. */
const fountain = () =>
  sheet(
    128,
    118,
    2,
    (layer, frame) => {
      layer.ellipse(64, 92, 60, 22, (_x, _y, u, v) => pick(STONE, 1.4 + u + v * 1.4));
      layer.ellipse(64, 87, 60, 22, (x, _y, u, v) =>
        Math.hypot(u, v) > 0.86 ? pick(STONE, 0.4 + u + (Math.floor(x / 8) % 2) * 0.5) : TEAL[3],
      );
      layer.ellipse(64, 88, 50, 17, (x, y) => {
        const wave = Math.sin(x / 5 + frame * 2.4 + Math.sin(y / 2) * 1.5);
        return wave > 0.75 ? TEAL[0] : wave > 0.2 ? TEAL[1] : TEAL[2];
      });
      layer.ellipse(64, 80, 26, 10, STONE[2]);
      layer.ellipse(64, 66, 16, 13, (_x, _y, u, v) => pick(BONE, 1.7 + u + v));
      layer.ellipse(64, 40, 30, 30, (x, y, u, v) =>
        pick(BONE, 0.9 + u * 1.2 + v * 0.9 + (fractalNoise(x / 6, y / 6) - 0.5)),
      );
      for (const s of [-1, 1]) {
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          layer.ellipse(
            64 + s * 13 + Math.cos(a) * 10,
            42 + Math.sin(a) * 10,
            2.8,
            2.8,
            i % 2 ? PINK[2] : ORANGE[1],
          );
        }
        layer.ellipse(64 + s * 13, 42, 8.6, 8.8, LINE);
        // As lágrimas.
        layer.stroke(
          bezier([64 + s * 13, 48], [64 + s * 15, 60], [64 + s * 20, 68], [64 + s * 22, 84]),
          (t) => 2.4 + t * 1.8 + Math.sin(t * 16 + frame * 3) * 0.5,
          (t, u) => ((t * 12 + frame) % 2 < 0.7 ? TEAL[0] : u < 0 ? TEAL[1] : TEAL[2]),
        );
        layer.ellipse(64 + s * 13, 42, 2.6, 2.6, TEAL[0]);
      }
      layer.polygon(
        [
          [64, 50],
          [68, 58],
          [60, 58],
        ],
        LINE,
      );
      for (let i = -4; i <= 4; i++)
        rect(layer, 62 + i * 3.6, 63, 65 + i * 3.6, 70, i % 2 ? BONE[0] : BONE[1]);
      layer.ellipse(64, 24, 4, 4, PINK[2]);
      layer.ellipse(64, 24, 1.8, 1.8, ORANGE[0]);
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + (i / 8) * Math.PI;
        flower(
          layer,
          64 + Math.cos(a) * 29,
          36 + Math.sin(a) * 27,
          7.4,
          [PINK, ORANGE, TEAL][i % 3],
        );
      }
    },
    LINE,
  );

/** A mesa do banquete. */
const table = () =>
  sheet(
    168,
    58,
    1,
    (layer) => {
      layer.polygon(
        [
          [4, 14],
          [164, 14],
          [166, 50],
          [2, 50],
        ],
        (x, y) =>
          y > 30 && (y + Math.abs((x % 18) - 9)) % 14 < 3
            ? ORANGE[1]
            : pick(PINK, 1.8 + (y - 14) / 26),
      );
      rect(layer, 2, 10, 166, 24, (x) => ((x + 4) % 20 < 2 ? TEAL[1] : BONE[0]));
      for (let i = 0; i < 7; i++) {
        const x = 16 + i * 23;
        const kind = i % 4;
        layer.ellipse(x, 17, 9, 3.6, TEAL[1]);
        if (kind === 0) {
          layer.ellipse(x, 11, 7, 6.5, (_x, _y, u, v) =>
            Math.abs(u % 0.5) < 0.09 ? ORANGE[3] : pick(ORANGE, 1.2 + u + v),
          );
          rect(layer, x - 1, 3, x + 1, 6, TEAL[3]);
        } else if (kind === 1) skullFace(layer, x, 11, 5.5);
        else if (kind === 2) {
          for (const [dx, dy] of [
            [-4, 14],
            [3, 14],
            [0, 10],
          ])
            layer.ellipse(x + dx, dy, 4, 3.4, (_x, _y, u, v) => pick(BONE, 1.4 + u + v));
        } else {
          rect(layer, x - 2, 2, x + 2, 15, BONE[1]);
          layer.ellipse(x, 0.5, 1.6, 2.6, ORANGE[0]);
        }
      }
    },
    LINE,
  );

/** Barraca de flores da Cempa. */
const stall = () =>
  sheet(
    104,
    92,
    1,
    (layer) => {
      for (const x of [10, 92]) rect(layer, x - 2, 26, x + 2, 88, STONE[1]);
      rect(layer, 6, 58, 98, 86, (x) => pick(STONE, 1.6 + (Math.floor(x / 9) % 2) * 0.6));
      for (let i = 0; i < 26; i++)
        flower(
          layer,
          10 + (i % 13) * 7,
          50 + Math.floor(i / 13) * 9 - (i % 3),
          5.4,
          [ORANGE, PINK, ORANGE, TEAL][(i * 7) % 4],
        );
      layer.polygon(
        [
          [2, 32],
          [12, 8],
          [92, 8],
          [102, 32],
        ],
        (x, y) => pick(Math.floor((x - 52) / (6 + y / 8)) % 2 ? TEAL : BONE, 1.3 + (y - 8) / 26),
      );
      for (let i = 0; i < 9; i++) layer.ellipse(8 + i * 11, 33, 6, 5, i % 2 ? TEAL[2] : BONE[1]);
    },
    LINE,
  );

const candles = () =>
  sheet(
    30,
    34,
    1,
    (layer) => {
      for (const [x, top] of [
        [6, 17],
        [14, 9],
        [22, 14],
        [17, 21],
      ]) {
        rect(layer, x - 2, top, x + 3, 32, (px, y) =>
          y < top + 2 ? BONE[0] : BONE[px < x ? 0 : px < x + 2 ? 1 : 2],
        );
        layer.ellipse(x + 0.5, top - 3.4, 1.9, 3.4, (_x, _y, _u, v) =>
          v > 0 ? ORANGE[0] : ORANGE[1],
        );
      }
    },
    LINE,
  );

const marigold = () =>
  sheet(
    46,
    34,
    1,
    (layer) => {
      for (let i = 0; i < 9; i++)
        line(layer, [23, 32], [5 + i * 4.4, 12 + ((i * 5) % 9)], 1, TEAL[3]);
      for (let i = 0; i < 13; i++)
        flower(layer, 5 + (i % 7) * 6, 8 + ((i * 11) % 17), 6, i % 5 === 3 ? PINK : ORANGE);
    },
    LINE,
  );

/** A árvore seca e o banco com geada da Jarl. */
const bench = () =>
  sheet(
    120,
    128,
    1,
    (layer) => {
      const bark = (_t, u) => pick([...FROST.slice(1), NIGHT[2]], 1.7 + u * 1.5);
      layer.stroke(bezier([92, 122], [98, 92], [80, 74], [84, 44]), (t) => 7 - t * 4, bark);
      for (const [x, y, from] of [
        [50, 20, 70],
        [66, 8, 58],
        [106, 14, 56],
        [114, 40, 76],
        [36, 44, 80],
      ])
        layer.stroke(
          bezier([84, from], [82, from - 14], [x, y + 18], [x, y]),
          (t) => 3 - t * 2,
          bark,
        );
      for (let i = 0; i < 26; i++) {
        const [x, y] = [34 + hash2(i, 1) * 82, 8 + hash2(i, 2) * 46];
        layer.ellipse(x, y, 1.4, 1.4, FROST[i % 2]);
      }
      rect(layer, 10, 92, 72, 98, (_x, y) => FROST[y < 94 ? 0 : 2]);
      rect(layer, 10, 100, 72, 107, (x) => FROST[x % 21 < 1 ? 3 : 1]);
      for (const x of [14, 64]) rect(layer, x, 107, x + 5, 119, FROST[3]);
      for (let i = 0; i < 9; i++)
        line(layer, [13 + i * 7, 107], [13 + i * 7, 110 + (i % 3) * 2], 0.8, FROST[0]);
    },
    '#2c3a5e',
  );

/** O altar em degraus, com o livro aberto em cima. */
const altar = () =>
  sheet(
    132,
    96,
    1,
    (layer) => {
      for (const [i, half] of [62, 48, 34].entries()) {
        const y = 92 - i * 18;
        rect(layer, 66 - half, y - 18, 66 + half, y, (x, py) =>
          py < y - 14
            ? BONE[1]
            : (py + Math.abs((x % 14) - 7)) % 11 < 2
              ? ORANGE[1]
              : pick(i % 2 ? TEAL : PINK, 2.2 + (py - y + 18) / 12),
        );
        for (const s of [-1, 1]) {
          const x = 66 + s * (half - 8);
          rect(layer, x - 2, y - 28, x + 2, y - 17, BONE[0]);
          layer.ellipse(x, y - 30, 1.6, 3, ORANGE[0]);
          flower(layer, x - s * 9, y - 20, 5, i % 2 ? PINK : ORANGE);
        }
      }
      layer.polygon(
        [
          [36, 24],
          [66, 30],
          [96, 24],
          [98, 38],
          [66, 44],
          [34, 38],
        ],
        (x, y) =>
          Math.abs(x - 66) < 1
            ? BONE[3]
            : y % 3 === 0 && Math.abs(x - 66) > 4 && Math.abs(x - 66) < 27
              ? BONE[2]
              : BONE[0],
      );
      line(layer, [34, 39], [66, 45], 1.6, PINK[3]);
      line(layer, [66, 45], [98, 39], 1.6, PINK[3]);
    },
    LINE,
  );

/** O portão dos vivos: duas colunas de osso e um arco de flores. */
const gate = () =>
  sheet(
    168,
    124,
    1,
    (layer) => {
      for (const s of [-1, 1]) {
        const x = 84 + s * 66;
        rect(layer, x - 10, 40, x + 10, 122, (px, y) =>
          y % 13 < 2
            ? STONE[3]
            : pick(STONE, 1 + (px - x) / 9 + (fractalNoise(px / 5, y / 5) - 0.5)),
        );
        rect(layer, x - 13, 112, x + 13, 123, STONE[1]);
        skullFace(layer, x, 34, 12);
      }
      layer.stroke(
        bezier([18, 32], [32, -8], [136, -8], [150, 32]),
        () => 5,
        (_t, u) => pick(STONE, 1.4 + u),
      );
      const arch = bezier([18, 30], [32, -10], [136, -10], [150, 30]);
      for (let i = 0; i <= 15; i++) {
        const [x, y] = arch(i / 15);
        flower(layer, x, Math.max(6, y + (i % 2) * 5), 6.6, [ORANGE, PINK, ORANGE, TEAL][i % 4]);
      }
    },
    LINE,
  );

/** Estandarte de papel picado: quatro cores. */
const flags = () =>
  sheet(16, 16, 4, (layer, frame) => {
    const ramp = [PINK, TEAL, ORANGE, BONE][frame];
    rect(layer, 1, 0, 15, 12, (x, y) => ramp[y < 2 ? 2 : (x * y) % 11 === 5 ? 3 : 1]);
    for (let i = 0; i < 4; i++) layer.ellipse(3 + i * 3.4, 12, 1.8, 2.4, ramp[1]);
    layer.ellipse(6, 6, 1.3, 1.5, ramp[3]);
    layer.ellipse(10, 6, 1.3, 1.5, ramp[3]);
    rect(layer, 6, 9, 11, 10, ramp[3]);
  });

/** O elo que prende o herói do outro lado: inteiro, rachado e quase solto. */
const chain = () =>
  sheet(
    40,
    64,
    3,
    (layer, frame) => {
      for (let i = 0; i < 5; i++) {
        const y = 6 + i * 9;
        const wide = i % 2 ? 3 : 6;
        layer.ellipse(20, y, wide, 6.4, (_x, _y, u, v) =>
          Math.hypot(u, v) > (i % 2 ? 0.2 : 0.55) ? pick(TEAL, 0.8 + u + v) : null,
        );
      }
      skullFace(layer, 20, 48, 9);
      for (const s of [-1, 1]) layer.ellipse(20 + s * 4, 48, 1.4, 1.4, PINK[1]);
      if (frame > 0)
        for (let i = 0; i < 12; i++) layer.set(16 + (i % 4) + i / 4, 38 + i * 1.6, LINE);
      if (frame > 1)
        for (let i = 0; i < 12; i++) layer.set(27 - (i % 3) - i / 3, 40 + i * 1.5, LINE);
    },
    LINE,
  );

export const OSSALIA_ART = {
  'house-rose': house(PINK, TEAL),
  'house-teal': house(TEAL, PINK),
  bandstand,
  drum,
  fountain,
  table,
  stall,
  candles,
  marigold,
  bench,
  altar,
  gate,
  flags,
  chain,
  reaper,
  blade,
};
