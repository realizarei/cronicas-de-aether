import { bezier, Layer } from '../layer.mjs';
import { box } from '../mine/props.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { finish, pick, round } from '../roots/props.mjs';
import { INK } from '../world/palette.mjs';
import { BLOSSOM, CLOTHS, CREAM, HIDE, MELON, SAND, STONE, WOOD } from './palette.mjs';

const { gold, red, teal, violet } = CLOTHS;
const post = (x0, x1) => (x, y) =>
  pick(WOOD, 0.8 + ((x - x0) / (x1 - x0)) * 1.8 + (y % 9 === 0 ? 0.8 : 0));

/** Tenda redonda de caravana, com teto em gomos e porta aberta. */
const tent = (ramp) => () => {
  const layer = new Layer(128, 116);
  box(layer, 62, 2, 66, 24, post(62, 66));
  layer.polygon(
    [
      [66, 3],
      [86, 9],
      [66, 15],
    ],
    ramp[1],
  );
  for (let y = 58; y < 112; y++)
    for (let x = 14; x < 114; x++) {
      const u = (x - 64) / 50;
      const base = 104 + Math.sqrt(Math.max(0, 1 - u * u)) * 7;
      if (y > base) continue;
      const band = y > 72 && y < 81;
      layer.set(
        x,
        y,
        band
          ? (x + y) % 10 < 5
            ? ramp[2]
            : gold[1]
          : pick(CREAM, 0.7 + u * 1.3 + (x % 13 === 0 ? 0.9 : 0)),
      );
    }
  for (let y = 18; y < 68; y++) {
    const k = (y - 18) / 50;
    const half = 6 + k ** 0.8 * 56;
    for (let x = Math.ceil(64 - half); x <= 64 + half; x++) {
      const u = (x - 64) / half;
      const lip = 60 + Math.cos(u * 22) * 4 + (1 - u * u) * 6;
      if (y > lip) continue;
      const gore = Math.floor((Math.asin(Math.max(-1, Math.min(1, u))) / Math.PI + 0.5) * 9);
      const cloth = gore % 2 ? CREAM : ramp;
      layer.set(x, y, y > lip - 3 ? gold[2] : pick(cloth, 0.8 + u * 1.2 + k * 0.7));
    }
  }
  layer.polygon(
    [
      [50, 110],
      [54, 74],
      [64, 66],
      [74, 74],
      [78, 110],
    ],
    '#38233a',
  );
  layer.polygon(
    [
      [50, 110],
      [54, 74],
      [64, 66],
      [60, 84],
      [53, 110],
    ],
    (x) => pick(ramp, 1 + (x - 50) / 8),
  );
  layer.polygon(
    [
      [78, 110],
      [74, 74],
      [64, 66],
      [68, 84],
      [75, 110],
    ],
    (x) => pick(ramp, 2 + (x - 66) / 8),
  );
  layer.ellipse(64, 80, 5, 6, (_x, _y, u, v) => gold[Math.hypot(u, v) < 0.5 ? 0 : 1]);
  return finish(layer);
};

