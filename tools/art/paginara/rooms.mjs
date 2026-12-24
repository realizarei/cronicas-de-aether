import { hash2 } from '../cells.mjs';
import { createRandom, fractalNoise, rampColor } from '../noise.mjs';
import { Canvas } from '../png.mjs';
import { BLUE, FIRE, fill, GREEN, glyph, INK, PAPER, RED, SPINES, WOOD } from './palette.mjs';

/** Uma sombra oval feita de letras. */
function letterShadow(canvas, random, cx, cy, rx, ry, color) {
  for (let y = cy - ry; y < cy + ry; y += 7)
    for (let x = cx - rx; x < cx + rx; x += 5) {
      const inside = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
      if (inside && random() < 0.82) glyph(canvas, x, y, Math.floor(random() * 10), color);
    }
}

/** Estante alta: livros em pé, tombados, empilhados, e uma ou outra coisa esquecida. */
function bookcase(canvas, random, x0, y0, width, height) {
  const back = (x, y) => rampColor(WOOD, 3.5 + ((y - y0) % 24 < 6 ? 0.9 : 0), x, y);
  fill(canvas, x0, y0, x0 + width, y0 + height, back);
  for (let shelf = y0 + 3; shelf + 21 <= y0 + height; shelf += 24) {
    const base = shelf + 20;
    // Quanto mais alto, menos a vela alcança.
    const dim = shelf < y0 + height * 0.35 ? 1 : 0;
    let x = x0 + 5;
    while (x < x0 + width - 9) {
      const kind = random();
      const [light, dark] = SPINES[Math.floor(random() * SPINES.length)];
      if (kind < 0.07) {
        // Uma caveira, um globo ou um tinteiro.
        for (let v = -4; v <= 3; v++)
          for (let u = 0; u < 9; u++)
            if (Math.hypot(u - 4, v) < 4.4)
              canvas.set(x + u, base - 5 + v, u < 5 ? PAPER[1 + dim] : PAPER[3]);
        canvas.set(x + 2, base - 5, INK[3]);
        canvas.set(x + 5, base - 5, INK[3]);
        x += 11;
      } else if (kind < 0.16) {
        for (let pile = 0; pile < 3; pile++) {
          const [a, b] = SPINES[Math.floor(random() * SPINES.length)];
          fill(
            canvas,
            x + (pile % 2),
            base - 4 - pile * 4,
            x + 14 - pile,
            base - pile * 4,
            dim ? b : a,
          );
          fill(canvas, x + 2, base - 2 - pile * 4, x + 13 - pile, base - 1 - pile * 4, PAPER[2]);
        }
        x += 16;
      } else if (kind < 0.26) x += 5;
      else {
        const wide = 3 + Math.floor(random() * 4);
        const tall = 11 + Math.floor(random() * 8);
        const lean = kind > 0.92 ? 4 : 0;
        for (let v = 0; v < tall; v++) {
          const shift = Math.round((v / tall) * lean);
          fill(canvas, x + shift, base - v - 1, x + wide + shift, base - v, dim ? dark : light);
          canvas.set(x + wide - 1 + shift, base - v - 1, dim ? WOOD[3] : dark);
        }
        const band = dim ? PAPER[3] : PAPER[1];
        if (wide > 3) fill(canvas, x + 1, base - tall + 3, x + wide - 1, base - tall + 4, band);
        if (wide > 4) fill(canvas, x + 1, base - 5, x + wide - 1, base - 4, band);
        x += wide + lean + 1;
      }
    }
    fill(canvas, x0, base, x0 + width, base + 1, WOOD[0]);
    fill(canvas, x0, base + 1, x0 + width, base + 3, WOOD[2]);
    fill(canvas, x0, base + 3, x0 + width, base + 4, WOOD[4]);
  }
  for (const [x, w] of [
    [x0, 5],
    [x0 + width - 5, 5],
  ]) {
    fill(canvas, x, y0, x + w, y0 + height, (px, y) =>
      px === x
        ? WOOD[0]
        : px === x + w - 1
          ? WOOD[4]
          : rampColor(WOOD, 1.2 + fractalNoise(px, y / 12), px, y),
    );
  }
}

