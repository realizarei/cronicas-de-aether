import { bezier, Layer } from '../layer.mjs';
import { createRandom, dither, fractalNoise } from '../noise.mjs';
import { Canvas } from '../png.mjs';

/** Madeira velha, quase osso na luz e quase noite na sombra. */
export const ELDER = ['#d9d8c0', '#a9ab98', '#7b8480', '#566069', '#3b4356', '#282a43', '#19172e'];
const VOID = '#0b0914';
export const EMBER = ['#ffe9a0', '#ffb84d', '#f0703c', '#b93a44', '#742448', '#431a40'];
const AMBER = ['#fff6c8', '#ffd166', '#d98a3a', '#8a4a34', '#452238'];
export const NIGHT_LEAF = ['#b9cf7a', '#7da05a', '#4f7a50', '#335a4b', '#234444', '#182f3a'];
const BURNT_LEAF = ['#ffb84d', '#e0623c', '#a83a44', '#6c2646', '#40193c', '#25122e'];

const at = (ramp, tone) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(tone)))];

/**
 * Pálpebra de 0 a 1, o quanto a testa pesa, o quanto a boca abre, se está em brasa.
 * A boca é sempre um rasgo na madeira, nunca um sorriso.
 */
export const MOODS = {
  asleep: { lid: 0, brow: 0, jaw: 0 },
  drowsy: { lid: 0.4, brow: -2, jaw: 0.1 },
  awake: { lid: 0.85, brow: 2, jaw: 0.22 },
  rage: { lid: 1, brow: 12, jaw: 1, isHot: true },
  sad: { lid: 0.6, brow: -9, jaw: 0.13 },
};

/** Um feixe de madeira com volume e veios que correm por dentro dele. */
function strand(layer, points, width, seed, shade = 0) {
  layer.stroke(bezier(...points), width, (t, side, x, y) => {
    const vein = fractalNoise(side * 3.2 + seed * 7.1, t * 9 + seed) - 0.5;
    const knot = Math.sin(t * 40 + side * 3 + seed * 5) > 0.93 ? 1 : 0;
    const round = side < 0 ? -side * 0.5 : side * side * 2.6;
    return at(ELDER, 1.3 + shade + round + vein * 3.4 + knot + dither(x, y) * 0.9);
  });
}

/** O tronco trançado: raízes que subiram umas pelas outras durante séculos. */
function drawTrunk(layer, { cx, top, foot, half, k }) {
  const random = createRandom(23);
  for (let y = Math.round(top); y < foot - 6 * k; y++)
    for (let x = Math.floor(cx - half * 0.96); x < cx + half * 0.96; x++)
      layer.set(x, y, at(ELDER, 4.6 + fractalNoise(x / 7, y / 30) * 2));
  // Raízes que saem de lado, as mais longas por trás.
  for (const [from, out, wide] of [
    [0.92, 1.75, 0.2],
    [0.78, 1.42, 0.17],
    [0.55, 1.05, 0.14],
  ])
    for (const s of [-1, 1]) {
      const wild = (random() - 0.5) * 16 * k;
      strand(
        layer,
        [
          [cx + s * half * from, foot - 92 * k],
          [cx + s * half * (from + 0.12), foot - 40 * k + wild],
          [cx + s * half * (out - 0.3), foot - 16 * k],
          [cx + s * half * out, foot - 3],
        ],
        (t) => half * wide * (1 - t * 0.78) + Math.sin(t * 17) * k,
        random() * 9,
        0.7,
      );
    }
  // Os feixes do corpo se cruzam, dos de trás para os da frente.
  for (let i = 0; i < 17; i++) {
    const place = ((i * 7) % 17) / 16 - 0.5;
    const drift = (random() - 0.5) * 0.5;
    const edge = Math.abs(place) * 2;
    strand(
      layer,
      [
        [cx + (place + drift * 0.3) * half * 1.9, top - 4],
        [cx + (place + drift) * half * 1.7, top + (foot - top) * 0.32],
        [cx + (place - drift) * half * 1.8, top + (foot - top) * 0.66],
        [cx + place * half * 2.15, foot + 4],
      ],
      (t) => (9 + (i % 4) * 2.4) * k * (0.82 + t * 0.5) + Math.sin(t * 13 + i) * 1.3 * k,
      i * 1.7,
      0.5 + edge * 1.5,
    );
  }
}

