import { bezier } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { pick } from '../roots/props.mjs';
import { line, rect, sheet } from '../sheet.mjs';

// O fim: a noite da Estrela, #08060D do Devorador e o dourado, que é só dela.
export const NIGHT = ['#b8a8e8', '#7c6cb8', '#544888', '#3a3264', '#262046', '#17132e', '#0c0a1a'];
export const GOLD = ['#fffbe0', '#ffe9a0', '#ffd166', '#d89c48', '#8c5c40'];
export const HOME = ['#f8dcb0', '#dca878', '#b07850', '#7c5040', '#523634', '#362428'];
export const CLOTH = ['#e0705c', '#b84848', '#84303c', '#541f30'];
const INK = '#0c0a1a';
const LINE = '#24161c';

/** A porta sobre Aurora: duas folhas de céu, com a luz saindo pela fresta. */
const door = () =>
  sheet(
    150,
    190,
    2,
    (layer, frame) => {
      layer.ellipse(75, 76, 62, 70, (_x, _y, u, v) => pick(GOLD, 1.8 + u + v));
      rect(layer, 13, 76, 137, 186, (x) => pick(GOLD, 1.8 + (x - 75) / 62));
      layer.ellipse(75, 78, 52, 60, INK);
      rect(layer, 23, 78, 127, 186, INK);
      const gap = frame ? 21 : 2;
      for (const s of [-1, 1])
        layer.polygon(
          s < 0
            ? [
                [24, 78],
                [30, 48],
                [48, 28],
                [75 - gap, 20 + gap * 0.3],
                [75 - gap, 186],
                [24, 186],
              ]
            : [
                [126, 78],
                [120, 48],
                [102, 28],
                [75 + gap, 20 + gap * 0.3],
                [75 + gap, 186],
                [126, 186],
              ],
          (x, y) => {
            const stars = Math.sin(x * 12.9 + y * 78.2) * 43758.5;
            if (stars - Math.floor(stars) > 0.985) return GOLD[0];
            const panel =
              Math.abs(((y - 40) % 48) - 24) > 21 || Math.abs(Math.abs(x - 75) - 28) > 19;
            return pick(
              NIGHT,
              (panel ? 2 : 3.2) + (fractalNoise(x / 9, y / 9) - 0.5) * 1.5 + (x - 75) / 90,
            );
          },
        );
      rect(layer, 75 - gap, 24, 75 + gap, 186, (x) => pick(GOLD, Math.abs(x - 75) / 9));
      for (let i = 0; i < 18; i++) {
        const a = Math.PI + (i / 17) * Math.PI;
        const at = [75 + Math.cos(a) * 58, 76 + Math.sin(a) * 65];
        for (let k = 0; k < 4; k++) {
          const b = (k / 4) * Math.PI * 2;
          line(
            layer,
            at,
            [at[0] + Math.cos(b) * 5, at[1] + Math.sin(b) * 5],
            (t) => 1.8 - t * 1.5,
            GOLD[0],
          );
        }
      }
    },
    INK,
  );

/** As mãos do Viajante: fechadas na Estrela, com mais uma luz e abertas. */
const hands = () =>
  sheet(
    300,
    170,
    3,
    (layer, frame) => {
      const open = frame === 2;
      const skin = ['#e8c4ac', '#bc8c80', '#865e66', '#54404e'];
      const coat = ['#5c5480', '#403a60', '#2a2644', '#1a182e'];
      const [cx, cy] = [150, open ? 64 : 82];
      const star = (r) => {
        for (let i = 0; i < 9; i++) {
          const a = -Math.PI / 2 + (i / 9) * Math.PI * 2;
          const far = i % 2 ? r * 0.8 : r * 1.25;
          layer.polygon(
            [
              [cx + Math.cos(a - 0.34) * r * 0.5, cy + Math.sin(a - 0.34) * r * 0.5],
              [cx + Math.cos(a) * far, cy + Math.sin(a) * far],
              [cx + Math.cos(a + 0.34) * r * 0.5, cy + Math.sin(a + 0.34) * r * 0.5],
            ],
            (x, y) => pick(GOLD, Math.hypot(x - cx, y - cy) / r),
          );
        }
        layer.ellipse(cx, cy, r * 0.62, r * 0.62, (_x, _y, u, v) => pick(GOLD, Math.hypot(u, v)));
      };
      star(open ? 30 : frame ? 44 : 36);
      for (const s of [-1, 1]) {
        const wrist = [cx + s * (open ? 82 : 62), 136];
        layer.stroke(
          bezier([cx + s * 148, 176], [cx + s * 122, 160], [cx + s * 98, 150], wrist),
          (t) => 28 - t * 10,
          (_t, u, x, y) => pick(coat, 1.3 + u + Math.sin(x / 8 + y / 6) * 0.4),
        );
        const palm = [cx + s * (open ? 42 : 34), open ? 120 : 104];
        layer.stroke(
          bezier(wrist, [wrist[0] - s * 14, 128], [palm[0] + s * 10, palm[1] + 8], palm),
          (t) => 17 + t * 3,
          (_t, u) => pick(skin, 1.3 + u),
        );
        for (let i = 0; i < 4; i++) {
          const root = [palm[0] - s * 6, palm[1] - 14 + i * 10];
          const tip = open
            ? [cx + s * (14 - i * 4), 102 + i * 9]
            : [cx - s * (20 - Math.abs(i - 1.5) * 4), 58 + i * 15];
          const knuckle = open
            ? [palm[0] - s * 20, palm[1] - 12 + i * 9]
            : [cx + s * 24, 46 + i * 15];
          layer.stroke(
            bezier(root, knuckle, [knuckle[0] - s * 8, knuckle[1]], tip),
            (t) => 7.4 - t * 2,
            (_t, u) => pick(skin, 1 + u + i * 0.16),
          );
        }
        layer.stroke(
          bezier(
            [palm[0], palm[1] - 10],
            [palm[0] + s * 4, palm[1] - 32],
            [palm[0] - s * 4, palm[1] - 44],
            [palm[0] - s * (open ? -10 : 14), palm[1] - 54],
          ),
          (t) => 8 - t * 2.4,
          (_t, u) => pick(skin, 0.9 + u),
        );
      }
    },
    INK,
  );