/** Janela gótica: noite do lado de fora, e a chuva que nunca chega. */
function archWindow(canvas, cx, y0, y1, half) {
  fill(canvas, cx - half - 4, y0 - 4, cx + half + 5, y1, (x, y) => {
    const rise = Math.max(0, (y0 + half * 1.4 - y) / (half * 1.4));
    const wide = half * Math.sqrt(Math.max(0, 1 - rise * rise));
    const u = Math.abs(x - cx);
    if (u > wide + 4 || y < y0 - 3) return null;
    if (u > wide || y > y1 - 4) return rampColor(PAPER, 2.6 + (x > cx ? 1 : 0), x, y);
    if (x === cx || (y - y0) % 17 === 0 || Math.abs(u - half * 0.55) < 0.6) return INK[2];
    if ((x * 5 + y * 2) % 37 < 2) return BLUE[1];
    return rampColor(BLUE, 1.7 + (y - y0) / (y1 - y0) + (fractalNoise(x / 9, y / 9) - 0.5), x, y);
  });
}

/** Espinha de peixe, gasta no meio e escura nos cantos. */
function parquet(x, y, light) {
  const size = 12;
  const [u, v] = [x + y, x - y + 4000];
  const band = Math.floor(u / (size * 2));
  const flip = Math.floor(v / size) % 2;
  const [a, b] = flip ? [u, v] : [v, u];
  if (((b % size) + size) % size < 1 || (((a + band * 9) % (size * 3)) + size * 3) % (size * 3) < 1)
    return WOOD[4];
  const tone = hash2(Math.floor(b / size), Math.floor((a + band * 9) / (size * 3)), flip);
  return rampColor(
    WOOD,
    2 + (tone - 0.5) * 1.1 + (fractalNoise(a / 9, b / 2) - 0.5) * 1.3 - light,
    x,
    y,
  );
}

/** Folha solta no chão, com as linhas escritas. */
function loosePage(canvas, x0, y0, angle, w = 11, h = 14) {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  fill(canvas, x0 - 12, y0 - 11, x0 + 13, y0 + 12, (x, y) => {
    const [dx, dy] = [x - x0, (y - y0) * 1.35];
    const [u, v] = [dx * c + dy * s + w / 2, -dx * s + dy * c + h / 2];
    if (u < 0 || v < 0 || u >= w || v >= h) {
      const under = u > 0.5 && v > 0 && u < w + 1.6 && v < h + 1.8;
      return under ? INK[2] : null;
    }
    if (Math.floor(v) % 3 === 1 && u > 1.5 && u < w - 2) return PAPER[3];
    return u > w - 2 ? PAPER[1] : PAPER[0];
  });
}

function blot(canvas, x0, y0, size, color = INK[2]) {
  fill(canvas, x0 - size * 2, y0 - size * 2, x0 + size * 2, y0 + size * 2, (x, y) => {
    const a = Math.atan2(y - y0, x - x0);
    const reach = size * (0.62 + fractalNoise(a * 2 + x0, size) * 0.8);
    return Math.hypot(x - x0, (y - y0) * 1.5) < reach ? color : null;
  });
}

