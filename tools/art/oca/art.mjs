import { hash2 } from '../cells.mjs';
import { bezier } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { pick } from '../roots/props.mjs';
import { line, rect, sheet } from '../sheet.mjs';

// Oca: #4A4A4A, #8A8A8A e #CFCFCF. Mais nada.
export const GRAY = ['#dedede', '#cfcfcf', '#acacac', '#8a8a8a', '#6a6a6a', '#4a4a4a', '#333333'];
const LINE = '#262626';
const grain = (x, y, size = 6) => fractalNoise(x / size, y / size) - 0.5;

const house = () =>
  sheet(
    120,
    130,
    1,
    (layer) => {
      rect(layer, 14, 58, 106, 126, (x, y) =>
        pick(GRAY, 2 + (x - 60) / 60 + grain(x, y) * 1.2 + (y % 11 === 0 ? 0.6 : 0)),
      );
      layer.polygon(
        [
          [2, 62],
          [30, 12],
          [92, 12],
          [118, 62],
        ],
        (x, y) => pick(GRAY, 3.6 + ((y + Math.floor(x / 9) * 3) % 9 < 1.6 ? 1 : 0) + (x - 60) / 50),
      );
      rect(layer, 78, 4, 90, 30, (x) => pick(GRAY, 3 + (x - 78) / 8));
      // A porta ficou aberta, e a luz de dentro também é cinza.
      rect(layer, 48, 82, 72, 126, GRAY[5]);
      rect(layer, 51, 85, 69, 126, GRAY[6]);
      layer.polygon(
        [
          [72, 82],
          [84, 88],
          [84, 126],
          [72, 126],
        ],
        (x, y) => pick(GRAY, 3 + (y % 14 < 1 ? 1 : 0)),
      );
      for (const x of [30, 92]) {
        rect(layer, x - 9, 76, x + 9, 96, GRAY[4]);
        rect(layer, x - 7, 78, x + 7, 94, (px, y) =>
          Math.abs(px - x) < 1 || Math.abs(y - 86) < 1 ? GRAY[4] : GRAY[0],
        );
      }
    },
    LINE,
  );

/** Mesa posta para quatro: a sopa ainda cheia. */
const table = () =>
  sheet(
    96,
    52,
    1,
    (layer) => {
      for (const x of [14, 78]) rect(layer, x, 26, x + 5, 50, GRAY[5]);
      layer.polygon(
        [
          [8, 14],
          [88, 14],
          [94, 32],
          [2, 32],
        ],
        (x, y) => pick(GRAY, 1.2 + (y - 14) / 16 + grain(x, y, 4)),
      );
      rect(layer, 2, 32, 94, 36, GRAY[4]);
      for (const x of [20, 38, 58, 76]) {
        layer.ellipse(x, 22, 7, 3.6, GRAY[0]);
        layer.ellipse(x, 21.4, 5, 2.4, GRAY[3]);
        line(layer, [x + 9, 19], [x + 10, 25], 0.7, GRAY[4]);
      }
      layer.ellipse(48, 13, 6, 6, (_x, _y, u, v) => pick(GRAY, 3 + u + v));
      for (const x of [10, 86]) rect(layer, x - 6, 36, x + 6, 48, GRAY[4]);
    },
    LINE,
  );

const tree = () =>
  sheet(
    84,
    112,
    1,
    (layer) => {
      layer.stroke(
        bezier([42, 110], [38, 86], [46, 70], [42, 46]),
        (t) => 7 - t * 3,
        (_t, u) => pick(GRAY, 4 + u),
      );
      for (const [x, y, r] of [
        [24, 40, 19],
        [60, 38, 20],
        [42, 22, 22],
        [40, 48, 18],
      ])
        layer.ellipse(x, y, r, r * 0.82, (px, py, u, v) =>
          pick(GRAY, 2.7 + u * 0.9 + v * 1.1 + grain(px, py, 4) * 2),
        );
    },
    LINE,
  );

