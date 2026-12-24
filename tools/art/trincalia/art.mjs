import { hash2 } from '../cells.mjs';
import { bezier } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { pick } from '../roots/props.mjs';
import { line, rect, sheet } from '../sheet.mjs';
import { dorsoSheet, liraSheet } from './generals.mjs';
import { LEAF, LINE, MUD, RUST, SLATE, STEEL, STRAW } from './palette.mjs';

const grain = (x, y, size = 6) => fractalNoise(x / size, y / size) - 0.5;

/** O Viajante de pedra, com uma criança no colo e o olhar longe. */
const statue = () =>
  sheet(
    72,
    122,
    1,
    (layer) => {
      const stone = (light) => (x, y) => pick(SLATE, light + (x - 36) / 20 + grain(x, y) * 1.6);
      rect(layer, 6, 100, 66, 120, stone(2.4));
      rect(layer, 10, 92, 62, 101, stone(1.4));
      for (let i = 0; i < 5; i++) rect(layer, 16 + i * 9, 107, 21 + i * 9, 109, SLATE[4]);
      layer.polygon(
        [
          [24, 44],
          [48, 44],
          [58, 93],
          [14, 93],
        ],
        (x, y) => pick(SLATE, 1.7 + Math.sin(x / 2.6 + y / 24) * 0.9 + (x - 36) / 24),
      );
      rect(layer, 31, 34, 42, 46, stone(2.4));
      layer.ellipse(36, 26, 10, 12, stone(1.2));
      layer.polygon(
        [
          [23, 30],
          [25, 13],
          [36, 7],
          [47, 13],
          [49, 30],
          [44, 19],
          [28, 19],
        ],
        stone(2.6),
      );
      rect(layer, 31, 25, 34, 27, SLATE[4]);
      rect(layer, 39, 25, 42, 27, SLATE[4]);
      layer.polygon(
        [
          [36, 26],
          [42, 33],
          [35, 33],
        ],
        SLATE[0],
      );
      line(layer, [32, 36], [40, 36], 0.8, SLATE[4]);
      layer.ellipse(42, 56, 7, 7, stone(0.9));
      layer.ellipse(44, 69, 8, 11, stone(1.5));
      layer.stroke(
        bezier([24, 48], [18, 66], [30, 74], [48, 72]),
        () => 4.6,
        (_t, u) => pick(SLATE, 1.4 + u),
      );
      layer.stroke(
        bezier([48, 48], [58, 56], [58, 68], [50, 76]),
        () => 4.6,
        (_t, u) => pick(SLATE, 1.8 + u),
      );
      // Fitas e velas que as pessoas deixam.
      line(layer, [22, 86], [50, 82], 2, RUST[1]);
      for (const x of [12, 57]) {
        rect(layer, x - 1, 84, x + 2, 92, STEEL[0]);
        layer.ellipse(x + 0.5, 81.5, 1.4, 2.4, STRAW[0]);
      }
      for (let i = 0; i < 9; i++)
        layer.ellipse(17 + i * 5, 91 - (i % 2) * 2, 2, 2, i % 3 ? STEEL[0] : LEAF[1]);
    },
    LINE,
  );

/** O boneco de queimar: palha, saco na cabeça e dentes demais. */
const doll = () =>
  sheet(
    76,
    112,
    1,
    (layer) => {
      line(layer, [38, 6], [38, 110], 3, (_t, u) => pick(MUD, 2.4 + u));
      line(layer, [6, 48], [70, 44], 2.8, (_t, u) => pick(MUD, 2.2 + u));
      const straw = (x, y) =>
        hash2(x, y >> 2) > 0.62 ? STRAW[0] : pick(STRAW, 1.6 + (x - 38) / 20 + grain(x, y, 3));
      layer.polygon(
        [
          [22, 42],
          [54, 42],
          [60, 90],
          [48, 84],
          [38, 94],
          [28, 84],
          [16, 91],
        ],
        (x, y) =>
          Math.abs(x - 38) < 13 && y < 72
            ? pick(RUST, 2 + (x - 38) / 12 + grain(x, y))
            : straw(x, y),
      );
      for (const [x, s] of [
        [8, -1],
        [68, 1],
      ])
        for (let i = -3; i <= 3; i++)
          line(layer, [x, 46], [x + s * 6 + i * 0.6, 46 + i * 4], 1.2, STRAW[i % 2 ? 0 : 1]);
      layer.ellipse(38, 25, 16, 17, (x, y, u, v) =>
        pick(STRAW, 1.4 + u + v * 0.6 + ((x + y) % 5 === 0 ? 0.7 : 0)),
      );
      layer.ellipse(31, 22, 3.6, 3.6, LINE);
      line(layer, [42, 19], [49, 26], 1.2, LINE);
      line(layer, [49, 19], [42, 26], 1.2, LINE);
      layer.ellipse(38, 33, 11, 5.4, LINE);
      for (let i = -3; i <= 3; i++)
        layer.polygon(
          [
            [38 + i * 3 - 1.5, 30],
            [38 + i * 3 + 1.5, 30],
            [38 + i * 3, 35],
          ],
          STEEL[0],
        );
      rect(layer, 24, 39, 52, 43, MUD[3]);
      layer.ellipse(38, 58, 2, 2, SLATE[1]);
      // Lenha e as marcas de fogo.
      for (let i = 0; i < 7; i++)
        line(layer, [12 + i * 7, 108], [22 + i * 5, 96 + (i % 2) * 4], 2.4, (_t, u) =>
          pick(MUD, 3.4 + u),
        );
      for (let i = 0; i < 26; i++) layer.set(18 + hash2(i, 3) * 42, 74 + hash2(i, 5) * 18, LINE);
    },
    LINE,
  );

