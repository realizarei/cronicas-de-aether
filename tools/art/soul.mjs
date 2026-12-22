// Desenha a alma branca. Uso: node tools/art/soul.mjs [caminho da prévia ampliada]
import { Canvas } from './png.mjs';

const SIZE = 32;
const FRAMES = 8;
const TAU = Math.PI * 2;
const CENTER = 16;

const COLOR = {
  outline: '#4a3f8f',
  outlineLit: '#8a86d6',
  shadow: '#9a9be6',
  mid: '#c5cbfa',
  light: '#e8ecff',
  white: '#ffffff',
  eye: '#1a1440',
  eyeLit: '#5d52b4',
  glow: '#6ef3e0',
  glowDark: '#38b6cf',
  blush: '#f7c3ea',
};

// Ordem das linhas da spritesheet: 0 é de frente e segue em passos de 45 graus.
const DIRECTIONS = [
  'down',
  'down-right',
  'right',
  'up-right',
  'up',
  'up-left',
  'left',
  'down-left',
];

// Meia largura de cada linha do corpo, da ponta da chama (y=1) até a ponta da cauda (y=28).
const PROFILE = [
  0.6, 0.9, 1.3, 1.9, 2.6, 3.4, 4.8, 5.8, 6.6, 7.1, 7.5, 7.5, 7.5, 7.5, 7.1, 6.6, 5.6, 4.4, 4.5,
  4.9, 4.9, 4.6, 4.1, 3.5, 2.8, 2.1, 1.4, 0.8,
];
const TOP = 1;
const HEAD_Y = 12.5;
const WISP_END = 7;
const TAIL_START = 20;

