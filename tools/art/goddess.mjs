// Desenha a deusa. Linha 0: olhos abertos. Linha 1: olhos fechados. Uso: node tools/art/goddess.mjs [prévia]
import { bezier, Layer } from './layer.mjs';
import { rampColor } from './noise.mjs';
import { Canvas } from './png.mjs';

const WIDTH = 216;
const HEIGHT = 144;
const FRAMES = 8;
const TAU = Math.PI * 2;
const CX = 108;

const INK = '#2a2058';
const CLOTH = ['#ffffff', '#e8ecff', '#c5cbfa', '#9a9be6', '#7470c4'];
const HAIR = [
  '#2f2470',
  '#3f2f8c',
  '#5b40a8',
  '#8250bc',
  '#a970cc',
  '#7fb4dc',
  '#6ef3e0',
  '#c8fff6',
];
const GOLD = { light: '#fff0b8', mid: '#ffc861', dark: '#c9793c' };
const SKIN = { light: '#ffe9dc', mid: '#f8cdbd', dark: '#d99aa6' };

const mirrored = (side) => (x, y) => [CX + side * x, y];

function feather(layer, base, angle, length, width, side, tones) {
  const at = mirrored(side);
  const tip = [base[0] + Math.cos(angle) * length, base[1] + Math.sin(angle) * length];
  const bend = [
    base[0] + Math.cos(angle - 0.22) * length * 0.6,
    base[1] + Math.sin(angle - 0.22) * length * 0.6,
  ];
  const plume = new Layer(WIDTH, HEIGHT);
  plume.stroke(
    bezier(at(...base), at(...bend), at(...bend), at(...tip)),
    (t) => width * Math.min(1, 0.55 + t * 1.4) * Math.sqrt(Math.max(0, 1 - t ** 5)),
    (t, across) => {
      const down = across * side;
      if (Math.abs(across) < 0.2 && t < 0.8) return tones[2];
      return down > 0.35 || t > 0.93 ? tones[2] : down > -0.2 ? tones[1] : tones[0];
    },
  );
  plume.outline(tones[3]);
  for (const [index, color] of plume.cells) layer.cells.set(index, color);
}

function drawWing(side, t, place) {
  const flap = Math.sin(t) * 0.09;
  const layer = new Layer(WIDTH, HEIGHT);
  const bone = (k) => {
    const lift = flap * 26 * k;
    const [x, y] = bezier([5, 60], [16, 34], [30, 24], [52, 26])(k);
    return [x, y - lift];
  };
  const far = ['#c5cbfa', '#a9aef0', '#8a86d6', '#54489c'];
  const middle = ['#e8ecff', '#d3d9ff', '#a9aef0', '#6a60b8'];
  const near = ['#ffffff', '#f4f6ff', '#c5cbfa', '#8a86d6'];
  // De baixo para cima, para a pena de fora ficar por cima da vizinha.
  for (let i = 0; i < 11; i++) {
    const k = 0.1 + (i / 10) * 0.9;
    feather(layer, bone(k), 1.75 - k * 2.05 - flap * (0.6 + k), 25 + k * 23, 4.1, side, far);
  }
  for (let i = 0; i < 9; i++) {
    const k = 0.08 + (i / 8) * 0.86;
    feather(layer, bone(k), 1.7 - k * 1.85 - flap * (0.4 + k), 16 + k * 14, 3.7, side, middle);
  }
  for (let i = 0; i < 8; i++) {
    const k = 0.04 + (i / 7) * 0.9;
    feather(layer, bone(k), 1.6 - k * 1.6 - flap, 9 + k * 6, 3.2, side, near);
  }
  const at = mirrored(side);
  layer.stroke(
    (k) => at(...bone(k)),
    (k) => 2.9 - k * 1.2,
    (_k, across) => (across * side > 0.3 ? '#e8ecff' : '#ffffff'),
  );
  place(layer.outline(INK));
}