/** A pipa parada no ar, com a linha solta. */
const kite = () =>
  sheet(
    52,
    132,
    1,
    (layer) => {
      layer.polygon(
        [
          [26, 2],
          [46, 24],
          [26, 52],
          [6, 24],
        ],
        (x, y) => pick(GRAY, x < 26 === y < 24 ? 1 : 2.4),
      );
      line(layer, [26, 2], [26, 52], 0.8, GRAY[5]);
      line(layer, [6, 24], [46, 24], 0.8, GRAY[5]);
      layer.stroke(bezier([26, 52], [14, 76], [38, 98], [24, 128]), () => 0.6, GRAY[4]);
      for (const [x, y] of [
        [21, 68],
        [27, 84],
        [30, 100],
      ])
        layer.polygon(
          [
            [x - 5, y - 3],
            [x, y],
            [x - 5, y + 3],
            [x + 5, y + 3],
            [x, y],
            [x + 5, y - 3],
          ],
          GRAY[2],
        );
    },
    LINE,
  );

/** Letras tortas, cada linha pior que a de cima. */
const FONT = {
  S: '111100111001111',
  O: '111101101101111',
  M: '101111111101101',
  A: '010101111101101',
  I: '111010010010111',
  U: '101101101101111',
  P: '111101111100100',
  C: '111100100100111',
  ' ': '000000000000000',
};
const wall = () =>
  sheet(
    212,
    118,
    1,
    (layer) => {
      rect(layer, 4, 6, 208, 116, (x, y) => {
        const row = Math.floor(y / 12);
        const seam = y % 12 === 0 || (x + (row % 2) * 11) % 22 === 0;
        return pick(GRAY, 2.3 + (seam ? 0.8 : 0) + grain(x, y) * 1.2 + (x - 106) / 200);
      });
      rect(layer, 1, 2, 211, 8, GRAY[4]);
      const text = 'SO MAIS UM POUCO ';
      for (let row = 0; row < 14; row++) {
        const wild = row / 14;
        let x = 9 + hash2(row, 4) * 6;
        for (let i = 0; x < 200; i++) {
          const shape = FONT[text[i % text.length]] ?? FONT[' '];
          const y = 12 + row * 7 + (hash2(i, row) - 0.5) * wild * 7;
          for (let k = 0; k < 15; k++)
            if (shape[k] === '1')
              layer.set(
                x + (k % 3) + (hash2(k, i, row) - 0.5) * wild * 1.6,
                y + Math.floor(k / 3),
                GRAY[row % 3 ? 5 : 6],
              );
          x += 4 + wild * hash2(i, 9, row) * 2;
        }
      }
    },
    LINE,
  );

/**
 * O Resto: um corpo feito de todos. 0-1 parado, 2 braços abertos, 3 abraçando, 4 caindo para a
 * frente, 5 sentado.
 */
