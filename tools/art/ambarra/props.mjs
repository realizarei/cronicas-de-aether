import { bezier, Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { FIRE, INK, WATER, WOOD } from '../world/palette.mjs';
import { finish, pick } from './buildings.mjs';
import { BONE, GOLD, PALM, RED, ROCK, SAND, TURQUOISE, VIOLET, WALL } from './palette.mjs';

const line = (layer, points, width, ramp, base = 1.4) =>
  layer.stroke(bezier(...points), typeof width === 'function' ? width : () => width, (_t, side) =>
    pick(ramp, base + side * 1.4),
  );

/** Pilar de pedra lascado pelo vento, o abrigo da travessia. */
function pillar() {
  const layer = new Layer(72, 104);
  for (let y = 4; y < 100; y++) {
    const k = y / 100;
    const half = 15 + Math.sin(k * 7 + 1) * 4 + k * 9 + (fractalNoise(y / 6, 3) - 0.5) * 5;
    const lean = Math.sin(k * 3) * 4;
    for (let x = Math.floor(36 + lean - half); x < 36 + lean + half; x++) {
      const u = (x - 36 - lean) / half;
      const strata = Math.sin(y / 3.4 + fractalNoise(x / 12, y / 9) * 4) * 0.8;
      layer.set(x, y, pick(ROCK, 1.7 + u * 1.7 + strata * 0.8));
    }
  }
  for (let x = 24; x < 46; x++)
    for (let y = 3; y < 7; y++)
      if (fractalNoise(x / 4, y) > 0.35) layer.set(x, y, SAND[y < 5 ? 0 : 1]);
  // Um sol antigo gravado na pedra.
  layer
    .ellipse(33, 46, 7, 7, GOLD[2])
    .ellipse(33, 46, 5, 5, ROCK[2])
    .ellipse(33, 46, 2, 2, GOLD[1]);
  return finish(layer);
}

const column = (broken) => () => {
  const layer = new Layer(38, 92);
  const top = broken ? 48 : 12;
  for (let y = top; y < 86; y++)
    for (let x = 9; x < 29; x++) {
      if (broken && y < top + 10 * fractalNoise(x / 5, 2)) continue;
      const u = (x - 19) / 10;
      layer.set(
        x,
        y,
        pick(
          WALL,
          1.2 + u * 1.6 + ((x - 9) % 5 === 0 ? 1.3 : 0) + (fractalNoise(x / 4, y / 5) - 0.5),
        ),
      );
    }
  for (let x = 5; x < 33; x++)
    for (let y = 86; y < 91; y++)
      layer.set(x, y, pick(WALL, 0.6 + (y - 86) * 0.6 + (x > 25 ? 1 : 0)));
  if (!broken)
    for (let x = 4; x < 34; x++)
      for (let y = 6; y < 13; y++)
        layer.set(x, y, pick(y < 9 ? GOLD : WALL, 1 + (x > 25 ? 1.4 : 0) + (y - 6) * 0.2));
  return finish(layer);
};

function cactus() {
  const layer = new Layer(40, 56);
  const arm = (points, width) =>
    layer.stroke(
      bezier(...points),
      () => width,
      (t, side) =>
        pick(
          PALM,
          1.8 + side * 1.5 + (Math.floor(t * 16) % 3 === 0 && Math.abs(side) < 0.3 ? -1.4 : 0),
        ),
    );
  arm(
    [
      [10, 32],
      [6, 32],
      [5, 26],
      [5, 20],
    ],
    3.4,
  );
  arm(
    [
      [30, 26],
      [35, 26],
      [35, 20],
      [35, 14],
    ],
    3.4,
  );
  for (const [x, y] of [
    [13, 32],
    [26, 26],
  ])
    layer.ellipse(x, y, 4, 3, PALM[2]);
  arm(
    [
      [20, 54],
      [20, 40],
      [20, 24],
      [20, 10],
    ],
    6,
  );
  for (const [x, y] of [
    [20, 5],
    [5, 15],
    [35, 9],
  ])
    layer.ellipse(x, y, 3.4, 2.8, RED[1]).ellipse(x, y, 1.4, 1.2, GOLD[0]);
  return finish(layer);
}

function palm() {
  const layer = new Layer(96, 118);
  layer.stroke(
    bezier([46, 117], [54, 84], [40, 60], [50, 34]),
    (t) => 5.4 - t * 2.2,
    (t, side) => pick(WOOD, 1 + side * 1.3 + (Math.floor(t * 20) % 2 ? 0.8 : 0)),
  );
  for (const [x, y, drop] of [
    [-40, 6, 20],
    [40, 4, 22],
    [-32, -12, 10],
    [34, -14, 10],
    [-22, 22, 26],
    [24, 24, 26],
    [4, -24, 0],
  ])
    layer.stroke(
      bezier(
        [50, 34],
        [50 + x * 0.4, 26 + y * 0.6 - 10],
        [50 + x * 0.8, 24 + y],
        [50 + x, 32 + y + drop * 0.6],
      ),
      (t) => 0.8 + Math.sin(Math.PI * Math.min(1, t * 1.05 + 0.1)) * 6,
      (t, side) =>
        Math.floor(t * 30) % 3 === 0 && Math.abs(side) > 0.45
          ? null
          : pick(PALM, 1.7 + side * 1.3 + (Math.abs(side) < 0.14 ? -1.2 : 0)),
    );
  for (const [x, y] of [
    [45, 38],
    [52, 40],
    [57, 36],
  ])
    layer.ellipse(x, y, 3.4, 3.8, (_x, _y, u, v) => pick(GOLD, 1.8 + u + v));
  return finish(layer);
}

/** Costelas de algo grande demais, saindo da areia. */
function ribs() {
  const layer = new Layer(190, 124);
  for (let i = 0; i < 5; i++) {
    const x = 26 + i * 33;
    const tall = 74 + Math.sin((i / 4) * Math.PI) * 34;
    for (const [side, tone] of [
      [1, 2.4],
      [-1, 1.1],
    ])
      layer.stroke(
        bezier(
          [x + side * 5, 122],
          [x - 14 + side * 14, 122 - tall * 0.6],
          [x + side * 20, 122 - tall * 1.05],
          [x + 24 + side * 5, 126 - tall],
        ),
        (t) => 6.4 - t * 4,
        (t, s) => pick(BONE, tone + s * 1.2 + (fractalNoise(t * 20, i) - 0.5)),
      );
  }
  for (let x = 4; x < 186; x++) {
    const h = 5 + fractalNoise(x / 15, 4) * 10;
    for (let y = 0; y < h; y++)
      layer.set(
        x,
        123 - y,
        pick(SAND, 1.2 + (y < h - 3 ? 0.9 : 0) + Math.sin((x + y * 3) / 3) * 0.4),
      );
  }
  return finish(layer);
}

/** Mão de pedra do tamanho de uma casa, aberta para o céu. */
function giantHand() {
  const layer = new Layer(150, 158);
  const stone = (base) => (_t, side, x, y) =>
    pick(ROCK, base + side * 1.3 + (fractalNoise(x / 7, y / 6) - 0.5) * 1.8);
  for (const [x0, x1, x2, top, wide] of [
    [44, 28, 34, 34, 11],
    [66, 60, 62, 12, 12],
    [88, 90, 88, 14, 12],
    [108, 118, 112, 36, 10],
  ])
    layer.stroke(
      bezier([x0, 98], [x1, 76], [x1, 52], [x2, top + 8]),
      (t) => wide - t * 2.4,
      (t, side, x, y) =>
        Math.abs(t - 0.45) < 0.03 || Math.abs(t - 0.74) < 0.03
          ? ROCK[4]
          : stone(1.8)(t, side, x, y),
    );
  layer.stroke(bezier([112, 128], [136, 112], [142, 92], [128, 74]), (t) => 13 - t * 3, stone(2.2));
  layer.ellipse(76, 116, 44, 36, (x, y, u, v) =>
    pick(ROCK, 1.6 + u * 1.3 + v * 0.6 + (fractalNoise(x / 8, y / 7) - 0.5) * 2),
  );
  for (let y = 130; y < 158; y++)
    for (let x = 38; x < 118; x++)
      layer.set(x, y, pick(ROCK, 1.8 + (x - 38) / 45 + (fractalNoise(x / 8, y / 7) - 0.5) * 2));
  layer
    .ellipse(74, 112, 15, 15, GOLD[3])
    .ellipse(74, 112, 12, 12, GOLD[1])
    .ellipse(74, 112, 8, 8, ROCK[2]);
  for (let x = 8; x < 144; x++) {
    const h = 12 + fractalNoise(x / 17, 9) * 18 - Math.abs(x - 76) / 9;
    for (let y = 0; y < h; y++)
      layer.set(
        x,
        157 - y,
        pick(SAND, 1.2 + (y < h - 4 ? 0.9 : 0) + Math.sin((x + y * 3) / 3) * 0.4),
      );
  }
  return finish(layer);
}

function skull() {
  const layer = new Layer(96, 78);
  layer.ellipse(44, 40, 34, 30, (x, y, u, v) =>
    pick(BONE, 1.2 + u * 1.2 + v * 0.7 + (fractalNoise(x / 6, y / 6) - 0.5) * 1.3),
  );
  layer.ellipse(68, 54, 20, 15, (x, y, u, v) =>
    pick(BONE, 1.4 + u + v * 0.8 + (fractalNoise(x / 6, y / 6) - 0.5)),
  );
  layer.ellipse(48, 42, 9, 9, INK).ellipse(78, 48, 3, 4, INK);
  for (let x = 54; x < 86; x += 5) for (let y = 62; y < 69; y++) layer.set(x, y, INK);
  line(
    layer,
    [
      [20, 22],
      [6, 14],
      [4, 6],
      [14, 2],
    ],
    (t) => 5 - t * 4,
    BONE,
  );
  for (let x = 4; x < 92; x++) {
    const h = 6 + fractalNoise(x / 12, 2) * 8;
    for (let y = 0; y < h; y++) layer.set(x, 77 - y, pick(SAND, 1.3 + (y < h - 3 ? 0.9 : 0)));
  }
  return finish(layer);
}

function cityGate() {
  const layer = new Layer(200, 150);
  for (const side of [-1, 1]) {
    const cx = 100 + side * 66;
    for (let y = 24; y < 149; y++)
      for (let x = cx - 24; x < cx + 24; x++)
        layer.set(
          x,
          y,
          pick(
            WALL,
            0.8 +
              (x > cx + 9 ? 1.4 : 0) +
              (fractalNoise(x / 9 + side, y / 6) - 0.5) * 1.5 +
              (y % 12 === 0 ? 0.8 : 0),
          ),
        );
    for (let x = cx - 24; x < cx + 24; x++)
      if (Math.floor((x - cx + 24) / 6) % 2 === 0)
        for (let y = 17; y < 24; y++) layer.set(x, y, WALL[x > cx + 9 ? 2 : 0]);
    for (let y = 48; y < 112; y++)
      for (let x = cx - 8; x < cx + 8; x++)
        if (y < 104 + Math.abs(x - cx))
          layer.set(x, y, Math.abs(x - cx) > 5 ? GOLD[1] : pick(RED, 1.6 + (x > cx ? 0.8 : 0)));
    layer.ellipse(cx, 70, 4, 4, GOLD[1]);
  }
  for (let y = 20; y < 70; y++)
    for (let x = 57; x < 143; x++)
      if (Math.hypot((x - 100) / 42, (y - 72) / 34) > 1)
        layer.set(x, y, pick(WALL, 1 + (x > 108 ? 1 : 0) + (y % 12 === 0 ? 0.8 : 0)));
  for (let x = 57; x < 143; x++)
    for (const dy of [0, 1, 2]) layer.set(x, 20 + dy, TURQUOISE[1 + dy]);
  layer.ellipse(100, 30, 7, 7, GOLD[1]).ellipse(100, 30, 4, 4, RED[2]);
  return finish(layer);
}

function windSeed() {
  const layer = new Layer(64, 92);
  line(
    layer,
    [
      [32, 90],
      [32, 74],
      [32, 58],
      [32, 44],
    ],
    1.4,
    WOOD,
  );
  layer.ellipse(32, 84, 5, 7, (_x, _y, u, v) => pick(WOOD, 1.4 + u + v));
  for (let i = 0; i < 15; i++) {
    const a = Math.PI * (1.04 + (i / 14) * 0.92);
    const tip = [32 + Math.cos(a) * 27, 40 + Math.sin(a) * 29];
    line(
      layer,
      [
        [32, 44],
        [32 + Math.cos(a) * 9, 42 + Math.sin(a) * 9],
        [32 + Math.cos(a) * 18, 41 + Math.sin(a) * 19],
        tip,
      ],
      0.8,
      ['#fffdf0', '#ffffff', '#d9e8ff'],
    );
    layer.ellipse(tip[0], tip[1], 4.6, 4.6, (x, y) => ((x + y) % 2 ? '#ffffff' : '#dff3ff'));
  }
  return finish(layer);
}

/** Pano estendido, visto de cima e de frente, com franjas e a barriga do tecido. */
const canopy = (ramp) => () => {
  const [W, H] = [214, 82];
  const layer = new Layer(W, H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const u = (x - W / 2) / (W / 2);
      const sag = (1 - u * u) * 7;
      if (y < 4 + sag * 0.5 || y > H - 14 + sag) continue;
      const stripe = Math.floor((x + 5) / 13) % 2;
      const fold = Math.sin((x / 13) * Math.PI + y / 26) * 0.35 + (y - 30) / 60;
      const patch = Math.abs((x % 26) - 6) + Math.abs(((y + 40) % 22) - 11) < 4;
      layer.set(x, y, stripe ? pick(ramp, (patch ? 0.4 : 1.7) + fold) : pick(WALL, 0.3 + fold));
    }
  for (let x = 3; x < W - 3; x++) {
    const u = (x - W / 2) / (W / 2);
    const base = Math.round(H - 14 + (1 - u * u) * 7);
    for (let y = 0; y < (x % 6 < 4 ? 6 : 3); y++)
      layer.set(x, base + y, y < 2 ? GOLD[1] : pick(ramp, 2.2));
  }
  return finish(layer);
};

const stall = (ramp, goods) => () => {
  const layer = new Layer(80, 66);
  for (const x of [6, 72])
    for (let y = 18; y < 64; y++) layer.set(x, y, WOOD[1]).set(x + 1, y, WOOD[3]);
  for (let y = 42; y < 64; y++)
    for (let x = 5; x < 75; x++)
      layer.set(
        x,
        y,
        pick(WOOD, 1 + (y % 7 === 0 ? 1.4 : 0) + (x > 58 ? 0.8 : 0) + (y < 44 ? -1 : 0)),
      );
  goods(layer);
  for (let y = 0; y < 18; y++)
    for (let x = 2 - (y >> 3); x < 78 + (y >> 3); x++) {
      const stripe = Math.floor((x + 6) / 9) % 2;
      if (y > 14 && (x + 6) % 9 < y - 14) continue;
      layer.set(x, y + 2, stripe ? pick(ramp, 1 + y * 0.09) : pick(WALL, y * 0.11));
    }
  return finish(layer);
};
const stallSpice = stall(GOLD, (layer) =>
  [RED, GOLD, PALM, VIOLET].forEach((ramp, i) => {
    layer.polygon(
      [
        [9 + i * 16, 42],
        [23 + i * 16, 42],
        [16 + i * 16, 27],
      ],
      (x) => pick(ramp, 1 + (x - 9 - i * 16) / 7),
    );
    for (let x = 8 + i * 16; x < 24 + i * 16; x++)
      for (let y = 40; y < 45; y++) layer.set(x, y, WOOD[y < 42 ? 0 : 2]);
  }),
);
const stallFruit = stall(PALM, (layer) => {
  for (let i = 0; i < 18; i++) {
    const row = i < 8 ? 0 : i < 14 ? 1 : 2;
    const x = 12 + (row ? (i - (row === 1 ? 8 : 14)) * 8 + row * 5 : i * 8);
    const ramp = [RED, GOLD, VIOLET][(i * 5 + row) % 3];
    layer.ellipse(x, 40 - row * 5, 4, 3.8, (_x, _y, u, v) => pick(ramp, 1.2 + u + v));
  }
});
const stallRug = stall(RED, (layer) =>
  [VIOLET, TURQUOISE, RED].forEach((ramp, i) => {
    for (let y = 24; y < 58; y++)
      for (let x = 0; x < 19; x++) {
        const edge = x < 2 || x > 16 || y > 55;
        layer.set(
          10 + i * 21 + x,
          y,
          edge
            ? GOLD[1]
            : pick(
                ramp,
                1.8 +
                  (Math.abs(x - 9) + Math.abs(((y - 24) % 14) - 7) < 5 ? -1.4 : 0) +
                  ((x + y) % 7 === 0 ? 0.9 : 0),
              ),
        );
      }
  }),
);
const stallLamp = stall(TURQUOISE, (layer) =>
  [14, 30, 48, 64].forEach((x, i) => {
    const y = 28 + (i % 2) * 5;
    for (let k = 18; k < y - 6; k++) layer.set(x, k, WOOD[4]);
    layer.ellipse(x, y, 5.6, 7, (_x, yy, u, v) =>
      yy % 4 === 0 ? GOLD[3] : pick([RED, TURQUOISE, VIOLET, GOLD][i], Math.hypot(u, v) * 1.8),
    );
    layer.ellipse(x, y - 6, 3, 1.6, GOLD[1]).ellipse(x, y + 7, 2, 1.4, GOLD[2]);
  }),
);

function jars() {
  const layer = new Layer(50, 40);
  for (const [x, y, r, ramp] of [
    [14, 26, 10, ROCK],
    [36, 28, 9, TURQUOISE],
    [26, 31, 7, RED],
  ]) {
    layer.ellipse(x, y, r, r * 1.05, (_x, yy, u, v) =>
      pick(ramp, 1.6 + u * 1.5 + v * 0.5 + (yy === y - 3 ? -1 : 0)),
    );
    layer.ellipse(x, y - r, r * 0.55, 3, pick(ramp, 1)).ellipse(x, y - r, r * 0.4, 1.8, INK);
  }
  return finish(layer);
}

/** Estátua do Viajante, com o rosto raspado e uma mão gravada na base. */
/** Tapete de corrida, com franja dos dois lados. */
function carpet() {
  const layer = new Layer(46, 34);
  for (let y = 3; y < 31; y++)
    for (let x = 2; x < 44; x++) {
      const edge = Math.min(x - 2, 43 - x, y - 3, 30 - y);
      const fringe = (y < 5 || y > 28) && x % 3 === 0;
      if ((y < 5 || y > 28) && !fringe) continue;
      const star = (Math.abs(x - 23) + Math.abs(y - 17)) % 8;
      layer.set(x, y, edge < 4 ? GOLD[2] : edge < 5 ? RED[4] : star < 2 ? GOLD[1] : RED[2]);
    }
  return finish(layer);
}

function mannequin() {
  const layer = new Layer(36, 62);
  layer.stroke(
    (t) => [18, 40 + t * 18],
    () => 2,
    WALL[4],
  );
  layer.ellipse(18, 58, 9, 2.6, WALL[4]);
  layer.ellipse(18, 9, 6, 7, (_x, _y, u, v) => pick(WALL, 1 + u + v));
  layer.polygon(
    [
      [10, 18],
      [26, 18],
      [30, 46],
      [6, 46],
    ],
    (x, y) => (y % 7 < 2 ? GOLD[1] : pick(TURQUOISE, 1.6 + (x - 18) / 9)),
  );
  return finish(layer);
}

function statue() {
  const layer = new Layer(84, 128);
  const stone = (x, y, u) => pick(WALL, 1.4 + u * 1.6 + (fractalNoise(x / 5, y / 6) - 0.5) * 1.6);
  for (const [half, top, bottom] of [
    [36, 112, 127],
    [28, 94, 112],
  ])
    for (let y = top; y < bottom; y++)
      for (let x = 42 - half; x < 42 + half; x++)
        layer.set(x, y, y < top + 2 ? WALL[0] : stone(x, y, (x - 42) / half));
  for (let y = 44; y < 95; y++) {
    const half = 11 + (y - 44) * 0.2 + Math.sin(y / 7) * 0.8;
    for (let x = Math.floor(42 - half); x < 42 + half; x++)
      layer.set(
        x,
        y,
        pick(WALL, 1.5 + ((x - 42) / half) * 1.5 + (Math.sin(x * 1.1 + y / 14) > 0.7 ? 1 : 0)),
      );
  }
  layer.stroke(
    bezier([52, 52], [62, 44], [64, 30], [62, 18]),
    () => 4,
    (_t, side) => pick(WALL, 1.6 + side * 1.4),
  );
  layer.stroke(
    bezier([32, 54], [25, 62], [26, 72], [34, 74]),
    () => 4,
    (_t, side) => pick(WALL, 1.4 + side * 1.4),
  );
  layer.ellipse(42, 33, 11.5, 12, (x, y, u, v) => stone(x, y, u + v * 0.4));
  // O rosto foi raspado a cinzel.
  for (let y = 27; y < 42; y++)
    for (let x = 34; x < 50; x++)
      if ((x * 2 + y * 3) % 7 < 3 && Math.hypot((x - 42) / 9, (y - 34) / 8) < 1)
        layer.set(x, y, WALL[4]);
  layer.polygon(
    [
      [62, 2],
      [66, 12],
      [76, 14],
      [66, 18],
      [62, 28],
      [58, 18],
      [48, 14],
      [58, 12],
    ],
    (x) => (x < 62 ? '#ffffff' : TURQUOISE[1]),
  );
  // Mão gravada.
  layer.ellipse(42, 106, 5, 4, WALL[5]);
  for (const [x, y] of [
    [37, 100],
    [40, 98],
    [43, 98],
    [46, 100],
  ])
    for (let k = 0; k < 5; k++) layer.set(x, y + k, WALL[5]).set(x + 1, y + k, WALL[5]);
  return finish(layer);
}

const cistern = (isFull) => () => {
  const layer = new Layer(104, 62);
  layer.ellipse(52, 38, 50, 22, (x, y, u) =>
    pick(WALL, 1.3 + u * 1.2 + (Math.floor(x / 9 + (y % 2)) % 4 === 0 ? 0.6 : 0)),
  );
  layer
    .ellipse(52, 31, 50, 21, (_x, _y, u) => pick(WALL, 0.4 + u))
    .ellipse(52, 32, 42, 16, WALL[4]);
  if (isFull) {
    layer.ellipse(52, 33, 41, 15, (x, y, u, v) =>
      pick(WATER, 1.4 + v + u * 0.5 + (fractalNoise(x / 9, y / 3) - 0.5) * 2.6),
    );
    layer.ellipse(36, 28, 10, 2, WATER[0]).ellipse(66, 37, 8, 1.8, WATER[0]);
    return finish(layer);
  }
  // Quase seca: só um resto de água no fundo.
  layer.ellipse(52, 36, 38, 12, (x, y) => pick(ROCK, 2 + (fractalNoise(x / 6, y / 4) - 0.5) * 2.4));
  layer.ellipse(48, 38, 17, 5, WATER[2]).ellipse(45, 37, 9, 2, WATER[0]);
  return finish(layer);
};

function teapot() {
  const layer = new Layer(94, 70);
  for (let y = 44; y < 50; y++)
    for (let x = 8; x < 86; x++) layer.set(x, y, pick(WOOD, 0.8 + (y - 44) * 0.4));
  for (const x of [14, 78])
    for (let y = 50; y < 68; y++) for (let w = 0; w < 4; w++) layer.set(x + w, y, WOOD[2]);
  layer.ellipse(46, 32, 14, 12, (_x, _y, u, v) =>
    pick(GOLD, 1.4 + u * 1.3 + v * 0.6 + (Math.hypot(u + 0.4, v + 0.4) < 0.3 ? -1.4 : 0)),
  );
  line(
    layer,
    [
      [59, 34],
      [68, 32],
      [68, 24],
      [74, 20],
    ],
    (t) => 3.4 - t * 1.8,
    GOLD,
  );
  line(
    layer,
    [
      [34, 26],
      [22, 22],
      [22, 40],
      [35, 40],
    ],
    2,
    GOLD,
  );
  layer.ellipse(46, 20, 7, 3, GOLD[1]).ellipse(46, 15, 2.4, 2.4, RED[1]);
  for (const [x, ramp] of [
    [18, TURQUOISE],
    [72, RED],
    [82, VIOLET],
  ])
    for (let y = 38; y < 45; y++)
      for (let w = -3; w < 4; w++)
        layer.set(x + w, y, y < 40 ? GOLD[1] : pick(ramp, 1.6 + w * 0.3));
  return finish(layer);
}

function brazier() {
  const layer = new Layer(34, 58);
  line(
    layer,
    [
      [17, 57],
      [17, 50],
      [17, 44],
      [17, 36],
    ],
    3,
    GOLD,
  );
  layer.polygon(
    [
      [4, 26],
      [30, 26],
      [24, 38],
      [10, 38],
    ],
    (x) => pick(GOLD, 1 + (x - 4) / 9),
  );
  layer.polygon(
    [
      [8, 26],
      [26, 26],
      [22, 14],
      [17, 3],
      [12, 14],
    ],
    (x, y) => pick(FIRE, Math.abs(x - 17) / 5 + (26 - y) / 12),
  );
  return finish(layer);
}

function lens() {
  const layer = new Layer(44, 62);
  for (const lean of [-11, 0, 11])
    line(
      layer,
      [
        [22 + lean, 61],
        [22 + lean * 0.7, 48],
        [22 + lean * 0.3, 40],
        [22, 34],
      ],
      1.8,
      WOOD,
    );
  layer
    .ellipse(22, 22, 16, 17, (_x, _y, u) => pick(GOLD, 1.4 + u * 1.5))
    .ellipse(22, 22, 12, 13, (_x, _y, u, v) =>
      Math.hypot(u + 0.3, v + 0.35) < 0.35 ? '#ffffff' : pick(TURQUOISE, 1 + u + v),
    );
  return finish(layer);
}

/** Espelho de cobre num pé giratório, inclinado para um lado ou para o outro. */
const mirror = (side) => () => {
  const layer = new Layer(44, 52);
  layer.ellipse(22, 47, 12, 4, (_x, _y, u) => pick(WALL, 1.4 + u * 1.4));
  line(
    layer,
    [
      [22, 47],
      [22, 42],
      [22, 38],
      [22, 34],
    ],
    2.6,
    GOLD,
  );
  const [x0, x1] = side > 0 ? [8, 36] : [36, 8];
  layer.stroke(
    (t) => [x0 + (x1 - x0) * t, 38 - 28 * t],
    () => 6.4,
    (_t, s) => pick(GOLD, 2 + s),
  );
  layer.stroke(
    (t) => [x0 + (x1 - x0) * (0.08 + t * 0.84), 38 - 28 * (0.08 + t * 0.84)],
    () => 4,
    (t, s) => (Math.abs(t - 0.35 + s * 0.05) < 0.07 ? '#ffffff' : pick(TURQUOISE, 0.8 + s * 1.2)),
  );
  return finish(layer);
};

export const PROPS = {
  pillar,
  column: column(false),
  'column-broken': column(true),
  cactus,
  palm,
  ribs,
  'giant-hand': giantHand,
  skull,
  'city-gate': cityGate,
  'wind-seed': windSeed,
  'canopy-red': canopy(RED),
  'canopy-gold': canopy(GOLD),
  'canopy-teal': canopy(TURQUOISE),
  'canopy-violet': canopy(VIOLET),
  'stall-spice': stallSpice,
  'stall-fruit': stallFruit,
  'stall-rug': stallRug,
  'stall-lamp': stallLamp,
  jars,
  carpet,
  mannequin,
  statue,
  cistern: cistern(false),
  'cistern-full': cistern(true),
  teapot,
  brazier,
  lens,
  'mirror-up': mirror(1),
  'mirror-down': mirror(-1),
};

const [FW, FH, FLOOR] = [56, 56, 51];
/** 0-3 parado, 4-5 avisando, 6-7 atacando, 8-11 caindo. Olham para a direita. */
function sheet(draw) {
  const canvas = new Canvas(FW * 12, FH);
  for (let frame = 0; frame < 12; frame++) {
    const layer = new Layer(FW, FH);
    draw(layer, frame);
    layer.outline(INK).drawTo(canvas, frame * FW);
  }
  return canvas;
}

function scorpion(layer, frame) {
  const dying = frame >= 8 ? frame - 7 : 0;
  const step = frame % 2;
  const raise = frame === 4 || frame === 5 ? 5 : 0;
  const rush = frame === 6 || frame === 7 ? 3 : 0;
  const flat = 1 - dying * 0.16;
  const body = (x, y, rx, ry, base) =>
    layer.ellipse(x, y, rx, ry * flat, (px, _y, u, v) =>
      pick(RED, base + u * 0.5 + v * 1.4 + (px % 5 === 0 ? 0.7 : 0)),
    );
  for (const [i, x] of [18, 25, 32].entries()) {
    const shift = (i + step) % 2 ? 2 : -1;
    line(
      layer,
      [
        [x, FLOOR - 7],
        [x - 4 + shift, FLOOR - 12],
        [x - 7 + shift, FLOOR - 7],
        [x - 6 + shift, FLOOR],
      ],
      1.5,
      RED,
      2.8,
    );
  }
  // Cauda em arco, com o ferrão aceso quando vai atacar.
  if (dying < 3) {
    const top = 14 - raise + dying * 9;
    line(
      layer,
      [
        [14, FLOOR - 9],
        [2, FLOOR - 24 + dying * 6],
        [10, top - 2],
        [28 + rush, top + 2],
      ],
      (t) => 4.6 - t * 1.6,
      RED,
      1.6,
    );
    layer.polygon(
      [
        [27 + rush, top - 3],
        [38 + rush, top + 8],
        [27 + rush, top + 6],
      ],
      raise ? GOLD[0] : GOLD[2],
    );
  }
  body(20, FLOOR - 9, 11, 7.5, 1.6);
  body(33 + rush, FLOOR - 10, 9, 7, 1.2);
  for (const dy of [-3, 3]) {
    line(
      layer,
      [
        [38 + rush, FLOOR - 8 + dy],
        [42 + rush, FLOOR - 14 + dy],
        [46 + rush, FLOOR - 14 + dy],
        [47 + rush, FLOOR - 9 + dy],
      ],
      2,
      RED,
      1.8,
    );
    layer
      .ellipse(49 + rush, FLOOR - 8 + dy, 5, 4, (_x, _y, u, v) => pick(RED, 1 + u + v))
      .polygon(
        [
          [50 + rush, FLOOR - 9 + dy],
          [56, FLOOR - 10 + dy],
          [56, FLOOR - 7 + dy],
        ],
        INK,
      );
  }
  const lit = dying ? RED[4] : GOLD[0];
  layer
    .set(36 + rush, FLOOR - 13, lit)
    .set(37 + rush, FLOOR - 13, lit)
    .set(39 + rush, FLOOR - 12, lit)
    .set(40 + rush, FLOOR - 12, lit);
}

function whirl(layer, frame) {
  const dying = frame >= 8 ? (frame - 7) / 4.4 : 0;
  const swell = frame === 4 || frame === 5 ? 3 : 0;
  const spin = frame * 1.5;
  for (let y = Math.round(8 + dying * 30); y < FLOOR; y++) {
    const k = (FLOOR - y) / (FLOOR - 8);
    const half = (3 + k ** 0.8 * (15 + swell)) * (1 - dying * 0.4);
    const sway = Math.sin(k * 5 + spin * 0.8) * 2.6;
    for (let x = Math.floor(28 + sway - half); x < 28 + sway + half; x++) {
      const u = (x - 28 - sway) / half;
      const band = Math.sin(k * 21 - u * 2.4 + spin * 2);
      if (band > 0.84 || (dying && fractalNoise(x / 3, y / 3) < dying)) continue;
      layer.set(x, y, pick(SAND, 1.5 + u * 1.4 + (band > 0.1 ? 1.2 : 0)));
    }
  }
  if (dying > 0.5) return;
  // Rosto de gênio: máscara dourada com olhos turquesa.
  const cy = Math.round(20 + Math.sin(spin) + dying * 20);
  layer.ellipse(28, cy, 10, 8, (_x, _y, u, v) => pick(GOLD, 1.3 + u + v * 0.7));
  for (const x of [22, 31])
    for (let i = 0; i < 4; i++)
      layer
        .set(x + i, cy - 1 + (x < 28 ? (i < 2 ? 0 : 1) : i < 2 ? 1 : 0), INK)
        .set(x + i, cy, swell ? '#ffffff' : TURQUOISE[1]);
  const open = frame === 6 || frame === 7 || swell;
  layer.ellipse(28, cy + 5, open ? 3.4 : 2.6, open ? 2.4 : 0.8, INK);
  layer.ellipse(28, cy - 6, 2.4, 2.4, RED[1]);
}

export const CREATURES = { escorpiao: () => sheet(scorpion), rodamoinho: () => sheet(whirl) };