function drawHalo(t, place) {
  const layer = new Layer(WIDTH, HEIGHT);
  const cy = 36;
  for (let i = 0; i < 480; i++) {
    const angle = (i / 480) * TAU;
    layer.set(
      Math.floor(CX + Math.cos(angle) * 19),
      Math.floor(cy + Math.sin(angle) * 19),
      angle > Math.PI ? GOLD.light : GOLD.mid,
    );
  }
  // Oito cacos girando: um oitavo de volta por ciclo fecha a animação sem emenda.
  for (let i = 0; i < 8; i++) {
    const angle = ((i + t / TAU) * TAU) / 8;
    const long = 7;
    const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
    const point = (radius, across) => [
      CX + dx * radius - dy * across,
      cy + dy * radius + dx * across,
    ];
    layer.polygon(
      [point(22, 0), point(24.5, 2.3), point(22 + long + 2, 0), point(24.5, -2.3)],
      (x, y) => ((x - CX) * -dy + (y - cy) * dx > 0 ? '#38b6cf' : '#c8fff6'),
    );
  }
  place(layer);
}

function hairColor(progress, across, x, y) {
  return rampColor(HAIR, progress * 7.2 - across * 0.7, x, y);
}

function drawBackHair(t, place) {
  const layer = new Layer(WIDTH, HEIGHT);
  for (const side of [-1, 1]) {
    const at = mirrored(side);
    const strands = [
      [20, 122, 4.6],
      [27, 110, 4.2],
      [14, 104, 6],
    ];
    strands.forEach(([x, y, width], index) => {
      const sway = Math.sin(t - 0.9 - index * 0.7) * 3 * side;
      layer.stroke(
        bezier(
          at(3, 34),
          at(17, 44),
          at(x - 7 + sway * 0.3, 78),
          at(x + sway, y + Math.cos(t - index) * 1.5),
        ),
        (k) => width * (1 - k ** 4) + 0.5,
        (k, across, px, py) => hairColor(k, across * -side, px, py),
      );
    });
  }
  // Estrelas presas no cabelo.
  for (const [dx, y] of [
    [-18, 66],
    [17, 74],
    [-21, 84],
    [22, 92],
    [-16, 100],
    [19, 56],
    [14, 104],
    [-23, 74],
  ]) {
    const x = CX + dx;
    if (layer.has(x, y) && Math.sin(t + x) > -0.5) layer.set(x, y, '#ffffff');
  }
  place(layer.outline(INK));
}

function drawDress(t, place) {
  const hem = (x) => 125 + Math.sin(x / 5.2 + t) * 1.8 - Math.abs(x - CX) * 0.1;
  const half = (y) => {
    if (y < 73) return 9.6 - (y - 55) * 0.2;
    const k = (y - 73) / 52;
    return 6 + k ** 0.8 * 17 + Math.sin(k * 3 - t) * 0.9 * k;
  };
  const layer = new Layer(WIDTH, HEIGHT);
  for (let y = 54; y < 130; y++) {
    const lean = Math.sin(t - y / 22) * 1.6 * Math.max(0, (y - 78) / 50);
    for (let x = CX - 30; x < CX + 30; x++) {
      const offset = x + 0.5 - CX - lean;
      const u = offset / half(y);
      if (Math.abs(u) > 1 || y > hem(x)) continue;
      let shade = 0.4 + u * 1.1;
      if (y > 76)
        shade += Math.sin(u * 8.5 + (y - 76) * 0.012 * Math.sin(t)) * 0.95 + (y - 76) / 48;
      let color = CLOTH[Math.max(0, Math.min(4, Math.round(shade)))];
      if (y > hem(x) - 2.2) color = u > 0.35 ? GOLD.dark : GOLD.mid;
      else if (y > hem(x) - 4 && Math.floor(x / 2) % 3 === 0) color = GOLD.mid;
      layer.set(x, y, color);
    }
  }
  // Cinto e faixa central.
  for (let y = 72; y < 76; y++)
    for (let x = CX - 8; x < CX + 8; x++)
      if (layer.has(x, y)) layer.set(x, y, y === 72 ? GOLD.light : y === 75 ? GOLD.dark : GOLD.mid);
  layer.polygon(
    [
      [CX - 3, 76],
      [CX + 3, 76],
      [CX + 5 + Math.sin(t - 3) * 1.2, 113],
      [CX + Math.sin(t - 3) * 1.6, 119],
      [CX - 5 + Math.sin(t - 3) * 1.2, 113],
    ],
    (x) => (x < CX - 2 ? GOLD.light : x > CX + 2 ? GOLD.dark : '#5b40a8'),
  );
  for (const y of [84, 93, 102])
    layer
      .set(CX, y, '#6ef3e0')
      .set(CX, y + 1, '#c8fff6')
      .set(CX - 1, y + 1, '#6ef3e0')
      .set(CX + 1, y + 1, '#6ef3e0')
      .set(CX, y + 2, '#6ef3e0');
  place(layer.outline(INK));
}