const table = () =>
  sheet(
    104,
    70,
    2,
    (layer, frame) => {
      for (const x of [16, 82]) rect(layer, x, 34, x + 6, 68, HOME[4]);
      layer.ellipse(52, 32, 49, 15, (x, y, u, v) =>
        v > 0.4 ? HOME[3] : pick(HOME, 1.4 + u + v + (fractalNoise(x / 9, y / 2) - 0.5)),
      );
      layer.ellipse(52, 30, 36, 10, (x, y) =>
        (x + y) % 11 < 1 || (x - y + 99) % 11 < 1 ? CLOTH[1] : '#f8ecd8',
      );
      for (const x of [28, 76]) {
        layer.ellipse(x, 30, 9, 4, '#ffffff');
        layer.ellipse(x, 29.5, 6, 2.4, '#e4dcd4');
        rect(layer, x + 9, 22, x + 13, 28, '#ffffff');
      }
      const tall = frame ? 3 : 14;
      rect(layer, 49, 28 - tall, 54, 29, '#fff6e0');
      if (!frame) layer.ellipse(51.5, 10, 2.2, 4.4, GOLD[1]);
      else layer.ellipse(51.5, 28, 6, 2, '#fff6e0');
    },
    LINE,
  );

/** A cama da Maelis: vazia e com ela dentro. */
const bed = () =>
  sheet(
    92,
    72,
    2,
    (layer, frame) => {
      rect(layer, 4, 4, 88, 32, (x, y) =>
        pick(HOME, 2 + (y - 4) / 20 + (fractalNoise(x / 2, y / 12) - 0.5) * 1.4),
      );
      rect(layer, 8, 22, 84, 62, '#f8ecd8');
      layer.ellipse(46, 27, 25, 8, '#ffffff');
      if (frame) {
        layer.ellipse(46, 23, 14, 11, (_x, _y, u, v) =>
          pick(['#ffffff', '#e0dce8', '#b4acc4'], 0.5 + u + v),
        );
        layer.ellipse(46, 26, 9, 9, (_x, _y, u, v) =>
          pick(['#f8d8c4', '#dcac9c', '#a87c7c'], 0.7 + u + v * 0.7),
        );
        for (const s of [-1, 1])
          line(layer, [46 + s * 4 - 1.6, 26], [46 + s * 4 + 1.6, 26], 0.7, LINE);
        layer.stroke(
          (t) => [43 + t * 6, 30.5 + Math.sin(t * Math.PI)],
          () => 0.7,
          '#a85c5c',
        );
      }
      layer.polygon(
        [
          [8, 37],
          [84, 37],
          [86, 66],
          [6, 66],
        ],
        (x, y) => {
          const patch = (Math.floor(x / 13) + Math.floor(y / 11)) % 3;
          return x % 13 < 1 || y % 11 < 1 ? HOME[0] : [CLOTH[1], HOME[1], '#7c8cb0'][patch];
        },
      );
      rect(layer, 4, 62, 88, 70, HOME[3]);
    },
    LINE,
  );

const chair = () =>
  sheet(
    32,
    42,
    1,
    (layer) => {
      for (const x of [6, 23]) rect(layer, x, 2, x + 3, 40, HOME[3]);
      for (const y of [6, 13]) rect(layer, 6, y, 26, y + 3, HOME[2]);
      layer.ellipse(16, 25, 12, 5, (_x, _y, u, v) => pick(HOME, 1.6 + u + v));
    },
    LINE,
  );

/** A caverna do peito dele: luz presa, com um nó de escuro em volta. */
const cage = () =>
  sheet(
    52,
    64,
    3,
    (layer, frame) => {
      layer.ellipse(26, 36, 13, 15, (_x, _y, u, v) => pick(GOLD, Math.hypot(u, v) * 1.7));
      for (let i = 0; i < 7 - frame * 2; i++) {
        const x = 5 + i * 7;
        layer.stroke(
          bezier([x, 62], [x - 7, 40], [52 - x, 30], [26 + (i - 3) * 2, 4]),
          (t) => 3.6 - t * 1.4,
          (_t, u) => (u < -0.5 ? '#35304c' : '#08060d'),
        );
      }
    },
    '#08060d',
  );

export const LAST_ART = { door, hands, table, bed, chair, cage };