function drawEye(layer, { x: ex, y: ey, rx, ry, side, k }, { lid, brow, isHot }) {
  const glow = isHot ? EMBER : AMBER;
  // A órbita é um oco podre, com a borda inchada.
  for (let ring = 0; ring < 3; ring++)
    layer.stroke(
      (t) => {
        const a = t * Math.PI * 2;
        const wild =
          1 + (fractalNoise(Math.cos(a) * 2 + side * 5, Math.sin(a) * 2 + ring) - 0.5) * 0.4;
        return [
          ex + Math.cos(a) * (rx + (7 - ring * 3) * k) * wild,
          ey + Math.sin(a) * (ry + (7 - ring * 3) * k) * wild,
        ];
      },
      () => 3.6 * k,
      (t, u) => at(ELDER, 1.2 + ring * 1.1 + (Math.sin(t * Math.PI * 2) > 0.1 ? 1.6 : 0) + u * 1.2),
    );
  layer.ellipse(ex, ey, rx, ry, (x, y, u, v) => {
    const wild = (fractalNoise(x / 4, y / 4) - 0.5) * 0.3;
    return Math.hypot(u, v) + wild > 1.02 ? null : VOID;
  });
  // A pálpebra desce em arco, com veios deitados.
  const edge = (u) => 1 - lid * 2 + 0.34 * (1 - u * u) * (lid > 0.9 ? 0 : 1);
  const closes = (u, v) => lid < 0.9 && v < edge(u) - 0.1;
  if (lid > 0) {
    // Lá no fundo, uma íris com anéis, como os de um tronco cortado.
    const r = ry * 0.86;
    layer.ellipse(ex, ey, r * 1.12, r, (x, y, u, v) => {
      if (closes(u * 0.6, v)) return null;
      const far = Math.hypot(u, v);
      if (Math.abs(u) < 0.13 + 0.05 * Math.sin(v * 9) && Math.abs(v) < 0.8) return VOID;
      const rings = Math.sin(far * 17 + fractalNoise(x / 3, y / 3) * 2) * 0.55;
      return at(glow, 0.5 + far * 3.2 + rings + dither(x, y) * 0.5);
    });
    layer.ellipse(ex - r * 0.36, ey - r * 0.34, 2.4 * k, 1.8 * k, lid > 0.7 ? '#ffffff' : null);
  }
  if (lid < 0.9) {
    layer.ellipse(ex, ey, rx * 1.04, ry * 1.04, (x, y, u, v) => {
      if (!closes(u, v)) return null;
      const vein = fractalNoise(x / 9, (y - u * u * 9) / 1.7 + side * 4);
      return at(ELDER, 1.5 + (vein - 0.5) * 4 + v * 1.1 + Math.abs(u) + dither(x, y) * 0.8);
    });
    const low = (u) => Math.min(0.94 * Math.sqrt(1 - u * u * 0.96), edge(u) - 0.1);
    for (const [drop, wide, shade] of [
      [3, 2.4, 4],
      [0, 3, 0.2],
    ])
      layer.stroke(
        (t) => {
          const u = t * 2 - 1;
          return [ex + u * rx * 1.06, ey + low(u) * ry + drop * k];
        },
        (t) => wide * k * Math.sin(Math.PI * (0.12 + t * 0.76)),
        (_t, u) => at(ELDER, shade + 0.6 + u),
      );
  }
  // Sobrancelha: uma raiz grossa que pesa sobre o olho.
  for (const [lift, wide, shade] of [
    [0, 8, 1.6],
    [-6, 6.5, 0],
  ])
    strand(
      layer,
      [
        [ex - side * rx * 1.5, ey - ry - (4 - brow) * k + lift * k],
        [ex - side * rx * 0.5, ey - ry - (13 - brow * 0.5) * k + lift * k],
        [ex + side * rx * 0.6, ey - ry - (15 + brow * 0.2) * k + lift * k],
        [ex + side * rx * 1.7, ey - ry + (4 + brow * 0.2) * k + lift * k],
      ],
      (t) => wide * k * Math.sin(Math.PI * (0.16 + t * 0.72)),
      side + lift,
      shade,
    );
  // Seiva velha que escorreu.
  for (const dx of [-0.45, 0.3])
    for (let y = 0; y < 40 * k; y++)
      if (fractalNoise(ex + dx, y / 5) > 0.3)
        layer.set(
          Math.round(ex + dx * rx + Math.sin(y / 7) * 1.4),
          Math.round(ey + ry + y),
          isHot ? EMBER[y % 4 ? 2 : 1] : ELDER[y % 3 ? 5 : 4],
        );
}