const tent = (ramp) => () =>
  sheet(
    112,
    86,
    1,
    (layer) => {
      layer.polygon(
        [
          [4, 82],
          [44, 10],
          [98, 18],
          [108, 82],
        ],
        (x, y) =>
          pick(
            MUD,
            1.7 + (x - 40) / 40 + grain(x, y) * 1.8 + (Math.abs((x + y * 0.4) % 27) < 1 ? 1 : 0),
          ),
      );
      layer.polygon(
        [
          [4, 82],
          [44, 10],
          [64, 82],
        ],
        (x, y) => pick(MUD, 1.1 + (y - 20) / 60 + grain(x, y) * 1.6),
      );
      layer.polygon(
        [
          [26, 82],
          [43, 28],
          [50, 82],
        ],
        (x, y) => pick([MUD[4], MUD[5], LINE], 0.4 + (y - 30) / 50 + (x % 3) / 6),
      );
      layer.polygon(
        [
          [43, 26],
          [50, 82],
          [56, 82],
        ],
        ramp[2],
      );
      for (const [x, y, w] of [
        [72, 40, 13],
        [86, 62, 10],
      ])
        rect(layer, x, y, x + w, y + 11, (px, py) =>
          px === x || py === y || px === x + w - 1 || py === y + 10
            ? STRAW[1]
            : ramp[(px + py) % 9 < 2 ? 2 : 1],
        );
      line(layer, [44, 12], [40, -2], 1.2, MUD[4]);
      layer.polygon(
        [
          [41, 0],
          [70, 5],
          [60, 9],
          [69, 15],
          [43, 12],
        ],
        (x, y) => pick(ramp, 1.2 + Math.sin(x / 4) * 0.7 + (y % 3) / 6),
      );
      for (const x of [2, 104]) line(layer, [x, 84], [x + (x < 50 ? 8 : -6), 72], 1, STRAW[2]);
    },
    LINE,
  );

const bags = () =>
  sheet(
    52,
    30,
    1,
    (layer) => {
      for (const [x, y] of [
        [10, 23],
        [26, 24],
        [42, 23],
        [18, 14],
        [34, 14],
        [26, 6],
      ])
        layer.ellipse(x, y, 9.4, 5.6, (px, py, u, v) =>
          Math.abs(u) > 0.8 ? MUD[4] : pick(MUD, 1.1 + u + v + grain(px, py, 3)),
        );
    },
    LINE,
  );

/** A horta da Ema: o único verde do reino. */
const garden = () =>
  sheet(
    132,
    62,
    1,
    (layer) => {
      layer.ellipse(66, 40, 64, 20, (x, y, _u, v) =>
        pick([MUD[3], MUD[4], MUD[5]], 1 + v + (y % 8 < 2 ? 0.9 : 0) + grain(x, y)),
      );
      for (let i = 0; i < 17; i++) {
        const row = i % 3;
        const [x, y] = [14 + ((i * 23) % 106), 30 + row * 10];
        if (Math.abs(x - 66) < 13) continue;
        for (let k = 0; k < 7; k++) {
          const a = (k / 7) * Math.PI * 2;
          layer.ellipse(x + Math.cos(a) * 4.4, y - 3 + Math.sin(a) * 3, 3.8, 3, LEAF[1 + (k % 3)]);
        }
        layer.ellipse(x, y - 4, 2.8, 2.4, i % 4 === 0 ? RUST[1] : LEAF[0]);
      }
      for (const x of [6, 28, 102, 124]) rect(layer, x - 1, 14, x + 2, 34, STRAW[2]);
      line(layer, [4, 20], [36, 19], 0.9, STRAW[1]);
      line(layer, [98, 19], [128, 20], 0.9, STRAW[1]);
      for (const x of [13, 20, 112])
        layer.stroke(bezier([x, 34], [x - 3, 24], [x + 4, 16], [x, 8]), () => 1.2, LEAF[2]);
      for (const [x, y] of [
        [13, 9],
        [20, 12],
        [112, 8],
      ])
        layer.ellipse(x, y, 4, 4, (_x, _y, u, v) => (Math.hypot(u, v) < 0.45 ? MUD[3] : STRAW[0]));
    },
    '#1c2a1c',
  );

