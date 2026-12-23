import { createRandom, dither, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { INK, shaded, WOOD } from '../world/palette.mjs';
import { ABYSS, BARK, MOSS, RING } from './palette.mjs';

const RIM = 15;
/** Até onde o tronco aparece antes de sumir na névoa. */
const TRUNK = 190;

/** Copas distantes lá embaixo, cobertas de névoa. */
export function paintAbyss(canvas, ramp = ABYSS) {
  const { width: W, height: H } = canvas;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      canvas.set(x, y, rampColor(ramp, 4.4 + fractalNoise(x / 70, y / 50) * 2, x, y));
  const random = createRandom(77);
  const crowns = Array.from({ length: 420 }, () => ({
    x: random() * W,
    y: random() * (H + 60),
    r: 18 + random() * 26,
  })).toSorted((a, b) => a.y - b.y);
  for (const { x: cx, y: cy, r } of crowns)
    for (let y = Math.floor(cy - r); y < cy + r; y++)
      for (let x = Math.floor(cx - r); x < cx + r; x++) {
        const [u, v] = [(x - cx) / r, (y - cy) / (r * 0.84)];
        if (u * u + v * v > 0.92 + fractalNoise(x / 3, y / 3) * 0.16) continue;
        const light = -(u * 0.5 + v * 0.8) + (fractalNoise(x / 3, y / 2.6) - 0.5) * 1.3;
        canvas.set(x, y, rampColor(ramp, 4.1 - light * 1.1, x, y));
      }
  paintGiants(canvas, ramp);
  // Névoa em faixas, que engole o pé de tudo, e luz que desce pelas copas.
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const mist = fractalNoise(x / 95 + 9, y / 34);
      const shaft = fractalNoise((x + y * 0.55) / 46, 3.3);
      if (mist > 0.6 + dither(x, y) * 0.22) canvas.set(x, y, ramp[mist > 0.76 ? 2 : 3]);
      else if (shaft > 0.62 + dither(x, y) * 0.28) canvas.set(x, y, ramp[3]);
    }
}

/** Troncos imensos ao longe, com gente morando dentro. */
function paintGiants(canvas, ramp) {
  const { width: W, height: H } = canvas;
  const random = createRandom(19);
  for (let i = 0; i < 9; i++) {
    const cx = ((i + 0.2 + random() * 0.6) / 9) * W;
    const half = 17 + random() * 24;
    const deep = ramp.length - 1 - (i % 3 === 0 ? 0 : 1);
    for (let y = 0; y < H; y++) {
      const wide = half * (1 + Math.sin(y / 90 + i) * 0.13);
      const bend = Math.sin(y / 170 + i * 2) * 13;
      for (let x = Math.floor(cx + bend - wide); x < cx + bend + wide; x++) {
        const u = (x - cx - bend) / wide;
        const groove = fractalNoise(x / 4, y / 60 + i);
        canvas.set(x, y, rampColor(ramp, deep - 0.5 + u * 0.8 + (groove - 0.5) * 2, x, y));
      }
    }
    for (let k = 0; k < 7; k++) {
      const y = Math.floor(random() * H);
      const x = Math.floor(cx + Math.sin(y / 170 + i * 2) * 13 + (random() - 0.5) * half);
      for (let dy = 0; dy < 4; dy++)
        for (let dx = 0; dx < 3; dx++) canvas.set(x + dx, y + dy, dy === 0 ? '#ffe9a0' : '#e89a4a');
    }
  }
}