/** Um rasgo que vai quase de lado a lado, com lascas no lugar dos dentes. */
function drawMouth(layer, { cx, y: my, half, k }, { jaw, isHot }) {
  const wide = half * (0.34 + jaw * 0.24);
  const open = (2 + jaw * 34) * k;
  const lip = (u, side) =>
    my +
    Math.sin(u * 4.1 + 0.6) * 3.4 * k +
    side * open * Math.sqrt(Math.max(0, 1 - u * u)) * (side < 0 ? 0.75 : 1.1) +
    (fractalNoise(u * 9 + side, 3) - 0.5) * 7 * k * (0.4 + jaw);
  for (let x = Math.floor(cx - wide); x <= cx + wide; x++) {
    const u = (x - cx) / wide;
    const [top, bottom] = [lip(u, -1), lip(u, 1)];
    for (let y = Math.floor(top); y <= bottom; y++) {
      const v = (y - my) / open;
      const heat = Math.hypot(u, v * 0.8) + (fractalNoise(x / 5, y / 7) - 0.5) * 0.8;
      layer.set(x, y, isHot && jaw > 0.5 ? at(EMBER, 0.6 + heat * 5.4) : VOID);
    }
  }
  if (jaw > 0.15)
    for (let i = -7; i <= 7; i++) {
      const u = i / 7.6;
      const x = cx + u * wide;
      const long = open * (0.5 + fractalNoise(i * 3.3, 8) * 0.8);
      for (const side of [-1, 1])
        strand(
          layer,
          [
            [x, lip(u, side) + side * 3],
            [x + 1, lip(u, side) - side * long * 0.3],
            [x - 1, lip(u, side) - side * long * 0.6],
            [x + (i % 2) * 3 * k, lip(u, side) - side * long],
          ],
          (t) => (3.3 - t * 3) * k,
          i,
          side < 0 ? 0 : 1,
        );
    }
  // Fibras que não rasgaram e continuam presas dos dois lados.
  if (jaw > 0.5)
    for (const u of [-0.72, -0.31, 0.16, 0.58])
      strand(
        layer,
        [
          [cx + u * wide, lip(u, -1) - 2],
          [cx + u * wide + 5 * k, my - 6 * k],
          [cx + u * wide - 4 * k, my + 7 * k],
          [cx + u * wide * 0.94, lip(u, 1) + 2],
        ],
        (t) => (1.2 + Math.abs(t - 0.5) * 4) * k,
        u,
        1.6,
      );
  for (const [side, lift] of [
    [-1, -5],
    [1, 6],
  ])
    strand(
      layer,
      [
        [cx - wide * 1.16, lip(-1, side) + lift * k * 0.2],
        [cx - wide * 0.4, lip(-0.4, side) + lift * k],
        [cx + wide * 0.4, lip(0.4, side) + lift * k],
        [cx + wide * 1.16, lip(1, side) + lift * k * 0.2],
      ],
      (t) => 5 * k * Math.sin(Math.PI * (0.14 + t * 0.72)),
      side * 4,
      side < 0 ? 0.2 : 1.3,
    );
}

function drawCrown(layer, { cx, y: top, wide, deep, count, k }, ramp) {
  const random = createRandom(58);
  const puffs = Array.from({ length: count }, () => {
    const place = random() * 2 - 1;
    return {
      x: cx + place * wide,
      // Cai mais dos lados, como um capuz.
      y: top + deep * (random() * 0.5 + Math.abs(place) ** 1.7 * 0.6),
      r: (15 + random() * 17) * k,
    };
  }).toSorted((a, b) => a.y - b.y);
  for (const { x, y, r } of puffs) {
    layer.ellipse(x, y, r, r * 0.78, (px, py, u, v) => {
      const leaf = fractalNoise(px / 2.6, py / 2);
      if (u * u + v * v > 0.7 + leaf * 0.5) return null;
      return at(ramp, 1.9 + u * 0.8 + v * 1.9 + (leaf - 0.5) * 3.4 + dither(px, py) * 0.6);
    });
  }
}