/** Árvore florida que nasceu no meio do casco. */
function tree() {
  const layer = new Layer(190, 196);
  layer.stroke(
    bezier([95, 190], [84, 156], [106, 128], [96, 88]),
    (t) => 14 - t * 6,
    (t, u) => pick(WOOD, 1.8 + u * 1.4 + (Math.floor(t * 22) % 3 === 0 ? 0.6 : 0)),
  );
  for (const [x, y] of [
    [44, 82],
    [148, 78],
    [70, 54],
    [122, 48],
  ])
    layer.stroke(
      bezier([97, 122], [96, 104], [(x + 97) / 2, y + 14], [x, y]),
      (t) => 7 - t * 4,
      (_t, u) => pick(WOOD, 1.8 + u * 1.4),
    );
  for (const s of [-1, 1])
    layer.stroke(
      bezier([95, 184], [95 + s * 14, 182], [95 + s * 24, 188], [95 + s * 38, 192]),
      (t) => 6 - t * 4,
      (_t, u) => pick(WOOD, 2 + u),
    );
  for (const [x, y, rx, ry, s] of [
    [46, 80, 40, 26, 1],
    [146, 78, 40, 27, 2],
    [94, 84, 44, 24, 3],
    [66, 50, 38, 26, 4],
    [126, 46, 38, 27, 5],
    [96, 28, 38, 24, 6],
  ])
    layer.ellipse(x, y, rx, ry, (px, py, u, v) => {
      const leaf = fractalNoise(px / 3.4 + s * 9, py / 3.2);
      if (Math.hypot(u, v) > 0.86 && leaf < 0.46) return null;
      return pick(BLOSSOM, 1.2 + u * 0.9 + v * 1.3 + (leaf - 0.5) * 3.4);
    });
  // Lanternas penduradas.
  for (const [x, y, ramp] of [
    [34, 104, red],
    [62, 112, teal],
    [128, 110, gold],
    [160, 102, violet],
  ]) {
    for (let i = -10; i < -4; i++) layer.set(x, y + i, INK);
    layer.ellipse(x, y, 5, 6, (_x, _y, u, v) =>
      Math.abs(v) > 0.8
        ? ramp[3]
        : [gold[0], ramp[0], ramp[1]][Math.min(2, Math.floor(Math.hypot(u, v) * 3))],
    );
  }
  return finish(layer);
}

function ladder() {
  const layer = new Layer(56, 78);
  for (const x of [10, 42]) {
    box(layer, x, 4, x + 5, 74, post(x, x + 5));
    layer.ellipse(x + 2.5, 5, 5, 4, round(gold, x));
  }
  for (let y = 24; y < 74; y += 10)
    box(layer, 15, y, 42, y + 4, (x) => pick(WOOD, 0.6 + (x - 15) / 14));
  layer.stroke(bezier([12, 14], [22, 24], [34, 24], [45, 14]), () => 1.6, red[1]);
  return finish(layer);
}

function wagon() {
  const layer = new Layer(134, 104);
  for (let y = 12; y < 64; y++)
    for (let x = 14; x < 120; x++) {
      const u = (x - 67) / 53;
      const top = 14 + (1 - Math.sqrt(Math.max(0, 1 - u * u))) * 38;
      if (y < top) continue;
      const rib = Math.abs(((x - 14) % 21) - 10) < 1;
      layer.set(
        x,
        y,
        rib
          ? CREAM[3]
          : pick(Math.floor((x - 14) / 21) % 2 ? teal : CREAM, 0.7 + (y - top) / 26 + u * 0.7),
      );
    }
  layer.ellipse(67, 50, 25, 19, (_x, _y, _u, v) => (v > 0.7 ? null : '#38233a'));
  for (const [x, ramp] of [
    [52, red],
    [66, gold],
    [80, violet],
  ])
    layer.ellipse(x, 58, 7, 8, round(ramp, x));
  box(layer, 8, 63, 126, 82, (x, y) => pick(WOOD, 0.8 + (y % 7 === 0 ? 1.4 : 0) + (x - 8) / 70));
  box(layer, 8, 63, 126, 66, gold[2]);
  for (const x of [32, 102])
    layer.ellipse(x, 85, 16, 16, (_x, _y, u, v) => {
      const d = Math.hypot(u, v);
      const spoke = Math.abs(Math.sin(Math.atan2(v, u) * 4)) < 0.32;
      return d > 0.76 ? pick(WOOD, 1 + u + v) : d < 0.24 ? gold[2] : spoke ? WOOD[1] : null;
    });
  return finish(layer);
}

const melon = (layer, x, y, r) =>
  layer.ellipse(x, y, r, r * 0.9, (px, _y, u, v) =>
    pick(
      MELON,
      1.2 +
        u * 0.8 +
        v * 0.9 +
        (Math.abs(Math.sin(u * 5.4 + Math.sin(px) * 0.2)) < 0.4 ? 1.2 : -0.4),
    ),
  );