function drawFrame(direction, frame, moving) {
  const yaw = (direction * TAU) / 8;
  const dx = Math.sin(yaw);
  const dy = Math.cos(yaw);
  const t = (frame / FRAMES) * TAU;
  const speed = moving ? 1 : 0;
  const bob = Math.sin(t) > 0 ? 1 : 0;
  const cells = new Map();
  const put = (x, y, color) => cells.set(y * SIZE + x, color);
  const has = (x, y) => cells.has(y * SIZE + x);

  const drift = (y) => {
    if (y < WISP_END) {
      const k = (WISP_END - y) / 6;
      const curl = (1 - Math.abs(dx) * speed) * 2.4 * k * k;
      return -dx * 5.5 * k ** 1.3 * speed + Math.sin(t - k * 2.4) * 1.7 * k + curl;
    }
    if (y > TAIL_START) {
      const k = (y - TAIL_START) / 8;
      return -dx * 5 * k ** 1.4 * speed + Math.sin(t - k * 2.6) * 1.9 * k;
    }
    return speed * dx * 0.5;
  };

  const arm = (side) => {
    const angle = yaw + (side * Math.PI) / 2;
    const swing = Math.sin(t + (side > 0 ? 0 : Math.PI)) * speed;
    const ax = CENTER + Math.sin(angle) * 6.1 - dx * speed + swing * dx * 1.5;
    const ay = 20.6 + (moving ? swing * 0.8 : Math.sin(t - 0.8) * 0.5);
    for (let y = 17; y < 25; y++) {
      for (let x = 4; x < 28; x++) {
        const px = x + 0.5 - ax;
        const py = y + 0.5 - ay;
        if (px * px + py * py > 3.4) continue;
        put(
          x,
          y,
          py > 0.9 || px + py > 1.2 ? COLOR.shadow : px + py > -0.6 ? COLOR.mid : COLOR.light,
        );
      }
    }
  };
  const armIsFront = (side) => Math.cos(yaw + (side * Math.PI) / 2) > -0.1;

  for (const side of [-1, 1]) if (!armIsFront(side)) arm(side);

  // Indo para cima a cauda alonga; vindo de frente ela encurta.
  const tailScale = 1 + speed * dy * 0.12;
  for (let y = TOP; y < SIZE - 1; y++) {
    const source = y > TAIL_START ? TAIL_START + (y - TAIL_START) * tailScale : y;
    const half = PROFILE[Math.round(source) - TOP];
    if (half === undefined) continue;
    const cx = CENTER + drift(y);
    for (let x = 0; x < SIZE; x++) {
      const u = (x + 0.5 - cx) / half;
      if (Math.abs(u) > 1) continue;
      let lit;
      if (y < 19) lit = -(u * 0.55 + ((y - HEAD_Y) / 7.5) * 0.75);
      else lit = -(u * 0.6 + (y - 21) * 0.09);
      let color =
        lit > 0.05
          ? COLOR.white
          : lit > -0.42
            ? COLOR.light
            : lit > -0.78
              ? COLOR.mid
              : COLOR.shadow;
      if (y === 18 || y === 19) color = u > 0.3 ? COLOR.shadow : COLOR.mid; // sombra da cabeça
      if (y < 3) color = COLOR.glow;
      else if (y === 3) color = COLOR.mid;
      if (source > 26) color = COLOR.glow;
      else if (source > 24.5) color = COLOR.mid;
      put(x, y, color);
    }
  }

  // Rosto e fragmento projetados na superfície, para girarem junto com o corpo.
  const onSurface = (angle, radius) => ({
    x: CENTER + speed * dx * 0.5 + Math.sin(angle) * radius,
    z: Math.cos(angle),
  });
  const blink = !moving && frame === 6;
  for (const side of [-1, 1]) {
    const eye = onSurface(yaw + side * 0.46, 5.9);
    if (eye.z < 0.12) continue;
    const wide = eye.z > 0.55;
    const x = Math.round(eye.x - (wide ? 1 : 0.5));
    if (blink) {
      put(x, 14, COLOR.eye);
      if (wide) put(x + 1, 14, COLOR.eye);
      continue;
    }
    for (let y = 12; y < 16; y++) {
      put(x, y, COLOR.eye);
      if (wide) put(x + 1, y, COLOR.eye);
    }
    put(x, 15, COLOR.glowDark);
    if (wide) put(x + 1, 15, COLOR.glowDark);
    if (wide) put(x + 1, 12, COLOR.eyeLit);
    const cheek = onSurface(yaw + side * 0.8, 6.2);
    if (cheek.z > 0.3) put(Math.round(cheek.x - 0.5), 16, COLOR.blush);
  }
  const heart = onSurface(yaw, 3.6);
  if (heart.z > -0.1) {
    const x = Math.round(heart.x - 0.5);
    const bright = Math.sin(t) > -0.3;
    put(x, 20, COLOR.glow);
    put(x - 1, 21, bright ? COLOR.glow : COLOR.glowDark);
    put(x, 21, COLOR.white);
    put(x + 1, 21, bright ? COLOR.glow : COLOR.glowDark);
    put(x, 22, COLOR.glowDark);
  }

  for (const side of [-1, 1]) if (armIsFront(side)) arm(side);

  const outline = [];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (has(x, y)) continue;
      const lit = has(x + 1, y) || has(x, y + 1);
      const dark = has(x - 1, y) || has(x, y - 1);
      if (lit || dark) outline.push([x, y, dark ? COLOR.outline : COLOR.outlineLit]);
    }
  }
  for (const [x, y, color] of outline) put(x, y, color);
  return { cells, bob };
}

const sheet = new Canvas(SIZE * FRAMES * 2, SIZE * DIRECTIONS.length);
for (let direction = 0; direction < DIRECTIONS.length; direction++) {
  for (let column = 0; column < FRAMES * 2; column++) {
    const { cells, bob } = drawFrame(direction, column % FRAMES, column >= FRAMES);
    for (const [index, color] of cells) {
      const y = Math.floor(index / SIZE) + bob;
      if (y < 0 || y >= SIZE) continue;
      sheet.set(column * SIZE + (index % SIZE), direction * SIZE + y, color);
    }
  }
}
sheet.save('public/assets/sprites/soul.png');
if (process.argv[2]) sheet.scaled(4, '#1a1440').save(process.argv[2]);