export function libraryFloor({ width, height, floor, barriers }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(11);
  const lamp = (x, y) => {
    let sum = 0;
    for (let cx = 70; cx < width; cx += 170)
      sum += Math.max(0, 1 - Math.hypot((x - cx) / 105, (y - 108) / 95));
    return Math.min(1, sum) * 1.7;
  };
  fill(canvas, 0, 0, width, height, (x, y) => parquet(x, y, lamp(x, y) - (y - 100) / 260));
  fill(canvas, 0, 0, width, 100, (x, y) => rampColor(INK, 2.4 - lamp(x, y) * 0.5, x, y));
  for (let x = 0; x < width; x += 170) {
    bookcase(canvas, random, x + 2, 2, 118, 98);
    archWindow(canvas, x + 145, 16, 84, 15);
    fill(canvas, x + 122, 84, x + 168, 100, (px, y) => rampColor(WOOD, 1 + (y - 84) / 7, px, y));
  }
  // Escada de correr encostada nas prateleiras.
  for (const x of [330, 900, 1230])
    for (let y = 6; y < 108; y++) {
      const slide = Math.round((108 - y) * 0.16);
      for (const side of [0, 15])
        fill(canvas, x + slide + side, y, x + slide + side + 2, y + 1, WOOD[side ? 1 : 0]);
      if (y % 11 === 0) fill(canvas, x + slide + 2, y, x + slide + 15, y + 2, WOOD[0]);
    }
  fill(canvas, 0, 98, width, 101, WOOD[4]);
  // A sombra das estantes é texto, e vai ficando rala.
  for (let y = 103; y < 150; y += 7)
    for (let x = 4; x < width; x += 5)
      if (random() < 0.95 - (y - 100) / 52)
        glyph(canvas, x, y, Math.floor(random() * 10), y < 118 ? INK[3] : INK[2]);
  // Passadeira vermelha bordada com letras.
  fill(canvas, 24, 174, width - 24, 240, (x, y) => {
    const v = Math.abs(y - 207);
    const light = lamp(x, y) * 0.4;
    if (v > 31) return x % 4 < 2 ? PAPER[2] : null;
    if (v > 29) return PAPER[3];
    if (v > 24) return rampColor(RED, 2.2 - light, x, y);
    if (v > 22) return PAPER[2];
    const [cx, u] = [Math.floor(x / 48), (x % 48) - 24];
    const diamond = Math.abs(u) / 22 + v / 18;
    if (diamond < 0.22) return PAPER[1];
    if (diamond < 0.5) return rampColor(BLUE, 2 + (cx % 2), x, y);
    if (diamond < 0.58) return PAPER[2];
    return rampColor(
      RED,
      1.5 - light + (fractalNoise(x / 6, y / 3) - 0.5) * 1.5 + ((x + y) % 2) * 0.2,
      x,
      y,
    );
  });
  for (let i = 0; i < 74; i++) {
    const [x, y] = [20 + random() * (width - 40), 118 + random() * 168];
    if (random() < 0.18) blot(canvas, x, y, 4 + random() * 6);
    else loosePage(canvas, Math.floor(x), Math.floor(y), random() * 6);
  }
  const river = barriers.find(({ id }) => id === 'bridge');
  fill(canvas, river.from - 9, 96, river.to + 9, height, (x, y) => {
    const near =
      Math.min(x - river.from, river.to - x) +
      (fractalNoise(y / 6, x < river.from + 30 ? 1 : 9) - 0.5) * 12;
    if (near < -4) return null;
    if (near < -2) return PAPER[1];
    if (near < 1) return WOOD[4];
    const wave = Math.sin(x / 6 + Math.sin(y / 13) * 3.2 + y / 21);
    if (wave > 0.93) return BLUE[1];
    if (wave > 0.82) return INK[0];
    return rampColor(INK, 2.4 + (fractalNoise(x / 9, y / 15) - 0.5) * 2.4, x, y);
  });
  for (let i = 0; i < 44; i++)
    glyph(
      canvas,
      river.from + 6 + Math.floor(random() * (river.to - river.from - 14)),
      104 + Math.floor(random() * (height - 112)),
      i,
      i % 3 ? PAPER[3] : PAPER[1],
    );
  // Na frente, o topo das estantes de baixo.
  const front = floor.bottom + 8;
  for (const [x0, x1] of [
    [0, river.from - 9],
    [river.to + 9, width],
  ])
    fill(canvas, x0, front, x1, height, (x, y) =>
      y < front + 2
        ? WOOD[0]
        : y < front + 5
          ? WOOD[2]
          : x % 9 < 8
            ? SPINES[Math.floor(hash2(Math.floor(x / 9), 3) * 5)][1]
            : INK[3],
    );
  fill(canvas, 0, 96, 12, height, INK[3]);
  fill(canvas, width - 12, 96, width, 150, INK[3]);
  fill(canvas, width - 12, 268, width, height, INK[3]);
  return canvas;
}