function melons() {
  const layer = new Layer(84, 62);
  for (const [x, y, r] of [
    [20, 45, 13],
    [45, 47, 14],
    [68, 45, 12],
    [33, 29, 12],
    [56, 30, 12],
  ])
    melon(layer, x, y, r);
  layer.polygon(
    [
      [2, 40],
      [26, 58],
      [10, 60],
    ],
    red[1],
  );
  layer.polygon(
    [
      [2, 40],
      [26, 58],
      [28, 54],
      [6, 36],
    ],
    MELON[1],
  );
  return finish(layer);
}

function fire() {
  const layer = new Layer(44, 48);
  for (let i = 0; i < 7; i++)
    layer.ellipse(
      22 + Math.cos((i / 7) * 6.28) * 16,
      40 + Math.sin((i / 7) * 6.28) * 5,
      5,
      4,
      round(STONE.slice(1), i),
    );
  layer
    .stroke(
      (t) => [10 + t * 24, 40 - t * 7],
      () => 2.6,
      WOOD[2],
    )
    .stroke(
      (t) => [34 - t * 24, 40 - t * 7],
      () => 2.6,
      WOOD[3],
    );
  layer.polygon(
    [
      [11, 36],
      [15, 20],
      [20, 25],
      [23, 6],
      [29, 23],
      [33, 18],
      [33, 36],
      [22, 42],
    ],
    (_x, y) => (y < 18 ? red[1] : y < 27 ? gold[2] : gold[1]),
  );
  layer.polygon(
    [
      [17, 37],
      [22, 21],
      [27, 37],
      [22, 41],
    ],
    gold[0],
  );
  return finish(layer);
}

function cushions() {
  const layer = new Layer(84, 46);
  layer.ellipse(42, 30, 40, 14, (_x, _y, u, v) =>
    Math.hypot(u, v) > 0.88 ? gold[2] : Math.hypot(u, v) > 0.72 ? violet[3] : violet[2],
  );
  for (const [x, y, ramp] of [
    [18, 24, red],
    [64, 23, teal],
    [42, 34, gold],
  ]) {
    layer.ellipse(x, y, 12, 8, round(ramp, x));
    for (const s of [-1, 1]) layer.ellipse(x + s * 12, y, 2.4, 2.4, gold[1]);
  }
  layer
    .ellipse(42, 17, 7, 6, round(gold, 9))
    .stroke(bezier([48, 16], [53, 15], [54, 11], [57, 9]), () => 1.6, gold[2]);
  return finish(layer);
}

function telescope() {
  const layer = new Layer(58, 70, { top: 10 });
  for (const x of [10, 28, 46])
    layer.stroke(
      (t) => [29 + (x - 29) * t, 34 + t * 34],
      () => 1.8,
      (_t, u) => pick(WOOD, 1.3 + u),
    );
  layer.stroke(
    (t) => [12 + t * 32, 42 - t * 34],
    (t) => 5 + t * 3.4,
    (t, u) => (Math.floor(t * 12) % 5 === 0 ? gold[1] : pick(teal, 1.6 + u * 1.4)),
  );
  layer.ellipse(46, 6, 6, 5, gold[0]);
  return finish(layer);
}

function banner() {
  const layer = new Layer(34, 78, { top: 10 });
  box(layer, 5, 3, 9, 76, post(5, 9));
  layer.ellipse(7, 4, 4, 4, gold[1]);
  for (let y = 9; y < 50; y++)
    for (let x = 9; x < 30 - Math.abs(((y - 9) % 41) - 41 / 2) * 0; x++) {
      const tail = y > 40 && Math.abs(x - 19) < (y - 40) * 0.9;
      if (!tail)
        layer.set(
          x,
          y,
          y < 13 || y > 45 ? gold[2] : pick(red, 1.1 + Math.sin((x + y * 0.4) / 4) * 0.7),
        );
    }
  layer.ellipse(19, 27, 6, 5, (_x, _y, u, v) => (Math.hypot(u, v) > 0.6 ? gold[1] : MELON[2]));
  return finish(layer);
}

