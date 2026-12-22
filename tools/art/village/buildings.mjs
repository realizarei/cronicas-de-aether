import { Layer } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import {
  AETHER,
  FIRE,
  GOLD,
  INK,
  LEAF,
  lightRamp,
  PLASTER,
  STONE,
  WOOD,
} from '../world/palette.mjs';

const ROOFS = {
  purple: ['#d9b0f2', '#a877d4', '#7d52b0', '#583a8a', '#3d2a68'],
  slate: ['#b9c4e8', '#8492c4', '#5f6ca3', '#444d80', '#30365f'],
  red: ['#ffae8a', '#e2705c', '#b84a4c', '#873545', '#5e283f'],
  orange: ['#ffd08a', '#f0a052', '#cb743f', '#97503a', '#6a3737'],
  teal: ['#a9ecd6', '#5cc2ae', '#3a9492', '#2d6d78', '#24505e'],
};

const rect = (layer, x0, y0, w, h, color) => {
  for (let y = y0; y < y0 + h; y++)
    for (let x = x0; x < x0 + w; x++)
      layer.set(x, y, typeof color === 'function' ? color(x - x0, y - y0) : color);
};

const WALLS = {
  plaster: (x, y) => lightRamp(PLASTER, 0.86 - (fractalNoise(x / 9, y / 7) - 0.4) * 0.7),
  stone: (x, y) => {
    const row = Math.floor(y / 6);
    const offset = x + (row % 2) * 5;
    if (y % 6 === 0 || offset % 10 === 0) return STONE[4];
    return STONE[
      y % 6 === 1 ? 1 : fractalNoise(Math.floor(offset / 10) * 5.3, row * 3.7) > 0.52 ? 2 : 3
    ];
  },
  wood: (x, y) =>
    y % 6 === 0
      ? WOOD[3]
      : y % 6 === 1
        ? WOOD[0]
        : fractalNoise(x / 12, Math.floor(y / 6) * 9) > 0.52
          ? WOOD[1]
          : WOOD[2],
};

function shingles(layer, { left, right, top, bottom, slope, ramp }) {
  const tall = bottom - top;
  for (let y = top; y < bottom; y++) {
    const k = (y - top) / tall;
    const inset = Math.round((1 - k) * slope);
    for (let x = left + inset; x < right - inset; x++) {
      const row = Math.floor((y - top) / 6);
      const within = (y - top) % 6;
      const column = Math.floor((x + (row % 2) * 5) / 10);
      const local = (x + (row % 2) * 5) % 10;
      const tone = fractalNoise(column * 4.7, row * 6.1);
      let shade = tone > 0.62 ? 1 : 2;
      if (within === 0) shade = 4;
      else if (within === 5 && (local === 0 || local === 9)) shade = 4;
      else if (local === 0) shade = 3;
      else if (within === 4) shade = Math.max(0, shade - 1);
      const side = (x - left) / (right - left);
      if (side > 0.72 && within !== 0) shade = Math.min(4, shade + 1);
      if (y - top < 2) shade = 0;
      if (y >= bottom - 2) shade = 3;
      layer.set(x, y, ramp[shade]);
    }
  }
}

function windowPane(layer, x, y, w = 12, h = 13, box = true) {
  rect(layer, x - 1, y - 1, w + 2, h + 2, WOOD[3]);
  rect(layer, x, y, w, h, (dx, dy) =>
    dx === Math.floor(w / 2) || dy === Math.floor(h / 2)
      ? WOOD[2]
      : dx + dy < 7
        ? FIRE[0]
        : dx + dy < 14
          ? FIRE[1]
          : '#f0b04e',
  );
  if (!box) return;
  rect(layer, x - 2, y + h + 1, w + 4, 4, (_dx, dy) => (dy === 0 ? WOOD[0] : WOOD[2]));
  for (let i = 0; i < w + 2; i += 3) {
    layer.set(x - 1 + i, y + h, ['#ff9fc4', '#ffd166', '#ffffff'][(i / 3) % 3]);
    layer.set(x - 1 + i, y + h - 1, ['#ff7aa8', '#ffb347', '#e8e2ff'][(i / 3) % 3]);
    layer.set(x + i, y + h, LEAF[2]);
  }
}