/** Rascunho: um mundo que alguém começou a pintar e largou no meio. */
export function draftFloor({ width, height, book, houses, spawn }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(23);
  const torn = (x, y) => {
    const side = Math.min(x, width - 1 - x) - 13 - fractalNoise(y / 9, x < width / 2 ? 3 : 7) * 15;
    const low = height - 1 - y - 7 - fractalNoise(x / 10, 8) * 15;
    return Math.min(side, Math.abs(x - spawn.x) < 46 ? 99 : low);
  };
  const river = (x, y) => x - 640 - Math.sin(y / 60) * 34 - (y - 300) * 0.12;
  const trail = (x, y) => Math.abs(x - spawn.x - Math.sin((y - book.y) / 74) * 26) - 27;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const edge = torn(x, y);
      if (edge < 0) {
        const sheet = Math.floor(-edge / 4);
        canvas.set(
          x,
          y,
          -edge < 9 ? (Math.floor(-edge) % 4 === 0 ? PAPER[4] : PAPER[2 + (sheet % 2)]) : INK[3],
        );
        continue;
      }
      const grain = (fractalNoise(x / 4, y / 4) - 0.5) * 0.9;
      // Quanto da tinta alguém chegou a passar aqui.
      const wash = fractalNoise(x / 92 + 4, y / 74 + 2);
      let color = rampColor(PAPER, 0.75 + grain + (edge < 8 ? 1.4 : 0), x, y);
      if (y % 14 === 0 && fractalNoise(x / 40, y) > 0.42) color = PAPER[2];
      if (wash > 0.46) {
        const wet = (wash - 0.46) * 9;
        color = wet < 0.22 ? GREEN[1] : rampColor(GREEN, 0.1 + wet * 0.55 + grain * 1.5, x, y);
      }
      const bank = Math.abs(river(x, y));
      if (y > 78 && bank < 21) {
        const isDry = y > 470;
        if (isDry) color = bank > 18 && (x + y) % 5 < 3 ? INK[0] : color;
        else
          color =
            bank > 18.5
              ? BLUE[3]
              : rampColor(BLUE, 0.7 + Math.sin(y / 7 + x / 13) * 0.8 + grain * 2, x, y);
      }
      const way = trail(x, y);
      if (y > book.y && way < 0)
        color =
          way > -2 && y % 11 < 7
            ? INK[0]
            : rampColor(['#ecdcba', '#dcc59c', '#c9ae84'], 0.7 + grain * 2, x, y);
      canvas.set(x, y, color);
    }
  // Pontezinha riscada sobre o rio, só para o olho.
  for (let y = 380; y < 414; y++)
    for (let x = 614; x < 690; x++)
      if (torn(x, y) > 0 && Math.abs(river(x, y)) < 30)
        canvas.set(
          x,
          y,
          y < 383 || y > 410
            ? WOOD[3]
            : x % 8 < 1
              ? WOOD[3]
              : rampColor(WOOD, 0.3 + fractalNoise(x / 9, y / 2), x, y),
        );
  mountains(canvas, width);
  // Rabiscos: palavras cortadas, matinho a bico de pena, borrões e marca de caneca.
  for (let i = 0; i < 260; i++) {
    const [x, y] = [
      34 + Math.floor(random() * (width - 74)),
      88 + Math.floor(random() * (height - 116)),
    ];
    if (trail(x, y) < 12 || Math.abs(river(x, y)) < 34) continue;
    if (i % 4 === 0) {
      const long = 3 + Math.floor(random() * 5);
      for (let n = 0; n < long; n++) glyph(canvas, x + n * 4, y, Math.floor(random() * 10), INK[0]);
      if (random() < 0.5) fill(canvas, x - 1, y + 2, x + long * 4, y + 3, RED[1]);
    } else {
      const tall = 3 + Math.floor(random() * 4);
      for (const lean of [-0.6, 0, 0.6])
        for (let k = 0; k < tall; k++)
          canvas.set(Math.round(x + lean * k), y - k, i % 3 ? GREEN[3] : INK[0]);
      if (i % 9 === 0)
        for (const [dx, dy] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [-1, 0],
          [0, -1],
        ])
          canvas.set(x + dx, y - tall + dy, dx || dy ? RED[0] : PAPER[0]);
    }
  }
  for (const [cx, cy] of [
    [330, 250],
    [840, 440],
    [70, 420],
  ])
    fill(canvas, cx - 24, cy - 20, cx + 24, cy + 20, (x, y) => {
      const far = Math.hypot(x - cx, (y - cy) * 1.25);
      return Math.abs(far - 20) < 1.4 && fractalNoise(x / 7, y / 7) > 0.36 ? WOOD[1] : null;
    });
  for (const [x, y, size] of [
    [250, 520, 9],
    [720, 210, 12],
    [880, 350, 8],
    [90, 200, 7],
    [560, 330, 5],
  ])
    blot(canvas, x, y, size);
  for (const house of houses) letterShadow(canvas, random, house.x, house.y + 10, 66, 20, INK[1]);
  // A clareira do livro: queimada em volta.
  fill(canvas, book.x - 110, book.y - 62, book.x + 110, book.y + 66, (x, y) => {
    const far =
      Math.hypot((x - book.x) / 92, (y - book.y - 4) / 52) +
      (fractalNoise(x / 9, y / 9) - 0.5) * 0.3;
    if (far > 1.05) return null;
    if (far > 0.96) return FIRE[3];
    if (far > 0.88) return INK[1];
    return rampColor(
      [...WOOD.slice(2), INK[3]],
      far * 3.4 + (fractalNoise(x / 5, y / 4) - 0.5) * 2,
      x,
      y,
    );
  });
  letterShadow(canvas, random, book.x, book.y + 12, 58, 26, WOOD[1]);
  return canvas;
}