function pots() {
  const layer = new Layer(66, 44, { top: 10 });
  for (const [x, r, ramp] of [
    [14, 10, red],
    [36, 13, teal],
    [56, 8, gold],
  ]) {
    layer.ellipse(x, 40 - r, r, r * 1.05, (_x, y, u, v) =>
      Math.abs(y - (40 - r)) < 2 ? CREAM[0] : pick(ramp, 1.1 + u + v * 0.8),
    );
    box(layer, x - 4, Math.round(38 - r * 2.25), x + 5, Math.round(41 - r * 2), ramp[3]);
  }
  for (const [x, y] of [
    [33, 6],
    [38, 3],
    [42, 7],
  ])
    layer
      .stroke(
        (t) => [37 + (x - 37) * t, 14 + (y - 14) * t],
        () => 1,
        MELON[2],
      )
      .ellipse(x, y, 3, 3, BLOSSOM[2]);
  return finish(layer);
}

function hammock() {
  const layer = new Layer(104, 62);
  for (const x of [5, 94]) box(layer, x, 4, x + 5, 60, post(x, x + 5));
  for (let x = 10; x < 95; x++) {
    const k = (x - 10) / 84;
    const sag = 14 + Math.sin(k * Math.PI) * 24;
    const deep = Math.sin(k * Math.PI) * 13 + 2;
    for (let y = Math.round(sag - deep * 0.4); y < sag + deep; y++)
      layer.set(x, y, pick(Math.floor(x / 7) % 2 ? red : gold, 1 + (y - sag) / 7));
  }
  return finish(layer);
}

/** Pata vista de cima, com unhas. */
function leg() {
  const layer = new Layer(168, 150);
  layer.ellipse(96, 66, 70, 56, (x, y, u, v) => {
    const scale = fractalNoise(x / 7, y / 7);
    return pick(HIDE, 1.6 + u * 1.1 + v * 1.1 + (scale - 0.5) * 3);
  });
  layer.ellipse(58, 100, 50, 40, (x, y, u, v) =>
    pick(HIDE, 1.2 + u + v + (fractalNoise(x / 7 + 9, y / 7) - 0.5) * 3),
  );
  for (const [x, y] of [
    [20, 118],
    [42, 134],
    [68, 138],
    [90, 130],
  ])
    layer.ellipse(x, y, 10, 9, round(CREAM, x));
  return finish(layer);
}

