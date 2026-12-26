// Desenha Arenária em public/assets/arena. Uso: node tools/art/arena.mjs [prévias] [só este desenho]
import { bezier } from './layer.mjs';
import { createRandom, fractalNoise, rampColor } from './noise.mjs';
import { Canvas } from './png.mjs';
import { saveKingdom } from './saveKingdom.mjs';
import { fill, line, rect, sheet } from './sheet.mjs';

// Fim de tarde: areia de cobre, pedra rosada, toldos vermelhos e azuis.
const SAND = ['#f4d09a', '#e2b078', '#c88e5e', '#a66e4c', '#7c5042', '#523638'];
const STONE = ['#e8cdb8', '#c8a494', '#a07c78', '#785a62', '#543f4e', '#382b3a'];
const WOOD = ['#d8a070', '#b0784c', '#86563c', '#5e3c34', '#3e2830'];
const RED = ['#f08a6c', '#d0524c', '#98343f', '#682836'];
const BLUE = ['#8cb8dc', '#5a86b8', '#3e5e90', '#2c4068'];
const GOLD = ['#fff0b0', '#f0c050', '#c08838', '#805030'];
const LINE = '#241824';
const pick = (ramp, t) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(t)))];

/** Arquibancada em degraus, do alto da tela até o muro da areia. */
const stands = (canvas, w, bottom) => {
  fill(canvas, 0, 0, w, bottom, (x, y) => {
    const step = y % 22;
    if (step < 2) return STONE[1];
    if (step > 18) return STONE[4];
    return rampColor(
      STONE,
      2.6 + (fractalNoise(x / 24, y / 8) - 0.5) * 1.4 + Math.abs(x - w / 2) / w,
      x,
      y,
    );
  });
};
const wall = (canvas, w, top, bottom) => {
  fill(canvas, 0, top, w, bottom, (x, y) => {
    const row = Math.floor((y - top) / 11);
    const seam = (y - top) % 11 < 1 || (x + (row % 2) * 17) % 34 < 1;
    if (y < top + 4) return STONE[0];
    return seam
      ? STONE[4]
      : rampColor(STONE, 1.7 + (fractalNoise(x / 15, y / 9) - 0.5) * 1.6 + (y - top) / 40, x, y);
  });
  // Toldos em cima do muro.
  for (let x = 0; x < w; x++) {
    const flag = Math.floor(x / 24);
    const dip = Math.sin(((x % 24) / 24) * Math.PI) * 9;
    for (let y = 0; y < 5 + dip; y++)
      canvas.set(x, top + 4 + y, pick(flag % 2 ? RED : BLUE, 0.7 + y / 6));
  }
};
const sand = (canvas, w, top, bottom, ring) => {
  fill(canvas, 0, top, w, bottom, (x, y) => {
    const near = Math.max(0, 1 - (y - top) / 16) * 1.8;
    const edge =
      Math.max(
        0,
        Math.hypot((x - w / 2) / (w * 0.55), (y - (top + bottom) / 2) / ((bottom - top) * 0.62)) -
          0.72,
      ) * 3;
    return rampColor(SAND, 1 + near + edge + (fractalNoise(x / 40, y / 16) - 0.5) * 1.7, x, y);
  });
  const random = createRandom(91);
  for (let i = 0; i < 240; i++) {
    const [x, y] = [
      Math.floor(random() * w),
      Math.floor(top + 10 + random() * (bottom - top - 12)),
    ];
    canvas.set(x, y, SAND[i % 3 ? 3 : 0]);
    canvas.set(x + 1, y, SAND[i % 3 ? 3 : 0]);
  }
  if (!ring) return;
  // O círculo de cal, gasto de tanta gente arrastada para fora.
  for (let a = 0; a < 1800; a++) {
    const r = (a / 1800) * Math.PI * 2;
    if (fractalNoise(Math.cos(r) * 6 + 9, Math.sin(r) * 6 + 9) < 0.34) continue;
    for (const k of [0, 1, 2])
      canvas.set(
        Math.round(ring.x + Math.cos(r) * (ring.rx - k)),
        Math.round(ring.y + Math.sin(r) * (ring.ry - k)),
        k === 1 ? '#fff4e0' : SAND[0],
      );
  }
};