/** A serra do fundo, em nanquim, com um sol que ninguém terminou. */
function mountains(canvas, width) {
  fill(canvas, 0, 0, width, 78, (x, y) =>
    rampColor(PAPER, 0.3 + y / 60 + (fractalNoise(x / 30, y / 12) - 0.5) * 1.5, x, y),
  );
  for (let a = 0; a < 26; a += 0.03)
    canvas.set(Math.round(720 + Math.cos(a) * a), Math.round(30 + Math.sin(a) * a * 0.9), RED[1]);
  for (const [seed, base, scale, ramp] of [
    [2, 24, 46, [PAPER[3], PAPER[2]]],
    [6, 40, 30, [INK[0], PAPER[3]]],
    [11, 58, 20, [INK[2], INK[0]]],
  ])
    for (let x = 0; x < width; x++) {
      const ridge = base - (fractalNoise(x / scale + seed, 1) - 0.45) * 60;
      const slope = fractalNoise((x + 2) / scale + seed, 1) - fractalNoise(x / scale + seed, 1);
      for (let y = Math.max(0, Math.floor(ridge)); y < 78; y++) {
        const line = y - ridge < 1.6;
        const hatch = slope < 0 ? (x + y) % 4 === 0 : (x - y + 900) % 11 === 0;
        canvas.set(x, y, line || hatch ? ramp[0] : seed === 11 ? PAPER[4] : ramp[1]);
      }
    }
  fill(canvas, 0, 74, width, 78, INK[2]);
}