const HEAD = { width: 176, height: 232, frames: 4 };
/** Cabeça de frente, com o pescoço subindo. 0 normal, 1 piscando, 2 comendo, 3 dodói. A base do pescoço fica no alto. */
function head() {
  const canvas = new Canvas(HEAD.width * HEAD.frames, HEAD.height);
  for (let frame = 0; frame < HEAD.frames; frame++) {
    const layer = new Layer(HEAD.width, HEAD.height);
    const hide =
      (seed, base = 1.3) =>
      (x, y, u, v) =>
        pick(HIDE, base + u * 1.1 + v * 0.9 + (fractalNoise(x / 9 + seed, y / 8) - 0.5) * 2);
    layer.stroke(
      (t) => [88, 2 + t * 116],
      (t) => 46 - Math.sin(t * Math.PI) * 7,
      (t, u) => pick(HIDE, 2 + u * 1.5 + (Math.floor(t * 15) % 2 ? 0.8 : 0)),
    );
    layer.ellipse(88, 156, 72, 60, hide(2));
    layer.ellipse(88, 184, 62, 40, hide(5, 0.9));
    for (const s of [-1, 1]) {
      layer.ellipse(88 + s * 46, 188, 13, 8, '#f3a28e');
      const [x, y] = [88 + s * 40, 146];
      layer.ellipse(x, y, 22, 23, hide(7, 1.8));
      if (frame === 1 || frame === 2)
        layer.stroke(
          bezier([x - 14, y + 1], [x - 6, y + 9], [x + 6, y + 9], [x + 14, y + 1]),
          () => 2,
          INK,
        );
      else if (frame === 3)
        for (let i = -8; i <= 8; i++)
          for (const w of [0, 1, 2])
            layer.set(x + i, Math.round(y - Math.abs(i) * 0.7 * 0 + s * i * 0.6 + w), INK);
      else {
        layer.ellipse(x, y, 15, 16, '#fffaf0');
        layer.ellipse(x - s * 2, y + 2, 10, 12, (_x, py) => (py < y - 2 ? '#38233a' : '#6b4a42'));
        layer
          .ellipse(x - s * 2 - 3, y - 3, 4, 4, '#ffffff')
          .ellipse(x - s * 2 + 4, y + 7, 2, 2, '#ffe07a');
      }
      // Sobrancelha de musgo.
      layer.stroke(
        bezier([x - 18, y - 20], [x - 6, y - 30], [x + 8, y - 30], [x + 18, y - 20]),
        () => 5,
        (px) => pick(MELON, 1 + px * 1.4 + 0.4),
      );
      for (let i = -2; i <= 2; i++)
        layer.ellipse(x + i * 7, y - 23 + Math.abs(i) * 2, 4, 6, round(MELON, i + 9));
      layer.ellipse(88 + s * 9, 176, 3, 4, INK);
    }
    layer.ellipse(88, 112, 5, 5, BLOSSOM[1]);
    for (const a of [0, 1.26, 2.5, 3.77, 5.03])
      layer.ellipse(88 + Math.cos(a) * 9, 112 + Math.sin(a) * 9, 5, 5, BLOSSOM[2]);
    layer.ellipse(88, 112, 4, 4, gold[1]);
    if (frame === 2) {
      layer.ellipse(88, 200, 30, 17, '#5a2a44');
      layer.ellipse(88, 208, 17, 8, '#f08a94');
    } else if (frame === 3)
      layer.stroke(bezier([66, 208], [78, 198], [98, 198], [110, 208]), () => 2.2, INK);
    else layer.stroke(bezier([56, 194], [74, 208], [102, 208], [120, 194]), () => 2.2, INK);
    layer.outline(INK).drawTo(canvas, frame * HEAD.width);
  }
  return canvas;
}

function fruit() {
  const layer = new Layer(44, 40);
  melon(layer, 22, 22, 18);
  layer.stroke(bezier([22, 6], [23, 2], [28, 1], [30, 4]), () => 1.4, MELON[2]);
  return finish(layer);
}
function thorns() {
  const layer = new Layer(76, 60);
  for (const [x, top, r] of [
    [20, 26, 11],
    [40, 10, 13],
    [58, 24, 11],
  ]) {
    for (let y = top; y < 56; y++)
      for (let i = -r; i <= r; i++)
        if (y > top + (1 - Math.sqrt(1 - (i / r) ** 2)) * r)
          layer.set(x + i, y, pick(MELON, 1.6 + (i / r) * 1.3 + (i % 5 === 0 ? 1 : 0)));
    for (let i = 0; i < 9; i++) {
      const [px, py] = [x - r + ((i * 7) % (r * 2)), top + 6 + ((i * 11) % 34)];
      for (const [dx, dy] of [
        [0, 0],
        [1, -1],
        [-1, -1],
        [0, -2],
      ])
        layer.set(px + dx, py + dy, CREAM[0]);
    }
    layer.ellipse(x, top + 1, 4, 3, BLOSSOM[3]);
  }
  return finish(layer);
}