const fire = () =>
  sheet(
    40,
    44,
    4,
    (layer, frame) => {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        layer.ellipse(20 + Math.cos(a) * 15, 37 + Math.sin(a) * 5, 4, 3, MUD[2 + (i % 2)]);
      }
      line(layer, [10, 39], [30, 32], 2, MUD[3]);
      line(layer, [30, 39], [10, 32], 2, MUD[2]);
      for (const [size, color] of [
        [1, RUST[1]],
        [0.7, STRAW[1]],
        [0.4, STRAW[0]],
      ]) {
        const sway = Math.sin(frame * 1.6) * 4 * size;
        const tall = 27 * size + (frame % 2) * 3;
        layer.polygon(
          [
            [20 - 9 * size, 36],
            [20 - 6 * size + sway * 0.4, 36 - tall * 0.55],
            [20 + sway, 36 - tall],
            [20 + 5 * size, 36 - tall * 0.5],
            [20 + 9 * size, 36],
          ],
          color,
        );
      }
      // O caldeirão de sopa de nabo.
      layer.ellipse(20, 17, 9, 6.4, (_x, _y, u, v) => (v < -0.4 ? STRAW[1] : pick(STEEL, 3 + u)));
    },
    LINE,
  );

const rock = () =>
  sheet(
    28,
    26,
    1,
    (layer) =>
      layer.ellipse(14, 13, 12, 11, (x, y, u, v) => pick(STEEL, 2 + u + v + grain(x, y, 3) * 2)),
    LINE,
  );
/** Flecha de general: comprida, em pé, fincada no chão. */
const arrow = () =>
  sheet(
    16,
    56,
    1,
    (layer) => {
      line(layer, [8, 6], [8, 54], 1.4, (_t, u) => (u < 0 ? STRAW[0] : STRAW[2]));
      for (const s of [-1, 1])
        layer.polygon(
          [
            [8, 2],
            [8 + s * 6, 8],
            [8 + s * 6, 20],
            [8, 15],
          ],
          (_x, y) => (y % 4 < 2 ? SLATE[1] : RUST[1]),
        );
    },
    LINE,
  );
/** Soldados correndo, para quando os exércitos invadem: norte e sul, dois passos cada. */
const runner = () =>
  sheet(
    36,
    44,
    4,
    (layer, frame) => {
      const side = frame < 2 ? SLATE : RUST;
      const step = frame % 2 ? 5 : -5;
      line(layer, [18, 30], [18 + step, 41], 2.6, MUD[3]);
      line(layer, [18, 30], [18 - step, 40], 2.6, MUD[4]);
      layer.ellipse(18, 24, 8, 9, (_x, _y, u, v) => pick(MUD, 1.6 + u + v));
      rect(layer, 10, 26, 26, 29, side[2]);
      layer.ellipse(19, 11, 7, 7, (_x, _y, u, v) =>
        pick(['#f0c8a4', '#cc967a', '#96665a'], 0.8 + u + v),
      );
      layer.ellipse(19, 7, 8, 5, (_x, _y, u, v) => pick(side, 1.6 + u + v));
      layer.set(22, 12, LINE);
      layer.set(22, 13, LINE);
      line(layer, [8, 30], [32, 14], 1.3, STRAW[2]);
      layer.polygon(
        [
          [30, 17],
          [35, 10],
          [33, 18],
        ],
        STEEL[0],
      );
      layer.polygon(
        [
          [8, 14],
          [14, 15],
          [6 - step * 0.4, 25],
        ],
        side[1],
      );
    },
    LINE,
  );

export const TRINCALIA_ART = {
  statue,
  doll,
  'tent-north': tent(SLATE),
  'tent-south': tent(RUST),
  bags,
  garden,
  fire,
  rock,
  arrow,
  runner,
  lira: liraSheet,
  dorso: dorsoSheet,
};