/** A última estante: a luta é em cima de um livro aberto. */
export function arenaFloor({ width, height, floor }) {
  const canvas = new Canvas(width, height);
  const random = createRandom(31);
  fill(canvas, 0, 0, width, height, (x, y) =>
    rampColor(WOOD, 3.6 + (fractalNoise(x / 20, y / 5) - 0.5) * 1.5, x, y),
  );
  for (let x = -20; x < width; x += 132) bookcase(canvas, random, x, 0, 124, 62);
  const middle = width / 2;
  // Capa de couro, depois as folhas de baixo, depois a página.
  fill(canvas, floor.left - 16, floor.top - 7, floor.right + 16, floor.bottom + 20, (x, y) => {
    const rim = x < floor.left - 13 || x > floor.right + 12 || y > floor.bottom + 16;
    return rampColor(RED, (rim ? 0.8 : 2) + (fractalNoise(x / 5, y / 5) - 0.5) * 1.6, x, y);
  });
  fill(canvas, floor.left - 8, floor.top - 3, floor.right + 8, floor.bottom + 13, (x, y) =>
    (x < floor.left ? x : x >= floor.right ? x : y) % 3 === 0 ? PAPER[4] : PAPER[2],
  );
  fill(canvas, floor.left, floor.top, floor.right, floor.bottom, (x, y) => {
    const fold = Math.abs(x - middle);
    const curl = fold < 46 ? (46 - fold) / 17 : fold > 262 ? (fold - 262) / 13 : 0;
    if (fold < 1.5) return INK[2];
    const old = fractalNoise(x / 60 + 5, y / 50) > 0.62 ? 0.55 : 0;
    return rampColor(PAPER, 0.35 + curl + old + (fractalNoise(x / 5, y / 5) - 0.5) * 0.9, x, y);
  });
  for (const [x0, side] of [
    [floor.left + 20, 0],
    [middle + 26, 1],
  ]) {
    // A gravura: num lado o reino queimado, no outro a mão que cai.
    const [gx, gy, gw, gh] = [x0 + (side ? 118 : 0), floor.top + 16, 116, 84];
    fill(canvas, gx, gy, gx + gw, gy + gh, (x, y) => {
      const [u, v] = [x - gx, y - gy];
      if (u < 2 || v < 2 || u >= gw - 2 || v >= gh - 2) return RED[1];
      if (u < 4 || v < 4 || u >= gw - 4 || v >= gh - 4) return PAPER[1];
      return side ? handPicture(u, v, x, y) : burningPicture(u, v, x, y);
    });
    for (let y = floor.top + 16; y < floor.bottom - 14; y += 9)
      for (let x = x0; x < x0 + 234; x += 4) {
        const inPicture = x > gx - 6 && x < gx + gw + 3 && y < gy + gh + 4;
        const word = Math.floor((x - x0) / 4 + hash2(y, side) * 9);
        if (
          inPicture ||
          hash2(Math.floor(word / 6), y, 5) < 0.12 ||
          word % 6 === 0 ||
          (y > floor.bottom - 60 && side && x > x0 + 120)
        )
          continue;
        glyph(canvas, x, y, Math.floor(random() * 10), PAPER[2]);
      }
  }
  for (const [x, y, size] of [
    [90, 296, 9],
    [534, 262, 13],
    [250, 214, 5],
    [470, 306, 5],
  ])
    blot(canvas, x, y, size, PAPER[3]);
  return canvas;
}

function burningPicture(u, v, x, y) {
  const roof =
    46 + Math.abs(((u + 9) % 26) - 13) * 1.1 + hash2(Math.floor((u + 9) / 26), 1) * 13 - 9;
  const fire = 40 + fractalNoise(u / 7, 2) * 34 - 20;
  if (v > roof) return u % 13 === 5 && v % 11 < 4 && v > roof + 5 ? FIRE[2] : INK[2];
  if (v > fire) return rampColor([RED[0], RED[1]], (v - fire) / 16, x, y);
  return (u * 2 + v) % 7 === 0 ? PAPER[3] : PAPER[2];
}

function handPicture(u, v, x, y) {
  const star = Math.abs(u - 44) + Math.abs(v - 58);
  if (star < 6) return PAPER[0];
  const finger = [0, 1, 2, 3].some(
    (i) => Math.abs(u - (46 + i * 8 + (v - 20) * 0.1)) < 3 && v > 22 && v < 42 + (i % 3) * 6,
  );
  const palm = Math.hypot((u - 61) / 21, (v - 17) / 13) < 1 || (u > 48 && u < 74 && v < 14);
  if (finger || palm) return (u + v) % 5 === 0 ? INK[0] : INK[2];
  return Math.hypot(u - 44, v - 58) % 9 < 1.2
    ? PAPER[3]
    : rampColor(PAPER, 2 + (v / 84) * 0.9, x, y);
}
