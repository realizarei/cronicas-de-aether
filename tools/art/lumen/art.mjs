import { bezier } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { pick } from '../roots/props.mjs';
import { line, rect, sheet } from '../sheet.mjs';

// Lúmen: #DCE3F0, #F7F7FB e #B9C4E0. O escuro do andar de baixo é o mesmo azul, sem luz.
export const WHITE = ['#ffffff', '#f7f7fb', '#e8ecf6', '#dce3f0', '#b9c4e0', '#8f9cc4', '#6673a0'];
export const DEEP = ['#8f9cc4', '#6673a0', '#495482', '#333c64', '#232a4a', '#161b34'];
export const BLUSH = ['#ffe9ee', '#f6c9d6', '#dc9ab4', '#a86a90'];
const WOOD = ['#d8cce0', '#a898b8', '#7c6c94', '#54486c'];
const LINE = '#7f8cb8';
const INK = '#141830';

/** Casa perfeita: cúpula, colunas e nenhuma rachadura. */
const house = () =>
  sheet(
    128,
    142,
    1,
    (layer) => {
      layer.ellipse(64, 52, 45, 40, (_x, _y, u, v) =>
        v > 0.1 ? null : pick(WHITE, 1.4 + u * 1.6 + v),
      );
      for (let i = -3; i <= 3; i++)
        layer.stroke(
          (t) => [64 + i * 13 * Math.sin((t * Math.PI) / 2), 13 + t * 40],
          () => 0.6,
          WHITE[4],
        );
      layer.ellipse(64, 11, 4, 5, WHITE[0]);
      rect(layer, 10, 54, 118, 62, (_x, y) => WHITE[y < 57 ? 0 : 3]);
      rect(layer, 16, 62, 112, 136, (x) => pick(WHITE, 1.6 + (x - 64) / 44));
      for (const x of [18, 38, 84, 104])
        rect(layer, x, 62, x + 7, 136, (px) => WHITE[px < x + 2 ? 0 : px < x + 5 ? 2 : 4]);
      rect(layer, 8, 134, 120, 141, (_x, y) => WHITE[y < 137 ? 1 : 4]);
      layer.ellipse(64, 94, 13, 15, WHITE[0]);
      rect(layer, 51, 94, 77, 136, WHITE[0]);
      layer.ellipse(64, 95, 10, 12, WHITE[4]);
      rect(layer, 54, 95, 74, 136, (x, y) =>
        x === 64 ? WHITE[5] : pick(WHITE, 3.4 + (y - 95) / 60),
      );
      layer.ellipse(70, 114, 1.4, 1.4, WHITE[6]);
      for (const x of [31, 97]) layer.ellipse(x, 88, 4.6, 9, WHITE[4]);
    },
    LINE,
  );

const fountain = () =>
  sheet(
    120,
    96,
    2,
    (layer, frame) => {
      layer.ellipse(60, 76, 57, 18, WHITE[4]);
      layer.ellipse(60, 71, 57, 18, (_x, _y, u, v) =>
        Math.hypot(u, v) > 0.88 ? WHITE[0] : WHITE[3],
      );
      layer.ellipse(60, 72, 47, 13, (x, y) =>
        Math.sin(x / 5 + frame * 2.5 + y) > 0.6 ? WHITE[0] : '#cfe0f8',
      );
      rect(layer, 55, 34, 65, 72, (x) => pick(WHITE, 1 + (x - 55) / 3));
      layer.ellipse(60, 36, 24, 7, (_x, _y, _u, v) => WHITE[v < 0 ? 0 : 3]);
      for (const s of [-1, 0, 1])
        layer.stroke(
          bezier([60, 14], [60 + s * 14, 2], [60 + s * 25, 20], [60 + s * 24, 36]),
          () => 1.8,
          (t) => ((t * 9 + frame) % 2 < 1 ? WHITE[0] : '#cfe0f8'),
        );
      for (const s of [-1, 1])
        layer.stroke(
          bezier([60 + s * 22, 38], [60 + s * 34, 46], [60 + s * 38, 56], [60 + s * 38, 68]),
          () => 2,
          (t) => ((t * 9 + frame) % 2 < 1 ? WHITE[0] : '#cfe0f8'),
        );
    },
    LINE,
  );

