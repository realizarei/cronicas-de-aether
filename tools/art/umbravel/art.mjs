import { hash2 } from '../cells.mjs';
import { bezier } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { pick } from '../roots/props.mjs';
import { line, rect, sheet } from '../sheet.mjs';
import { face, morvan } from './morvan.mjs';
import { FLAME, LINE, MASK, SHADE, WINE, WOOD } from './palette.mjs';

/** Árvore torta com máscaras penduradas: de olhos fechados e de olhos abertos. */
const tree = (seed) => () =>
  sheet(
    128,
    168,
    2,
    (layer, frame) => {
      const bark = (_t, u, x, y) =>
        pick(WOOD, 2 + u * 1.4 + (fractalNoise(x / 3, y / 12) - 0.5) * 2);
      const top = 58 + seed * 8;
      layer.stroke(
        bezier([64, 164], [50 - seed * 9, 126], [82, 96], [62, top]),
        (t) => 11 - t * 6.5,
        bark,
      );
      for (const s of [-1, 1]) line(layer, [64, 156], [64 + s * 22, 165], (t) => 5 - t * 3.6, bark);
      const tips = [
        [14, 44, 96],
        [30, 14, 78],
        [62, 6, 66],
        [96, 18, 82],
        [118, 50, 98],
      ].map(([x, y, from], i) => [x + (seed ? (i % 2 ? 6 : -5) : 0), y + seed * (i % 3) * 5, from]);
      for (const [x, y, from] of tips) {
        layer.stroke(
          bezier([64, from], [62, from - 26], [x, y + 34], [x, y]),
          (t) => 5 - t * 4,
          bark,
        );
        for (const s of [-1, 1])
          line(layer, [x, y + 10], [x + s * 10, y - 4], (t) => 1.6 - t, WOOD[3]);
      }
      // Folhas roxas, ralas.
      for (let i = 0; i < 64; i++) {
        const [tx, ty] = tips[i % tips.length];
        const [x, y] = [tx + (hash2(i, 1, seed) - 0.5) * 42, ty + (hash2(i, 2, seed) - 0.35) * 40];
        layer.ellipse(x, y, 4 + hash2(i, 3) * 3, 2.4 + hash2(i, 4) * 2, SHADE[1 + (i % 4)]);
      }
      const open = frame === 1;
      for (const [i, [x, y, size]] of [
        [24, 74, 8],
        [48, 48, 9],
        [80, 58, 8],
        [104, 80, 9],
        [64, 104, 10],
      ].entries()) {
        line(layer, [x, y - size * 2.4], [x, y - size], 0.7, MASK[3]);
        layer.ellipse(x, y, size, size * 1.25, (_x, _y, u, v) =>
          pick(i % 3 === seed % 3 ? WINE : MASK, 1 + u + v * 0.7),
        );
        for (const s of [-1, 1]) {
          if (open) {
            layer.ellipse(x + s * size * 0.42, y - 1, size * 0.27, size * 0.24, LINE);
            layer.set(x + s * size * 0.42 + 0.5, y - 1, FLAME[1]);
          } else
            line(
              layer,
              [x + s * size * 0.42 - 1.6, y - 1],
              [x + s * size * 0.42 + 1.6, y - 1],
              0.7,
              LINE,
            );
        }
        layer.stroke(
          (t) => [
            x - size * 0.4 + t * size * 0.8,
            y + size * 0.55 + Math.sin(t * Math.PI) * (i % 2 ? 2 : -2),
          ],
          () => 0.8,
          LINE,
        );
      }
    },
    LINE,
  );