function door(layer, x, bottom, ramp = WOOD, w = 16, h = 25) {
  rect(layer, x - 2, bottom - h - 1, w + 4, h + 1, (dx, dy) =>
    dy < 3 && (dx < 2 || dx > w + 1) ? null : STONE[dx < 2 || dy < 2 ? 1 : 3],
  );
  rect(layer, x, bottom - h + 1, w, h - 1, (dx, dy) => {
    if (dy < 2 && (dx < 2 || dx > w - 3)) return STONE[3];
    if (dy === 8 || dy === h - 6) return '#4b4a70';
    return dx % 4 === 0 ? ramp[3] : ramp[dx < 6 ? 1 : 2];
  });
  layer.set(x + w - 4, bottom - 11, GOLD[1]).set(x + w - 4, bottom - 10, GOLD[2]);
  rect(layer, x - 3, bottom - 1, w + 6, 3, (_dx, dy) => STONE[dy === 0 ? 0 : 2]);
}

/** Casa vista de frente: telhado inclinado para quem olha e parede embaixo. */
function house({
  roof,
  wall,
  w = 100,
  roofTall = 46,
  wallTall = 38,
  chimney,
  timber = false,
  extra,
}) {
  const width = w + 16;
  const height = roofTall + wallTall + 22;
  const layer = new Layer(width, height);
  const bottom = height - 3;
  const wallTop = bottom - wallTall;
  const left = 8;
  if (chimney !== undefined) {
    rect(layer, left + chimney, 3, 14, roofTall, WALLS.stone);
    rect(layer, left + chimney - 2, 2, 18, 4, (dx, dy) => STONE[dy === 0 ? 0 : dx > 11 ? 3 : 2]);
  }
  rect(layer, left + 4, wallTop - 8, w - 8, wallTall + 8, (x, y) => {
    if (y < 14) return { plaster: PLASTER[3], stone: STONE[4], wood: WOOD[3] }[wall]; // sombra do beiral
    if (y > wallTall + 2) return y === wallTall + 3 ? STONE[1] : STONE[x % 9 === 0 ? 4 : 3];
    if (
      timber &&
      (x < 4 || x > w - 13 || Math.abs(x - 26) < 2 || Math.abs(x - (w - 35)) < 2 || y === 14)
    )
      return WOOD[x % 4 === 0 ? 2 : 3];
    if (x > w - 14) return { plaster: PLASTER[2], stone: STONE[3], wood: WOOD[2] }[wall];
    return WALLS[wall](x, y);
  });
  shingles(layer, {
    left: left - 5,
    right: left + w + 5,
    top: wallTop - roofTall + 6,
    bottom: wallTop + 6,
    slope: 12,
    ramp: ROOFS[roof],
  });
  extra?.(layer, {
    left,
    right: left + w,
    bottom,
    wallTop,
    middle: left + w / 2,
    roofTop: wallTop - roofTall + 6,
  });
  layer.outline(INK);
  const canvas = new Canvas(width, height);
  layer.drawTo(canvas);
  return canvas;
}

function sign(layer, x, y, icon) {
  rect(layer, x, y, 15, 2, WOOD[3]);
  rect(layer, x + 1, y + 3, 13, 11, (dx, dy) => (dx === 0 || dy === 0 ? WOOD[0] : WOOD[1]));
  for (const [dx, dy, color] of icon) layer.set(x + 1 + dx, y + 3 + dy, color);
}

const starShape = (layer, cx, cy, r, colors) => {
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++) {
      const a = Math.abs(x);
      const b = Math.abs(y);
      if (Math.sqrt(a) + Math.sqrt(b) <= Math.sqrt(r) + 0.15)
        layer.set(cx + x, cy + y, a + b < r / 2.4 ? colors[0] : x < 0 ? colors[1] : colors[2]);
    }
};