function drawHead(eyesOpen, t, place) {
  const neck = new Layer(WIDTH, HEIGHT);
  neck.polygon(
    [
      [CX - 3, 46],
      [CX + 3, 46],
      [CX + 3, 53],
      [CX + 9, 57],
      [CX - 9, 57],
      [CX - 3, 53],
    ],
    (_x, y) => (y < 51 ? SKIN.dark : SKIN.mid),
  );
  neck.polygon(
    [
      [CX - 6, 56],
      [CX + 6, 56],
      [CX, 63],
    ],
    SKIN.light,
  );
  for (let x = -7; x <= 7; x++)
    neck.set(
      CX + x,
      55 + Math.round((1 - (x / 7) ** 2) * 3),
      Math.abs(x) < 2 ? '#6ef3e0' : GOLD.mid,
    );
  place(neck);

  const face = new Layer(WIDTH, HEIGHT);
  face.ellipse(CX, 38.5, 8.6, 9.4, (_x, _y, u, v) =>
    u > 0.72 || v > 0.86 ? SKIN.mid : SKIN.light,
  );
  face.polygon(
    [
      [CX - 6, 42],
      [CX + 6, 42],
      [CX + 2, 50],
      [CX - 2, 50],
    ],
    (x, y) => (y > 47 && x > CX ? SKIN.mid : SKIN.light),
  );
  face.outline('#8a4f78');
  for (const side of [-1, 1]) {
    const x = side < 0 ? CX - 6 : CX + 3;
    const outer = side < 0 ? x : x + 2;
    if (eyesOpen) {
      for (let i = 0; i < 3; i++) face.set(x + i, 39, INK);
      face.set(outer + side, 38, INK);
      for (let i = 0; i < 3; i++) face.set(x + i, 40, '#38b6cf').set(x + i, 41, '#6ef3e0');
      face
        .set(x + 1, 40, INK)
        .set(x + 1, 41, '#23648c')
        .set(x, 40, '#ffffff');
      face.set(outer, 41, '#ffffff');
    } else {
      for (let i = 0; i < 3; i++) face.set(x + i, 41, INK);
      face.set(outer + side, 40, INK);
    }
    face
      .set(side < 0 ? CX - 6 : CX + 5, 43, '#f5a9b8')
      .set(side < 0 ? CX - 5 : CX + 4, 43, '#f5a9b8');
  }
  face.set(CX, 43, SKIN.mid);
  for (let x = CX - 2; x < CX + 2; x++) face.set(x, 46, '#c4566f');
  face.set(CX - 1, 47, '#e58a98').set(CX, 47, '#e58a98');
  place(face);

  const hair = new Layer(WIDTH, HEIGHT);
  for (const side of [-1, 1]) {
    const at = mirrored(side);
    const sway = Math.sin(t - 0.4) * 1.3 * side;
    hair.stroke(
      bezier(at(0, 28), at(9, 27), at(11, 36), at(9.6, 47)),
      (k) => 3.1 - k * 1.2,
      (k, across, x, y) => hairColor(k * 0.32, across * -side - 0.3, x, y),
    );
    hair.stroke(
      bezier(at(9.6, 40), at(10, 52), at(14, 62), at(9.5 + sway, 80)),
      (k) => 2.5 * (1 - k ** 3) + 0.4,
      (k, across, x, y) => hairColor(0.25 + k * 0.72, across * -side, x, y),
    );
    hair.stroke(
      bezier(at(0, 31), at(3.5, 32), at(6.5, 34), at(8, 39)),
      (k) => 3.6 - k * 2.6,
      (k, across, x, y) => hairColor(0.16 + k * 0.15, across * -side, x, y),
    );
  }
  place(hair.outline(INK));

  const crown = new Layer(WIDTH, HEIGHT);
  crown.polygon(
    [
      [CX - 9, 31],
      [CX - 9, 26],
      [CX - 5, 29],
      [CX - 3, 24],
      [CX, 28],
      [CX + 3, 24],
      [CX + 5, 29],
      [CX + 9, 26],
      [CX + 9, 31],
      [CX, 33],
    ],
    (x, y) => (y > 30 ? GOLD.dark : x < CX ? GOLD.light : GOLD.mid),
  );
  crown.polygon(
    [
      [CX, 19],
      [CX + 3, 25.5],
      [CX, 32],
      [CX - 3, 25.5],
    ],
    (x, y) => (x < CX ? (y < 26 ? '#ffffff' : '#6ef3e0') : y < 26 ? '#6ef3e0' : '#38b6cf'),
  );
  place(crown.outline(INK));
}