/** Estátua sem rosto. */
const statue = () =>
  sheet(
    50,
    100,
    1,
    (layer) => {
      rect(layer, 7, 84, 43, 99, (_x, y) => WHITE[y < 87 ? 0 : 3]);
      layer.polygon(
        [
          [16, 36],
          [34, 36],
          [41, 85],
          [9, 85],
        ],
        (x, y) => pick(WHITE, 1.6 + Math.sin(x / 2.4 + y / 30) * 0.9 + (x - 25) / 14),
      );
      layer.ellipse(25, 22, 9, 11, (_x, _y, u, v) => pick(WHITE, 1.2 + u * 1.3 + v));
      for (const s of [-1, 1])
        layer.stroke(
          bezier([25 + s * 9, 40], [25 + s * 19, 50], [25 + s * 14, 60], [25 + s * 2, 56]),
          () => 3.6,
          (_t, u) => pick(WHITE, 1.8 + u),
        );
      layer.ellipse(25, 7, 10, 2.6, (_x, _y, u, v) => (Math.hypot(u, v) > 0.55 ? WHITE[0] : null));
    },
    LINE,
  );

const flowers = () =>
  sheet(
    72,
    34,
    1,
    (layer) => {
      for (let i = 0; i < 15; i++) {
        const [x, y] = [5 + ((i * 29) % 62), 9 + ((i * 11) % 18)];
        line(layer, [x, y], [x, 32], 0.7, WHITE[4]);
        for (let k = 0; k < 5; k++)
          layer.ellipse(
            x + Math.cos(k * 1.26) * 3,
            y + Math.sin(k * 1.26) * 2.4,
            2.4,
            2,
            i % 4 ? WHITE[0] : BLUSH[0],
          );
        layer.ellipse(x, y, 1.4, 1.2, BLUSH[1]);
      }
    },
    LINE,
  );

/** Cama: vazia, com alma, riscada e a primeira, de madeira arranhada. */
const bed = () =>
  sheet(
    76,
    92,
    4,
    (layer, frame) => {
      const first = frame === 3;
      const frameRamp = first ? WOOD : [WHITE[2], WHITE[4], WHITE[5], WHITE[6]];
      rect(layer, 8, 10, 68, 34, (x, y) =>
        pick(
          frameRamp,
          0.8 + (y - 10) / 14 + (first ? (fractalNoise(x / 2, y / 14) - 0.5) * 2 : 0),
        ),
      );
      rect(layer, 12, 28, 64, 84, (x, y) =>
        pick(first ? WOOD : WHITE, first ? 2 : 1.4 + (x - 38) / 34 + (y - 28) / 60),
      );
      rect(layer, 8, 78, 68, 88, (x, y) => pick(frameRamp, 1.4 + (y - 78) / 6));
      if (!first) {
        layer.ellipse(38, 38, 17, 8, WHITE[0]);
        if (frame === 0 || frame === 2)
          layer.polygon(
            [
              [13, 54],
              [34, 50],
              [63, 60],
              [63, 78],
              [13, 78],
            ],
            (x, y) => pick(WHITE, 2.4 + Math.sin(x / 5 + y / 6) * 0.7),
          );
        if (frame === 1) {
          layer.ellipse(38, 37, 10, 10, (_x, _y, u, v) => pick(WHITE, 0.4 + u + v));
          for (const s of [-1, 1])
            line(layer, [38 + s * 4 - 1.6, 38], [38 + s * 4 + 1.6, 38], 0.7, WHITE[6]);
          layer.ellipse(38, 60, 23, 19, (x, _y, u, v) =>
            pick(WHITE, 2 + u + v * 0.8 + (x % 9 === 0 ? 0.6 : 0)),
          );
        }
      } else {
        for (const [x, y] of [
          [18, 40],
          [34, 52],
          [46, 36],
          [24, 64],
        ])
          for (let k = 0; k < 4; k++)
            line(layer, [x + k * 3, y], [x + k * 3 - 3, y + 13], 0.7, WOOD[0]);
      }
      // A plaquinha.
      rect(layer, 27, 15, 49, 24, first ? '#f4e8c8' : WHITE[0]);
      if (frame === 2) {
        line(layer, [28, 23], [48, 16], 0.9, BLUSH[3]);
        layer.stroke(
          (t) => [29 + t * 18, 20 + Math.sin(t * 20) * 2],
          () => 0.7,
          DEEP[2],
        );
      } else
        for (let i = 0; i < 3; i++)
          rect(layer, 31 + i * 5, 17, 34 + i * 5, 22, first ? WOOD[3] : DEEP[1]);
    },
    INK,
  );