/** O castelo: torres finas, todas as janelas acesas e um portão em forma de boca. */
const castle = () =>
  sheet(
    272,
    196,
    1,
    (layer) => {
      const stone = (light) => (x, y) => {
        const row = Math.floor(y / 8);
        const seam = y % 8 === 0 || (x + (row % 2) * 7) % 14 === 0;
        return pick(SHADE, light + (seam ? 1 : 0) + (fractalNoise(x / 9, y / 9) - 0.5) * 1.4);
      };
      const window = (x, y, w = 4, h = 8) => {
        layer.ellipse(x, y - h, w, w, FLAME[1]);
        rect(layer, x - w, y - h, x + w, y + h, (px, py) =>
          Math.abs(px - x) < 1 || py % 7 === 0
            ? SHADE[5]
            : pick(FLAME, 0.7 + (py - y + h) / (h * 1.6)),
        );
      };
      for (const [x, top, half] of [
        [30, 58, 17],
        [242, 52, 17],
        [82, 26, 15],
        [190, 32, 15],
        [136, 8, 20],
      ]) {
        rect(layer, x - half, top + 28, x + half, 192, stone(2.4 + Math.abs(x - 136) / 110));
        layer.polygon(
          [
            [x - half - 5, top + 30],
            [x, top - 34 + (x === 136 ? 28 : 0)],
            [x + half + 5, top + 30],
          ],
          (px, y) => pick(WINE, 2 + (px - x) / 15 + (y % 6 === 0 ? 0.9 : 0)),
        );
        rect(layer, x - half - 3, top + 28, x + half + 3, top + 33, SHADE[1]);
        for (let i = 0; i < 3; i++) window(x, top + 52 + i * 32, 3.4, 6);
      }
      rect(layer, 56, 112, 216, 194, stone(2));
      for (let i = 0; i < 11; i++) rect(layer, 56 + i * 15, 104, 65 + i * 15, 114, stone(1.6));
      window(82, 144);
      window(190, 144);
      // A máscara do portão.
      layer.ellipse(136, 138, 41, 46, (_x, _y, u, v) => pick(MASK, 1.2 + u * 1.1 + v * 0.7));
      for (const s of [-1, 1]) {
        layer.polygon(
          [
            [136 + s * 7, 122],
            [136 + s * 20, 112],
            [136 + s * 32, 118],
            [136 + s * 20, 128],
          ],
          LINE,
        );
        layer.ellipse(136 + s * 19, 120, 3, 2.6, WINE[1]);
        line(layer, [136 + s * 6, 110], [136 + s * 32, 104], 2, WINE[2]);
        layer.polygon(
          [
            [136 + s * 19, 130],
            [136 + s * 22, 146],
            [136 + s * 17, 146],
          ],
          WINE[2],
        );
      }
      layer.ellipse(136, 166, 25, 25, WINE[3]);
      rect(layer, 111, 166, 161, 194, WINE[3]);
      layer.ellipse(136, 167, 20, 20, (_x, y) => pick(FLAME, 1 + (y - 150) / 16));
      rect(layer, 116, 167, 156, 194, (x, y) =>
        pick(FLAME, 1.6 + Math.abs(x - 136) / 14 + (y - 168) / 60),
      );
      for (let i = -3; i <= 3; i++)
        layer.polygon(
          [
            [136 + i * 6 - 3, 148 + Math.abs(i) * 2],
            [136 + i * 6 + 3, 148 + Math.abs(i) * 2],
            [136 + i * 6, 158 + Math.abs(i) * 2],
          ],
          MASK[0],
        );
    },
    LINE,
  );

/** Máscara com pernas de aranha: 0 parada, 1-2 andando, 3 no bote. */
const crawler = () =>
  sheet(
    52,
    48,
    4,
    (layer, frame) => {
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++) {
          const swing = frame === 0 ? 0 : Math.sin(i * 2 + frame * Math.PI) * 4;
          const foot = [26 + s * (13 + i * 5) + swing, 45 - (frame === 3 ? 6 : 0)];
          const knee = [26 + s * (15 + i * 3), 18 + i * 4 - (frame === 3 ? 4 : 0)];
          line(layer, [26 + s * 5, 26], knee, 1.6, SHADE[2]);
          line(layer, knee, foot, (t) => 1.7 - t, SHADE[3]);
        }
      const y = frame === 3 ? 18 : 24 + (frame % 2);
      face(layer, 26, y, 12, 0);
      layer.ellipse(26, y - 11, 4, 3, WINE[1]);
      line(layer, [26, y - 12], [34, y - 20], 1.4, WINE[2]);
      if (frame === 3) {
        layer.ellipse(26, y + 8, 6.4, 5, LINE);
        for (let i = -2; i <= 2; i++)
          layer.polygon(
            [
              [26 + i * 2.4 - 1.2, y + 4],
              [26 + i * 2.4 + 1.2, y + 4],
              [26 + i * 2.4, y + 8],
            ],
            MASK[0],
          );
      } else if (frame) for (const s of [-1, 1]) layer.set(26 + s * 5, y - 1, FLAME[1]);
    },
    LINE,
  );