/** Azhar dormindo: um rosto do tamanho de uma duna, deitado, meio enterrado. */
const azhar = (isAwake) => () => {
  const layer = new Layer(620, 330);
  layer.ellipse(310, 190, 296, 176, (x, y, u, v) => {
    if (y > 326) return null;
    const crack = Math.abs(fractalNoise(x / 34, y / 30) - 0.5);
    const strata = Math.sin((y + fractalNoise(x / 60, y / 40) * 40) / 7) * 0.5;
    return crack < 0.012
      ? STONE[5]
      : pick(STONE, 1.3 + u * 1.3 + v * 0.7 + strata + (fractalNoise(x / 14, y / 12) - 0.5) * 1.6);
  });
  // Areia escorrendo pelos lados.
  layer.ellipse(310, 330, 304, 60, (x, y) => pick(SAND, 1.4 + Math.sin(x / 11 + y / 5) * 0.8));
  for (const s of [-1, 1]) {
    const x = 310 + s * 112;
    layer.ellipse(x, 158, 74, 46, (px, py, u, v) =>
      pick(STONE, 3 + v * -1.4 + u * 0.4 + (fractalNoise(px / 9, py / 9) - 0.5)),
    );
    if (isAwake) {
      layer.ellipse(x, 164, 56, 24, (_x, _y, u, v) =>
        pick(['#ffffff', '#fffbd0', '#ffe07a', '#ff9238', '#c4742f'], Math.hypot(u, v) * 3.6),
      );
      layer.ellipse(x, 164, 9, 22, '#50314a');
    } else {
      layer.ellipse(x, 166, 60, 30, (px, py, u, v) =>
        pick(STONE, 1.4 + u * 0.6 + v + (fractalNoise(px / 10, py / 8) - 0.5) * 1.4),
      );
      layer.stroke(
        bezier([x - 58, 170], [x - 24, 192], [x + 24, 192], [x + 58, 170]),
        () => 3.4,
        STONE[5],
      );
    }
    layer.stroke(
      bezier([x - s * 76, 128], [x - s * 30, 100], [x + s * 34, 98], [x + s * 82, 128]),
      () => 13,
      (t, u) => pick(STONE, 1.4 + u * 1.6 + (Math.floor(t * 15) % 4 === 0 ? 1 : 0)),
    );
  }
  layer.polygon(
    [
      [288, 120],
      [332, 120],
      [352, 232],
      [310, 250],
      [268, 232],
    ],
    (x, y) => pick(STONE, x < 306 ? 0.6 : x < 326 ? 1.6 : 3 + (y % 23 === 0 ? 1 : 0)),
  );
  layer.stroke(bezier([212, 280], [262, 268], [358, 268], [408, 280]), () => 4, STONE[5]);
  // Palmeirinhas na testa, para dar o tamanho.
  for (const x of [236, 330, 392]) {
    const y = 40 + Math.abs(x - 310) * 0.2;
    layer.stroke(
      bezier([x, y + 12], [x + 2, y + 4], [x + 1, y - 4], [x + 3, y - 10]),
      () => 1.6,
      WOOD[2],
    );
    for (let i = 0; i < 6; i++) {
      const a = Math.PI + (i / 5) * Math.PI;
      layer.stroke(
        bezier(
          [x + 3, y - 10],
          [x + 3 + Math.cos(a) * 6, y - 14],
          [x + 3 + Math.cos(a) * 11, y - 10],
          [x + 3 + Math.cos(a) * 14, y - 5],
        ),
        () => 1.3,
        MELON[2],
      );
    }
  }
  return finish(layer);
};

export const CARAVAN_ART = {
  'tent-red': tent(red),
  'tent-teal': tent(teal),
  'tent-gold': tent(gold),
  'tent-violet': tent(violet),
  tree,
  ladder,
  wagon,
  melons,
  fire,
  cushions,
  telescope,
  banner,
  pots,
  hammock,
  leg,
  head,
  fruit,
  thorns,
  azhar: azhar(false),
  'azhar-awake': azhar(true),
};
export const HEAD_FRAME = HEAD;