export function paintTrunk(canvas, { x: cx, y: cy, rx, ry }, mistRamp = ABYSS) {
  for (let y = cy; y < Math.min(canvas.height, cy + ry + TRUNK); y++) {
    const depth = Math.max(0, (y - cy - ry * 0.6) / TRUNK);
    const half = rx * (0.8 - Math.min(0.3, depth * 1.1) + Math.max(0, depth - 0.55) * 0.4);
    for (let x = Math.floor(cx - half); x < cx + half; x++) {
      // Some na névoa aos poucos, com a borda irregular.
      const fog = depth + (fractalNoise(x / 14, y / 20) - 0.5) * 0.5;
      if (fog > 0.45 + dither(x, y) * 0.6) continue;
      const u = (x - cx) / half;
      const groove = fractalNoise(x / 4 + Math.sin(y / 26) * 0.7, y / 46);
      const tone = 2.1 + u * 1.7 + (groove - 0.5) * 3 + (depth < 0.12 ? 1.5 : 0);
      const misty = fog > 0.3 + dither(x, y) * 0.4;
      canvas.set(x, y, rampColor(misty ? mistRamp : BARK, misty ? tone + 1.4 : tone, x, y));
    }
  }
}

/** Cipós e raízes que pendem da borda, na frente do tronco. */
export function paintFringe(canvas, { x: cx, y: cy, rx, ry }) {
  const random = createRandom(Math.round(cx + cy));
  for (let i = 0; i < rx / 2.4; i++) {
    const u = random() * 1.9 - 0.95;
    const from = cy + RIM - 3 + ry * Math.sqrt(1 - u * u);
    const long = 8 + random() ** 2 * 62;
    const isRoot = random() < 0.35;
    for (let t = 0; t < long; t++) {
      const x = Math.round(cx + u * rx + Math.sin(t / 9 + i) * (t / 22));
      const y = Math.round(from + t);
      const ramp = isRoot ? BARK : MOSS;
      canvas.set(x, y, ramp[t < 4 ? 3 : 4]);
      if (!isRoot && t % 5 < 2) canvas.set(x + (t % 2 ? 1 : -1), y, MOSS[t % 3 ? 3 : 2]);
    }
  }
}

/** Desenho entalhado no tampo: um anel de runas em volta do meio. */
function carveTop(canvas, { x: cx, y: cy, rx, ry }) {
  for (const [ring, gap] of [
    [0.6, 0],
    [0.5, 0],
    [0.55, 9],
  ])
    for (let i = 0; i < 900; i++) {
      const a = (i / 900) * Math.PI * 2;
      if (gap && Math.floor(i / gap) % 3) continue;
      const wild = fractalNoise(Math.cos(a) * 5 + cx, Math.sin(a) * 5);
      // O tempo já apagou uns pedaços.
      if (wild > 0.62) continue;
      const [x, y] = [cx + Math.cos(a) * rx * ring, cy + Math.sin(a) * ry * ring];
      canvas.set(Math.round(x), Math.round(y), RING[4]);
      canvas.set(Math.round(x), Math.round(y) + 1, RING[1]);
    }
}

/** Tampo de tronco cortado: anéis de crescimento, rachaduras e musgo na borda. */
export function paintTop(canvas, { x: cx, y: cy, rx, ry }) {
  for (let y = cy - ry - 2; y <= cy + ry + RIM + 1; y++)
    for (let x = cx - rx - 2; x <= cx + rx + 2; x++) {
      const [u, v] = [(x - cx) / rx, (y - cy) / ry];
      const angle = Math.atan2(v, u);
      const wobble =
        (fractalNoise(Math.cos(angle) * 3 + cx, Math.sin(angle) * 3 + cy) - 0.5) * 0.05;
      const r = Math.hypot(u, v) + wobble;
      if (r > 1) {
        // Lateral do tronco, com musgo escorrendo.
        const under = Math.hypot(u, (y - RIM - cy) / ry) + wobble;
        if (y < cy || under > 1) continue;
        const drip = fractalNoise(x / 5, cy) * RIM * 1.25;
        const height = y - (cy + ry * Math.sqrt(Math.max(0, 1 - u * u)));
        if (height > RIM - 2) canvas.set(x, y, INK);
        else if (height < drip - 3) canvas.set(x, y, MOSS[height < 2 ? 2 : u > 0.3 ? 4 : 3]);
        else
          canvas.set(
            x,
            y,
            BARK[(x + Math.floor(fractalNoise(x / 6, 2) * 5)) % 5 === 0 ? 4 : u > 0.35 ? 3 : 2],
          );
        continue;
      }
      const moss = r + (fractalNoise(x / 13, y / 9) - 0.5) * 0.62;
      if (moss > 0.86) {
        const light = fractalNoise(x / 10, y / 7) * 2.6;
        const tuft = fractalNoise(x / 1.7, y / 1.7) > 0.7 ? -1 : 0;
        canvas.set(x, y, rampColor(MOSS, 2.7 - light + tuft + (moss < 0.9 ? 1.4 : 0), x, y));
        continue;
      }
      const ring = r * (rx / 8.5) + (fractalNoise(x / 26, y / 18) - 0.5) * 1.5;
      const within = ring - Math.floor(ring);
      const tone = 1.1 + r * 1.1 + (fractalNoise(x / 34, y / 22) - 0.5) * 2;
      const crack = Math.abs(Math.sin(angle * 5.5 + cx)) < 0.018 / Math.max(0.12, r) && r > 0.3;
      canvas.set(x, y, crack ? RING[4] : rampColor(RING, within < 0.15 ? tone + 1.2 : tone, x, y));
    }
}