const hub = () => {
  const canvas = new Canvas(640, 380);
  stands(canvas, 640, 92);
  wall(canvas, 640, 92, 142);
  sand(canvas, 640, 142, 380);
  return canvas;
};
const ring = () => {
  const canvas = new Canvas(600, 380);
  stands(canvas, 600, 92);
  wall(canvas, 600, 92, 138);
  sand(canvas, 600, 138, 380, { x: 300, y: 248, rx: 236, ry: 104 });
  return canvas;
};

const SKINS = ['#f1c08e', '#a5684f', '#7fae4f', '#c9b6e8', '#e8a77c', '#694236', '#8cb8dc'];
const CLOTHS = [
  RED,
  BLUE,
  GOLD,
  ['#a8d088', '#6c9c60', '#486c4c', '#304a3c'],
  ['#e0a8d0', '#b070a0', '#784870', '#503250'],
];
/** Torcida: três fileiras que pulam em tempos diferentes. */
const crowd = () =>
  sheet(
    320,
    84,
    2,
    (layer, frame) => {
      const random = createRandom(17);
      for (let row = 0; row < 3; row++)
        for (let i = 0; i < 17; i++) {
          const x = i * 19 + 8 + (row % 2) * 9;
          const jump = (i + row + frame) % 2 ? 3 : 0;
          const y = 26 + row * 23 - jump;
          const cloth = CLOTHS[Math.floor(random() * CLOTHS.length)];
          const skin = SKINS[Math.floor(random() * SKINS.length)];
          if (random() < 0.12) continue;
          rect(layer, x - 5, y - 2, x + 6, y + 9, (_x, yy) => pick(cloth, 0.6 + (yy - y) / 5));
          layer.ellipse(x, y - 7, 4.6, 5, skin);
          layer.dot(x - 2, y - 7, LINE).dot(x + 2, y - 7, LINE);
          if (jump) {
            line(layer, [x - 6, y], [x - 9, y - 9], 2, skin);
            line(layer, [x + 6, y], [x + 9, y - 9], 2, skin);
          }
          if (i % 7 === 3) {
            line(layer, [x + 9, y - 6], [x + 9, y - 18], 1.4, WOOD[1]);
            layer.polygon(
              [
                [x + 9, y - 18],
                [x + 17, y - 15],
                [x + 9, y - 12],
              ],
              cloth[0],
            );
          }
        }
    },
    LINE,
  );

/** O portão da final, fechado e aberto. */
const gate = () =>
  sheet(
    104,
    92,
    2,
    (layer, frame) => {
      rect(layer, 6, 16, 98, 90, (x, y) =>
        pick(STONE, 1.4 + (fractalNoise(x / 9, y / 9) - 0.5) * 2),
      );
      layer.polygon(
        [
          [2, 18],
          [52, 2],
          [102, 18],
        ],
        (_x, y) => pick(RED, y / 8),
      );
      rect(layer, 20, 28, 84, 90, frame ? '#1a1020' : WOOD[3]);
      if (frame) rect(layer, 24, 70, 80, 90, SAND[4]);
      else
        for (let x = 24; x < 84; x += 9) {
          rect(layer, x, 28, x + 5, 90, (_x, y) => pick(WOOD, 1 + (y % 17 < 2 ? 2 : 0)));
          rect(layer, x, 40, x + 5, 43, GOLD[2]);
          rect(layer, x, 72, x + 5, 75, GOLD[2]);
        }
      layer.ellipse(52, 13, 5, 5, GOLD[1]);
    },
    LINE,
  );