/** Caixinhas: vazia, chapéu, meia espada, sapato. */
const box = () =>
  sheet(
    30,
    30,
    4,
    (layer, frame) => {
      if (frame === 1) {
        layer.ellipse(15, 13, 11, 3, WOOD[1]);
        layer.ellipse(15, 9, 6, 5, WOOD[2]);
      }
      if (frame === 2) {
        line(layer, [15, 2], [15, 16], 2, (_t, u) => WHITE[u < 0 ? 0 : 5]);
        rect(layer, 10, 14, 20, 16, WOOD[2]);
      }
      if (frame === 3) {
        layer.ellipse(13, 13, 6, 3.4, BLUSH[2]);
        rect(layer, 15, 6, 20, 13, BLUSH[2]);
      }
      rect(layer, 4, 15, 26, 27, (x, y) => pick(WHITE, 2.6 + (x - 15) / 12 + (y > 24 ? 1 : 0)));
      if (!frame) rect(layer, 6, 15, 24, 18, DEEP[3]);
    },
    INK,
  );

/**
 * O Serafim Primeiro: seis asas cheias de olhos fechados e um sorriso que não muda.
 * 0-1 no ar, 2 braços ao alto, 3 apontando, 4 asas fechadas, 5 asas abertas, 6 caído.
 */