function paintBridge(canvas, { width, points: [[ax, ay], [bx, by]] }) {
  const long = Math.hypot(bx - ax, by - ay);
  const [ux, uy] = [(bx - ax) / long, (by - ay) / long];
  const half = width / 2;
  const at = (x, y) => {
    const along = (x - ax) * ux + (y - ay) * uy;
    const side = (x - ax) * -uy + (y - ay) * ux;
    return along >= -3 && along <= long + 3 && Math.abs(side) <= half ? { along, side } : null;
  };
  const pad = half + 8;
  for (let y = Math.floor(Math.min(ay, by) - pad); y < Math.max(ay, by) + pad + 6; y++)
    for (let x = Math.floor(Math.min(ax, bx) - pad); x < Math.max(ax, bx) + pad; x++) {
      const spot = at(x, y);
      if (!spot) {
        if (at(x, y - 5)) canvas.set(x, y, at(x, y - 3) ? WOOD[4] : INK);
        continue;
      }
      const plank = Math.floor((spot.along + 3) / 8);
      const within = (spot.along + 3) % 8;
      if (Math.abs(spot.side) > half - 2)
        canvas.set(x, y, Math.floor(spot.along) % 5 < 2 ? RING[3] : RING[0]);
      else if (within < 1.3) canvas.set(x, y, WOOD[4]);
      else {
        const tone =
          fractalNoise(plank * 7.3, 4) * 2 + fractalNoise(spot.side / 4, plank * 3) * 0.9;
        canvas.set(x, y, rampColor(WOOD, tone + (within > 6.6 ? 0.9 : 0), x, y));
      }
    }
}

export function drawCanopyCity({ plan, platforms, bridges, shadows }) {
  const canvas = new Canvas(plan.width, plan.height);
  paintAbyss(canvas);
  for (const platform of platforms.toSorted((a, b) => a.y - b.y)) {
    paintTrunk(canvas, platform);
    paintTop(canvas, platform);
    paintFringe(canvas, platform);
    if (platform.rx > 120) carveTop(canvas, platform);
  }
  for (const bridge of bridges) paintBridge(canvas, bridge);
  for (const { x: cx, y: cy, half } of shadows)
    for (let y = Math.floor(cy - half * 0.42); y <= cy + half * 0.42; y++)
      for (let x = Math.floor(cx - half); x <= cx + half * 1.3; x++) {
        const r = Math.hypot((x - cx - half * 0.15) / (half * 1.15), (y - cy) / (half * 0.42));
        if (r < 0.86 || (r < 1 && dither(x, y) > 0.5)) {
          const from = (y * canvas.width + x) * 4;
          const hex = canvas.data.subarray(from, from + 3).toString('hex');
          canvas.set(x, y, shaded(`#${hex}`));
        }
      }
  return canvas;
}