/** O bar onde quem apanhou bebe suco com quem bateu. */
const bar = () =>
  sheet(
    168,
    92,
    1,
    (layer) => {
      for (const x of [10, 154]) line(layer, [x, 24], [x, 86], 5, WOOD[2]);
      for (let i = 0; i < 8; i++)
        layer.polygon(
          [
            [6 + i * 19.5, 8],
            [25.5 + i * 19.5, 8],
            [28 + i * 20, 30],
            [6 + i * 20, 30],
          ].map(([x, y]) => [Math.min(163, x), y]),
          i % 2 ? '#f4e2c8' : RED[1],
        );
      rect(layer, 14, 38, 152, 41, WOOD[1]);
      for (let i = 0; i < 9; i++) {
        const c = [RED, BLUE, GOLD][i % 3];
        rect(layer, 20 + i * 15, 27 + (i % 2) * 2, 26 + i * 15, 38, c[1]);
        rect(layer, 22 + i * 15, 24 + (i % 2) * 2, 24 + i * 15, 28, c[0]);
      }
      rect(layer, 6, 60, 162, 88, (x, y) =>
        y < 65 ? WOOD[0] : pick(WOOD, 1.6 + (x % 16 < 1 ? 1.4 : 0) + (y - 65) / 26),
      );
      for (const x of [40, 88, 122]) {
        rect(layer, x, 51, x + 9, 60, '#f4e2c8');
        rect(layer, x + 1, 53, x + 8, 59, GOLD[1]);
        rect(layer, x + 9, 53, x + 12, 58, '#f4e2c8');
      }
    },
    LINE,
  );

/** O livro das revanches, num pedestal. */
const book = () =>
  sheet(
    48,
    54,
    1,
    (layer) => {
      rect(layer, 16, 24, 32, 50, (x, y) => pick(STONE, 1 + (x - 16) / 8 + (y % 9 < 1 ? 1 : 0)));
      rect(layer, 11, 47, 37, 53, STONE[2]);
      layer.polygon(
        [
          [4, 14],
          [24, 18],
          [24, 28],
          [4, 24],
        ],
        '#fff4dc',
      );
      layer.polygon(
        [
          [44, 14],
          [24, 18],
          [24, 28],
          [44, 24],
        ],
        '#ecd8b4',
      );
      for (const y of [18, 21]) {
        line(layer, [8, y - 0.5], [20, y + 2], 0.8, '#8a6a5c');
        line(layer, [28, y + 2], [40, y - 0.5], 0.8, '#8a6a5c');
      }
      rect(layer, 22, 27, 25, 34, RED[1]);
    },
    LINE,
  );

/** O troféu tem duas alças. Em cem anos, ninguém perguntou por quê. */
const trophy = () =>
  sheet(
    48,
    52,
    1,
    (layer) => {
      for (const s of [-1, 1])
        layer.stroke(
          bezier([24 + s * 11, 12], [24 + s * 24, 8], [24 + s * 23, 26], [24 + s * 9, 26]),
          () => 3.4,
          GOLD[2],
        );
      layer.polygon(
        [
          [11, 6],
          [37, 6],
          [34, 24],
          [27, 32],
          [21, 32],
          [14, 24],
        ],
        (x, y) => pick(GOLD, 0.4 + (x - 11) / 13 + (y > 28 ? 1 : 0)),
      );
      rect(layer, 22, 32, 27, 41, GOLD[2]);
      rect(layer, 14, 41, 35, 49, WOOD[2]);
      layer.polygon(
        [
          [24, 11],
          [26, 16],
          [31, 16],
          [27, 19],
          [29, 24],
          [24, 21],
          [19, 24],
          [21, 19],
          [17, 16],
          [22, 16],
        ],
        '#fff8dc',
      );
    },
    LINE,
  );

saveKingdom('arena', { hub, ring, crowd, gate, bar, book, trophy });