const mushrooms = () =>
  sheet(
    30,
    24,
    1,
    (layer) => {
      for (const [x, y, size] of [
        [9, 14, 7],
        [21, 11, 8],
        [15, 18, 5],
      ]) {
        rect(layer, x - 1.5, y, x + 2, 23, MASK[2]);
        layer.ellipse(x, y, size, size * 0.66, (_x, _y, u, v) =>
          Math.abs(u * 2.4) % 1 < 0.22 && v < 0 ? MASK[1] : pick(SHADE, 1 + u + v),
        );
      }
    },
    LINE,
  );

const log = () =>
  sheet(
    56,
    26,
    1,
    (layer) => {
      line(layer, [8, 15], [48, 13], 9, (_t, u, x) =>
        pick(WOOD, 1.5 + u * 1.6 + (Math.floor(x) % 7 === 0 ? 0.7 : 0)),
      );
      layer.ellipse(48, 13, 5, 9, (_x, _y, u, v) =>
        Math.floor(Math.hypot(u, v) * 4) % 2 ? WOOD[1] : WOOD[0],
      );
    },
    LINE,
  );
/** Dois pratos de sopa cinza. */
const plates = () =>
  sheet(
    20,
    12,
    2,
    (layer, frame) => {
      layer.ellipse(10, 7, 9, 4.6, MASK[1]);
      layer.ellipse(10, 6, 7, 3.2, frame ? '#8c8894' : MASK[2]);
      if (!frame) layer.ellipse(8, 5.5, 2, 1, MASK[0]);
    },
    LINE,
  );

const chandelier = () =>
  sheet(
    112,
    70,
    1,
    (layer) => {
      line(layer, [56, 0], [56, 26], 1.4, MASK[3]);
      layer.stroke(
        (t) => [10 + t * 92, 34 + Math.sin(t * Math.PI) * 14],
        () => 2.6,
        (_t, u) => pick(WINE, 1.4 + u),
      );
      layer.stroke(
        (t) => [26 + t * 60, 22 + Math.sin(t * Math.PI) * 11],
        () => 2,
        (_t, u) => pick(WINE, 1.8 + u),
      );
      for (let i = 0; i < 9; i++) {
        const t = i / 8;
        const [x, y] = [10 + t * 92, 34 + Math.sin(t * Math.PI) * 14];
        rect(layer, x - 1.6, y - 11, x + 1.6, y - 1, MASK[0]);
        layer.ellipse(x, y - 14, 1.8, 3.4, FLAME[i % 2]);
        line(layer, [x, y + 2], [x, y + 9 + (i % 3) * 3], 0.9, MASK[1]);
        layer.ellipse(x, y + 11 + (i % 3) * 3, 1.8, 2.6, MASK[0]);
      }
      layer.ellipse(56, 54, 5, 7, (_x, _y, u, v) => pick(WINE, 1.2 + u + v));
    },
    LINE,
  );

const door = () =>
  sheet(
    36,
    150,
    2,
    (layer, frame) => {
      if (frame) {
        for (let i = 0; i < 9; i++)
          line(
            layer,
            [4 + hash2(i, 1) * 28, 144 - hash2(i, 2) * 10],
            [4 + hash2(i, 3) * 28, 147],
            3,
            (_t, u) => pick(WOOD, 1.6 + u),
          );
        return;
      }
      rect(layer, 6, 6, 30, 148, (x, y) =>
        x % 8 < 1 || y % 37 < 2
          ? WOOD[4]
          : pick(WOOD, 1.4 + (fractalNoise(x / 2, y / 20) - 0.5) * 2),
      );
      for (const y of [24, 76, 128]) rect(layer, 4, y, 32, y + 5, SHADE[1]);
      face(layer, 18, 60, 9, 0);
    },
    LINE,
  );

const rubble = () =>
  sheet(
    34,
    30,
    3,
    (layer, frame) => {
      const [a, b] = [hash2(frame, 1) * 5, hash2(frame, 2) * 5];
      layer.polygon(
        [
          [4 + a, 8],
          [18, 2 + b],
          [31, 10 + a],
          [27, 25],
          [11, 28 - b],
          [2, 19],
        ],
        (x, y) => pick(SHADE, 1 + (x + y) / 26 + (fractalNoise(x / 3, y / 3) - 0.5) * 1.6),
      );
    },
    LINE,
  );

export const UMBRAVEL_ART = {
  tree: tree(0),
  'tree-bent': tree(1),
  castle,
  crawler,
  mushrooms,
  log,
  plates,
  chandelier,
  door,
  rubble,
  morvan,
};