const rest = () =>
  sheet(
    208,
    176,
    6,
    (layer, frame) => {
      const sits = frame === 5;
      const open = [0.3, 0.36, 1.05, 0.55, 0.7, 0.12][frame];
      const lean = [0, 0, 0, 0, 26, 0][frame];
      const down = sits ? 44 : frame === 4 ? 16 : frame === 1 ? 2 : 0;
      const body = [104 + lean * 0.5, 100 + down * 0.6];
      const head = [104 + lean, 42 + down];
      const flesh = (light) => (x, y) =>
        pick(GRAY, light + (x - 104) / 80 + grain(x, y, 8) * 2.2 + (y - 60) / 130);
      if (sits) {
        for (const s of [-1, 1])
          layer.stroke(
            bezier(
              [104 + s * 26, 142],
              [104 + s * 60, 130],
              [104 + s * 66, 158],
              [104 + s * 34, 168],
            ),
            () => 12,
            (_t, u) => pick(GRAY, 3.4 + u),
          );
      } else
        for (const s of [-1, 1])
          layer.stroke(
            bezier(
              [104 + s * 24, 128],
              [104 + s * 32, 144],
              [104 + s * 24, 156],
              [104 + s * 30, 172],
            ),
            (t) => 17 - t * 4,
            (_t, u) => pick(GRAY, 3.6 + u),
          );
      layer.ellipse(body[0], body[1], 56, 52, flesh(2.4));
      // Os braços, compridos o bastante para abraçar uma casa.
      for (const s of [-1, 1]) {
        const from = [body[0] + s * 42, body[1] - 26];
        const hand =
          frame === 3
            ? [body[0] + s * 14, body[1] + 32]
            : [body[0] + s * (46 + open * 50), body[1] + 46 - open * 74];
        const elbow = [body[0] + s * (72 + open * 16), body[1] + 14 - open * 34];
        layer.stroke(
          bezier(from, elbow, elbow, hand),
          (t) => 15 - t * 4,
          (_t, u, x, y) => pick(GRAY, 2.6 + u + grain(x, y) * 1.4),
        );
        for (let i = 0; i < 5; i++) {
          const a = (frame === 2 ? -Math.PI / 2 + s * 0.5 : Math.PI / 2) + (i - 2) * 0.36;
          line(
            layer,
            hand,
            [hand[0] + Math.cos(a) * 18, hand[1] + Math.sin(a) * 18],
            (t) => 4 - t * 2,
            (_t, u) => pick(GRAY, 2 + u),
          );
        }
      }
      layer.ellipse(head[0], head[1] + 6, 27, 27, flesh(1.6));
      // Gente dentro dele: rostos sem expressão e mãos no meio de um gesto.
      for (let i = 0; i < 17; i++) {
        const a = i * 2.4;
        const far = Math.sqrt((i + 1) / 18) * 0.86;
        const [x, y] = [body[0] + Math.cos(a) * far * 46, body[1] + 2 + Math.sin(a) * far * 40];
        if (i % 4 === 3) {
          for (let k = 0; k < 4; k++)
            line(layer, [x, y], [x + (k - 1.5) * 3.4, y - 8], (t) => 1.6 - t * 0.7, GRAY[1]);
          layer.ellipse(x, y + 1, 3.6, 3.2, GRAY[1]);
          continue;
        }
        layer.ellipse(x, y, 7, 8.4, (_x, _y, u, v) => pick(GRAY, 1 + u + v * 0.8 + (i % 3) * 0.5));
        for (const s of [-1, 1])
          rect(layer, x + s * 2.6 - 1, y - 1.5, x + s * 2.6 + 1, y + 0.5, GRAY[6]);
        if (i % 2) layer.ellipse(x, y + 4, 1.6, 1.2, GRAY[5]);
        else line(layer, [x - 1.6, y + 4], [x + 1.6, y + 4], 0.7, GRAY[5]);
      }
      // O rosto dele mesmo não está bravo.
      for (const s of [-1, 1]) {
        layer.ellipse(head[0] + s * 10, head[1] + 4, 5, sits ? 1.2 : 6, GRAY[6]);
        if (!sits) layer.ellipse(head[0] + s * 10, head[1] + 6, 1.8, 2, GRAY[0]);
        line(layer, [head[0] + s * 16, head[1] - 5], [head[0] + s * 5, head[1] - 9], 1.4, GRAY[5]);
      }
      if (sits)
        layer.stroke(
          (t) => [head[0] - 6 + t * 12, head[1] + 17 + Math.sin(t * Math.PI) * 2],
          () => 1,
          GRAY[5],
        );
      else layer.ellipse(head[0], head[1] + 19, 5, frame === 2 || frame === 4 ? 6 : 2, GRAY[6]);
    },
    LINE,
  );

const dust = () =>
  sheet(64, 28, 1, (layer) => {
    layer.ellipse(32, 14, 31, 13, (x, y, u, v) =>
      Math.hypot(u, v) + grain(x, y, 4) > 1 ? null : GRAY[(x + y) % 7 ? 1 : 0],
    );
    for (let i = 0; i < 9; i++)
      line(layer, [10 + i * 5, 11 + (i % 3) * 2], [12 + i * 5, 17 - (i % 2) * 3], 0.7, GRAY[4]);
  });

export const OCA_ART = { house, table, tree, kite, wall, rest, dust };