const seraph = () =>
  sheet(
    204,
    204,
    7,
    (layer, frame) => {
      const fallen = frame === 6;
      const spread = [0.7, 0.8, 1, 0.75, 0.22, 1.2, 0.35][frame];
      const [cx, cy] = [102, 74 + (frame === 1 ? 2 : 0) + (fallen ? 40 : 0)];
      const wing = (s, base, long, wide, from) => {
        const a = base * spread + 0.12;
        const tip = [cx + s * Math.cos(a) * long, cy + from - Math.sin(a) * long];
        const bend = [
          cx + s * Math.cos(a) * long * 0.5,
          cy + from - Math.sin(a) * long * 0.62 - 12,
        ];
        for (let i = 9; i >= 0; i--) {
          const t = i / 9;
          const at = [
            cx + s * 8 + (tip[0] - cx - s * 8) * t,
            cy + from + (tip[1] - cy - from) * t - Math.sin(t * Math.PI) * 11,
          ];
          const drop = (1 - t * 0.55) * wide;
          layer.polygon(
            [
              [at[0] - 6, at[1]],
              [at[0] + 6, at[1]],
              [at[0] + s * 7 + 2, at[1] + drop],
              [at[0] + s * 5 - 4, at[1] + drop * 0.94],
            ],
            (x, y) => pick(WHITE, 1.3 + (y - at[1]) / drop + ((x + i) % 3 ? 0 : 0.8)),
          );
        }
        layer.stroke(
          bezier([cx + s * 8, cy + from], bend, bend, tip),
          (t) => 5 - t * 3,
          (_t, u) => pick(WHITE, 0.6 + u),
        );
        for (let k = 1; k < 4; k++) {
          const t = k / 4;
          const [x, y] = [
            cx + s * 8 + (tip[0] - cx - s * 8) * t,
            cy + from + (tip[1] - cy - from) * t + 8,
          ];
          const seen = frame === 5 || frame === 2;
          layer.ellipse(x, y, 4.6, seen ? 3.4 : 1, seen ? WHITE[0] : WHITE[5]);
          if (seen) layer.ellipse(x, y, 1.9, 2, '#5a74c8');
        }
      };
      for (const s of [-1, 1]) {
        wing(s, 1.02, 92, 34, -14);
        wing(s, 0.36, 88, 38, -4);
        wing(s, -0.34, 72, 34, 8);
      }
      // Manto que não termina em pés.
      layer.polygon(
        [
          [cx - 13, cy - 8],
          [cx + 13, cy - 8],
          [cx + 22, cy + 46],
          [cx + 30, 170],
          [cx + 14, 162],
          [cx, 176],
          [cx - 14, 162],
          [cx - 30, 170],
          [cx - 22, cy + 46],
        ],
        (x, y) =>
          pick(
            WHITE,
            1.7 + Math.sin((x - cx) / (3 + (y - cy) / 30)) * 0.9 + (x - cx) / 40 + (y - cy) / 140,
          ),
      );
      for (let i = 0; i < 4; i++) layer.ellipse(cx, cy + 14 + i * 16, 3, 4, BLUSH[i % 2 ? 0 : 1]);
      for (const s of [-1, 1]) {
        const hand = { 2: [s * 30, -58], 3: [s > 0 ? 52 : -22, s > 0 ? -8 : 22], 5: [s * 40, 6] }[
          frame
        ] ?? [s * 13, 24];
        const to = [cx + hand[0], cy + hand[1]];
        layer.stroke(
          bezier([cx + s * 12, cy - 2], [cx + s * 26, cy + 8], [to[0] + s * 8, to[1] + 10], to),
          (t) => 5.6 - t * 2,
          (_t, u) => pick(WHITE, 1.7 + u),
        );
        layer.ellipse(to[0], to[1], 4, 4, BLUSH[0]);
        for (let i = 0; i < 4; i++) {
          const a = (hand[1] < 0 ? -Math.PI / 2 : Math.PI / 2) + (i - 1.5) * 0.3;
          line(
            layer,
            to,
            [to[0] + Math.cos(a) * 9, to[1] + Math.sin(a) * 9],
            (t) => 1.5 - t * 0.6,
            BLUSH[0],
          );
        }
      }
      // Rosto liso, com o sorriso pintado largo demais.
      const y = cy - 26;
      layer.ellipse(cx, y - 3, 17, 17, (px) => pick(WHITE, 3 + (Math.floor(px) % 4 ? 0 : 0.8)));
      layer.ellipse(cx, y, 13.5, 16, (_x, _y, u, v) => pick(WHITE, 0.3 + u + v * 0.6));
      // Na hora do golpe, os olhos abrem. Era melhor quando estavam fechados.
      const wakes = frame === 2 || frame === 5;
      if (wakes) {
        for (const s of [-1, 1]) {
          layer.ellipse(cx + s * 6, y - 3, 4, 5.4, INK);
          layer.ellipse(cx + s * 6, y - 3, 1.4, 1.8, '#8fc4ff');
        }
        layer.ellipse(cx, y + 7, 9.4, 5.6, (_x, _y, _u, v) => (v < -0.25 ? null : INK));
        for (let i = -3; i <= 3; i++)
          rect(layer, cx + i * 2.5 - 0.9, y + 6, cx + i * 2.5 + 0.9, y + 9, WHITE[0]);
      }
      for (const s of wakes ? [] : [-1, 1]) {
        layer.stroke(
          (t) => [cx + s * 6 - 3.6 + t * 7.2, y - 2 - Math.sin(t * Math.PI) * 2.6],
          () => 0.9,
          fallen ? WHITE[6] : '#5a74c8',
        );
        layer.ellipse(cx + s * 8, y + 5, 2.6, 1.6, BLUSH[0]);
      }
      if (!wakes)
        layer.stroke(
          (t) => [cx - 8.5 + t * 17, y + 5 + Math.sin(t * Math.PI) * 5.4],
          () => 1.1,
          '#5a74c8',
        );
      if (fallen)
        layer.stroke(
          bezier([cx + 2, y - 15], [cx - 3, y - 5], [cx + 5, y + 2], [cx, y + 15]),
          () => 0.8,
          WHITE[6],
        );
      // Três auréolas, uma dentro da outra.
      for (const [r, lift] of [
        [25, 0],
        [18, -5],
        [11, -9],
      ])
        for (let i = 0; i < 90; i++) {
          const a = (i / 90) * Math.PI * 2;
          layer.ellipse(
            cx + Math.cos(a) * r,
            y - 20 + lift + Math.sin(a) * r * 0.28,
            1,
            1,
            i % 9 ? WHITE[0] : '#8fa4d8',
          );
        }
    },
    LINE,
    26,
    0.92,
  );

export const LUMEN_ART = { house, fountain, statue, flowers, bed, box, seraph };