/** Cipós que pendem da copa, alguns com uma luzinha na ponta. */
function drawVines(layer, { cx, y: top, wide, long, count, k }, isHot) {
  const random = createRandom(41);
  for (let i = 0; i < count; i++) {
    const x = cx + (random() * 2 - 1) * wide;
    if (Math.abs(x - cx) < wide * 0.42) continue;
    const end = top + long * (0.4 + random() * 0.6);
    for (let y = Math.round(top); y < end; y++) {
      const px = Math.round(x + Math.sin(y / 13 + i) * 1.6);
      layer.set(px, y, isHot ? BURNT_LEAF[4] : NIGHT_LEAF[4]);
      if ((y + i) % 7 === 0) layer.set(px + (y % 2 ? 1 : -1), y, isHot ? EMBER[2] : NIGHT_LEAF[2]);
    }
    if (i % 3 === 0) layer.ellipse(x, end, 2.2 * k + 1, 2.6 * k + 1, isHot ? EMBER[1] : AMBER[1]);
  }
}

/** A árvore-mãe inteira, em qualquer tamanho. `eyes` diz onde os olhos têm de ficar. */
export const drawAncient =
  ({ width, height, eyes, half, top, hasCrown = true }, mood) =>
  () => {
    const look = MOODS[mood];
    const layer = new Layer(width, height);
    const cx = width / 2;
    const k = half / 134;
    const body = { cx, top, foot: height - 4, half, k };
    drawTrunk(layer, body);
    // Um olho é maior que o outro. Ela não foi feita, ela cresceu.
    for (const side of [-1, 1])
      drawEye(
        layer,
        {
          x: cx + side * eyes.dx,
          y: eyes.y + (side < 0 ? 2 * k : -2 * k),
          rx: (side < 0 ? 39 : 34) * k,
          ry: (side < 0 ? 23 : 20) * k,
          side,
          k,
        },
        look,
      );
    // O nariz é só um nó comprido.
    for (const [dx, shade] of [
      [-7, 0.2],
      [6, 1.7],
    ])
      strand(
        layer,
        [
          [cx + dx * 0.4 * k, eyes.y - 26 * k],
          [cx + dx * 1.5 * k, eyes.y + 6 * k],
          [cx + dx * 2.2 * k, eyes.y + 34 * k],
          [cx + dx * 0.8 * k, eyes.y + 50 * k],
        ],
        (t) => (3 + t * 6) * k,
        dx,
        shade,
      );
    drawMouth(layer, { cx, y: eyes.y + 82 * k, half, k }, look);
    if (look.isHot)
      for (const [x, y, dx, dy] of [
        [-0.76, 0.86, 18, -46],
        [0.8, 0.9, -20, -52],
        [-0.86, 0.36, 15, -40],
        [0.84, 0.4, -14, -44],
        [-0.12, 0.24, 9, -30],
      ])
        layer.stroke(
          bezier(
            [cx + x * half, top + y * (height - top)],
            [cx + x * half + dx * k, top + y * (height - top) + dy * 0.3 * k],
            [cx + x * half - dx * 0.5 * k, top + y * (height - top) + dy * 0.7 * k],
            [cx + x * half + dx * k, top + y * (height - top) + dy * k],
          ),
          (t) => 2.3 * (1 - t) + 0.7,
          (t) => EMBER[t < 0.4 ? 0 : 1],
        );
    if (hasCrown) {
      const reach = Math.min(width / 2 - 26 * k, half * 1.55);
      const leaves = look.isHot ? BURNT_LEAF : NIGHT_LEAF;
      drawVines(
        layer,
        { cx, y: top + 20 * k, wide: reach, long: 110 * k, count: 30, k },
        look.isHot,
      );
      drawCrown(layer, { cx, y: top - 6 * k, wide: reach, deep: 74 * k, count: 96, k }, leaves);
    }
    layer.outline('#0f0c1e');
    const canvas = new Canvas(width, height);
    layer.drawTo(canvas);
    return canvas;
  };