export const BUILDING_ART = {
  'house-maelis': () =>
    house({
      roof: 'purple',
      wall: 'plaster',
      w: 124,
      roofTall: 56,
      wallTall: 42,
      chimney: 96,
      timber: true,
      extra: (layer, { bottom, wallTop, middle, left, right, roofTop }) => {
        // Frontão com a janela em forma de estrela.
        for (let y = 0; y < 38; y++) {
          const half = Math.round(y * 0.74) + 2;
          for (let x = -half; x < half; x++) {
            const rim = half - Math.abs(x + 0.5) < 4.5;
            layer.set(
              middle + x,
              roofTop + 12 + y,
              rim
                ? ROOFS.purple[x < 0 ? (y % 5 === 0 ? 3 : 1) : y % 5 === 0 ? 4 : 2]
                : PLASTER[x < 0 ? 0 : 1],
            );
          }
        }
        layer.ellipse(middle, roofTop + 37, 9, 9, (_x, _y, u, v) =>
          Math.hypot(u, v) > 0.78 ? GOLD[2] : '#3b4fa0',
        );
        starShape(layer, middle, roofTop + 37, 6, [AETHER[0], AETHER[1], AETHER[2]]);
        door(layer, middle - 8, bottom, ['#cfa0ec', '#9a68c8', '#7a4fa8', '#573a85']);
        windowPane(layer, left + 32, wallTop + 14);
        windowPane(layer, right - 44, wallTop + 14);
        // Trepadeira.
        for (let i = 0; i < 90; i++) {
          const y = i * 0.62;
          const x = left + 7 + Math.sin(i / 5) * 4 + (fractalNoise(i, 2) - 0.5) * 7;
          layer.ellipse(
            x,
            wallTop + 6 + y * 0.62,
            2.6,
            2.2,
            (_x, _y, u, v) => LEAF[u + v < -0.2 ? 1 : u + v < 0.6 ? 2 : 3],
          );
          if (i % 11 === 0) layer.set(Math.round(x), Math.round(wallTop + 6 + y * 0.62), '#ffcfe2');
        }
      },
    }),
  'house-forge': () =>
    house({
      roof: 'slate',
      wall: 'stone',
      w: 112,
      roofTall: 44,
      wallTall: 42,
      chimney: 12,
      extra: (layer, { bottom, left, wallTop, right }) => {
        // Boca da fornalha.
        layer.ellipse(left + 33, bottom - 15, 19, 21, (_x, y) => (y < bottom ? STONE[1] : null));
        layer.ellipse(left + 33, bottom - 13, 15, 18, (x, y) => {
          if (y >= bottom) return null;
          const heat =
            (bottom - y) / 30 +
            Math.abs(x - left - 33) / 26 +
            (fractalNoise(x / 4, y / 5) - 0.5) * 0.7;
          return heat < 0.3
            ? FIRE[0]
            : heat < 0.5
              ? FIRE[1]
              : heat < 0.72
                ? FIRE[2]
                : heat < 0.95
                  ? FIRE[3]
                  : '#5a2438';
        });
        rect(layer, left + 14, bottom - 3, 38, 3, STONE[2]);
        door(layer, left + 66, bottom);
        windowPane(layer, right - 24, wallTop + 15, 11, 12, false);
        const steel = '#4b4a70';
        const hammer = [3, 4, 5, 6, 7, 8, 9].flatMap((x) => [
          [x, 3, steel],
          [x, 4, '#6b6d9c'],
        ]);
        sign(layer, left + 48, wallTop + 9, [
          ...hammer,
          [6, 5, WOOD[3]],
          [6, 6, WOOD[3]],
          [6, 7, WOOD[3]],
          [6, 8, WOOD[3]],
        ]);
      },
    }),
  'house-dojo': () =>
    house({
      roof: 'red',
      wall: 'wood',
      w: 120,
      roofTall: 50,
      wallTall: 40,
      extra: (layer, { bottom, left, right, wallTop, middle, roofTop }) => {
        rect(layer, left - 6, wallTop + 3, right - left + 12, 4, (_x, y) =>
          y === 0 ? GOLD[1] : y === 3 ? GOLD[3] : GOLD[2],
        );
        for (const x of [left + 2, right - 16])
          for (let i = 0; i < 7; i++)
            rect(layer, x + i, roofTop - 5 + i, 14 - i * 2, 1, GOLD[i < 2 ? 0 : 2]);
        door(layer, middle - 14, bottom, ['#f7ead0', '#efdcb8', '#dcc199', '#8b5a40'], 28, 26);
        for (const [x, ink] of [
          [left + 12, '#b84a4c'],
          [right - 26, '#b84a4c'],
        ]) {
          rect(layer, x, wallTop + 9, 14, 24, (dx, dy) =>
            dy > 20 && Math.abs(dx - 6.5) < dy - 20
              ? null
              : dx === 0 || dx === 13
                ? '#ffd166'
                : ink,
          );
          starShape(layer, x + 7, wallTop + 19, 4, ['#fffbe0', '#ffe27a', '#ffd166']);
        }
      },
    }),
  'house-orange': () =>
    house({
      roof: 'orange',
      wall: 'plaster',
      w: 92,
      chimney: 66,
      timber: true,
      extra: (layer, { bottom, left, right, wallTop }) => {
        door(layer, left + 38, bottom);
        windowPane(layer, left + 12, wallTop + 13);
        windowPane(layer, right - 24, wallTop + 13);
      },
    }),
  'house-teal': () =>
    house({
      roof: 'teal',
      wall: 'plaster',
      w: 92,
      chimney: 12,
      timber: true,
      extra: (layer, { bottom, left, right, wallTop }) => {
        door(layer, left + 16, bottom, ['#a9ecd6', '#4aa79c', '#357f82', '#2b5f6c']);
        windowPane(layer, left + 46, wallTop + 13);
        windowPane(layer, right - 24, wallTop + 13);
      },
    }),
  stall: () => {
    const layer = new Layer(80, 66);
    for (const x of [6, 70]) rect(layer, x, 14, 4, 49, (dx) => WOOD[dx < 2 ? 1 : 3]);
    rect(layer, 10, 24, 60, 20, '#3b2a55');
    // Mercadorias.
    const goods = ['#ff6a7a', '#6ef3e0', '#ffd166', '#b56bff', '#7ab8ff', '#8fce52'];
    goods.forEach((color, i) => {
      const x = 15 + i * 10;
      layer.ellipse(x, 39, 3.6, 4, (_x, _y, u, v) => (u + v < -0.5 ? '#ffffff' : color));
      rect(layer, x - 1, 33, 2, 3, WOOD[0]);
    });
    rect(layer, 5, 42, 70, 19, (x, y) =>
      y < 2
        ? WOOD[0]
        : y === 2
          ? WOOD[3]
          : x % 12 === 0
            ? WOOD[3]
            : x % 12 === 1
              ? WOOD[0]
              : WOOD[y > 15 ? 2 : 1],
    );
    rect(layer, 26, 46, 28, 10, (x, y) => (x === 0 || y === 0 ? GOLD[0] : '#f2d9a8'));
    starShape(layer, 40, 51, 4, ['#7d52b0', '#a877d4', '#583a8a']);
    // Toldo listrado com babado.
    for (let y = 0; y < 24; y++) {
      const inset = Math.round((1 - y / 24) * 6);
      for (let x = 1 + inset; x < 79 - inset; x++) {
        const stripe = Math.floor((x - 1) / 9.8) % 2;
        const scallop = y > 18 && ((x - 1) % 9.8) - 4.9;
        if (scallop !== false && (scallop / 4.9) ** 2 + ((y - 18) / 6) ** 2 > 1) continue;
        const shade = y < 2 ? 0 : y > 16 ? 2 : 1;
        layer.set(
          x,
          y + 2,
          stripe
            ? ['#ffffff', '#fbeede', '#d8c3cf'][shade]
            : ['#c79af0', '#8a5cc4', '#63419a'][shade],
        );
      }
    }
    layer.outline(INK);
    const canvas = new Canvas(80, 66);
    layer.drawTo(canvas);
    return canvas;
  },
};