function drawArms(t, place) {
  for (const side of [-1, 1]) {
    const at = mirrored(side);
    const sway = Math.sin(t - 1.2) * 1.4;
    const sleeve = new Layer(WIDTH, HEIGHT);
    sleeve.polygon(
      [
        at(9, 56),
        at(14, 62),
        at(20, 72),
        at(23 + sway * 0.6, 91 + sway),
        at(17 + sway, 95),
        at(12, 82),
        at(7, 74),
        at(8, 66),
      ],
      (x, y) => {
        const reach = (x - CX) * side;
        if (y > 88 + (reach - 17) * -0.6) return GOLD.mid;
        return CLOTH[
          Math.max(
            0,
            Math.min(
              3,
              Math.round((y - 60) / 13 + (side > 0 ? 0.6 : 0) + Math.sin(reach * 1.1) * 0.7),
            ),
          )
        ];
      },
    );
    sleeve.ellipse(CX + side * 9.6, 58.5, 4, 3.6, (_x, _y, u, v) =>
      v > 0.3 || u > 0.5 ? CLOTH[1] : CLOTH[0],
    );
    place(sleeve.outline(INK));
    const hand = new Layer(WIDTH, HEIGHT);
    hand.stroke(
      bezier(at(12, 74), at(9, 75), at(6, 73), at(3.6, 70)),
      (k) => 1.9 - k * 0.3,
      (_k, across) => (across * side > 0.3 ? SKIN.mid : SKIN.light),
    );
    place(hand.outline('#8a4f78'));
  }
  const orb = new Layer(WIDTH, HEIGHT);
  const pulse = 4.1 + Math.sin(t) * 0.5;
  orb.ellipse(CX, 66.5, pulse, pulse, (_x, _y, u, v) =>
    Math.hypot(u + 0.25, v + 0.3) < 0.5
      ? '#ffffff'
      : Math.hypot(u, v) < 0.75
        ? '#a6f4ee'
        : '#6ef3e0',
  );
  place(orb.outline('#38b6cf'));
}

const sheet = new Canvas(WIDTH * FRAMES, HEIGHT * 2);
for (let row = 0; row < 2; row++) {
  for (let frame = 0; frame < FRAMES; frame++) {
    const t = (frame / FRAMES) * TAU;
    const place = (layer) =>
      layer.drawTo(sheet, frame * WIDTH, row * HEIGHT + 3 + Math.round(Math.sin(t) * 1.4));
    drawHalo(t, place);
    for (const side of [-1, 1]) drawWing(side, t, place);
    drawBackHair(t, place);
    drawDress(t, place);
    drawHead(row === 0, t, place);
    drawArms(t, place);
  }
}
sheet.save('public/assets/sprites/goddess.png');

if (process.argv[2]) {
  const preview = new Canvas(WIDTH * 2, HEIGHT);
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH * 2; x++) {
      const [column, row] = x < WIDTH ? [0, 0] : [5, 1];
      const from = ((row * HEIGHT + y) * sheet.width + column * WIDTH + (x % WIDTH)) * 4;
      sheet.data.copy(preview.data, (y * preview.width + x) * 4, from, from + 4);
    }
  }
  preview.scaled(4, '#1a1440').save(process.argv[2]);
}
