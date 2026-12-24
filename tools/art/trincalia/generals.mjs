import { bezier } from '../layer.mjs';
import { fractalNoise } from '../noise.mjs';
import { pick } from '../roots/props.mjs';
import { line, rect, sheet } from '../sheet.mjs';
import { LINE, MUD, RUST, SKIN, SLATE, STEEL, STRAW } from './palette.mjs';

export const LIRA_FRAME = { width: 150, height: 175, count: 8 };
export const DORSO_FRAME = { width: 180, height: 159, count: 8 };

/**
 * General Lira: alta demais, sobre pernas de cavalete, com um arco do tamanho de uma porta.
 * 0-1 parada, 2-3 andando, 4 puxando a corda, 5 soltando, 6 tonta, 7 cansada.
 */
const LIRA = [
  { y: 0, lean: 0, pull: 0, tilt: 0 },
  { y: 2, lean: 0, pull: 0, tilt: 0.03 },
  { y: 1, lean: 5, step: 9, pull: 0, tilt: 0.08 },
  { y: 1, lean: 3, step: -9, pull: 0, tilt: 0.02 },
  { y: 0, lean: -7, pull: 32, tilt: -0.06 },
  { y: 1, lean: 5, pull: 4, tilt: 0.05, loose: 1 },
  { y: 12, lean: 15, pull: 0, tilt: 0.5, dizzy: 1 },
  { y: 46, lean: 7, pull: 0, tilt: 0.95, dizzy: 1, down: 1 },
];

function lira(layer, frame) {
  const p = LIRA[frame];
  const FLOOR = 200;
  const hips = [84 + p.lean * 0.4, 118 + p.y * 0.9];
  const neck = [84 + p.lean, 58 + p.y];
  // Capa de bandeiras do norte, em tiras rasgadas.
  const tail = [];
  for (let i = 0; i <= 9; i++)
    tail.push([
      hips[0] + 36 - i * 9 - p.lean * 1.4,
      184 + (p.down ? 10 : 0) - (i % 2 ? 22 : 0) + (i % 3) * 4,
    ]);
  layer.polygon(
    [
      [neck[0] - 20, neck[1] + 8],
      [neck[0] + 20, neck[1] + 8],
      [hips[0] + 34, hips[1] + 14],
      ...tail,
      [hips[0] - 46, hips[1] + 14],
    ],
    (x, y) => {
      const fold = Math.sin((x - neck[0]) / 5 + y / 38);
      const band = Math.floor((y - neck[1]) / 26) % 3 === 2;
      return pick(
        band ? RUST : SLATE,
        (band ? 2.2 : 2.6) + fold * 0.9 + (fractalNoise(x / 6, y / 8) - 0.5) * 1.3,
      );
    },
  );
  // Pernas de pau, com botas pequenas na ponta.
  for (const [s, move] of [
    [-1, p.step ?? 0],
    [1, -(p.step ?? 0)],
  ]) {
    const knee = [
      hips[0] + s * (p.down ? 32 : 14) + move * 0.6,
      (hips[1] + FLOOR) / 2 - (p.down ? 14 : 0),
    ];
    const foot = [hips[0] + s * (p.down ? 40 : 11) + move - p.lean * 0.3, FLOOR - 4];
    line(layer, [hips[0] + s * 6, hips[1]], knee, 4.6, (_t, u) => pick(STEEL, 1.8 + u * 1.5));
    line(
      layer,
      knee,
      foot,
      (t) => 3.8 - t,
      (t, u) => (Math.floor(t * 9) % 4 === 0 ? RUST[2] : pick(MUD, 1.4 + u * 1.5)),
    );
    layer.ellipse(knee[0], knee[1], 6, 6, (_x, _y, u, v) => pick(STEEL, 1.2 + u + v));
    layer.ellipse(foot[0] + 3, foot[1] + 1, 9, 4, (_x, _y, u, v) => pick(MUD, 3 + u + v));
  }
  // Couraça fina, com medalhas demais.
  layer.polygon(
    [
      [neck[0] - 17, neck[1] + 5],
      [neck[0] + 17, neck[1] + 5],
      [neck[0] + 14, neck[1] + 32],
      [hips[0] + 11, hips[1] + 4],
      [hips[0] - 11, hips[1] + 4],
      [neck[0] - 14, neck[1] + 32],
    ],
    (x, y) => {
      if (Math.abs(x - neck[0] - p.lean * -0.2) < 1) return SLATE[4];
      return (y - Math.floor(neck[1])) % 13 < 2
        ? SLATE[4]
        : pick(SLATE, 1.5 + (x - neck[0]) / 14 + (y - neck[1]) / 70);
    },
  );
  for (let i = 0; i < 9; i++) {
    const [x, y] = [neck[0] - 11 + (i % 3) * 5, neck[1] + 13 + Math.floor(i / 3) * 7];
    rect(layer, x - 1.5, y - 3, x + 1.5, y, i % 2 ? RUST[1] : STRAW[1]);
    layer.ellipse(x, y + 1.6, 1.8, 1.8, STRAW[i % 2]);
  }
  rect(layer, hips[0] - 13, hips[1] - 1, hips[0] + 13, hips[1] + 6, (x) => MUD[x % 7 < 1 ? 4 : 2]);
  // Ombreiras em ponta.
  for (const s of [-1, 1])
    layer.polygon(
      [
        [neck[0] + s * 10, neck[1] + 1],
        [neck[0] + s * 34, neck[1] - 6],
        [neck[0] + s * 28, neck[1] + 15],
        [neck[0] + s * 13, neck[1] + 17],
      ],
      (x, y) => pick(STEEL, 1.6 + (s * (x - neck[0] - s * 22)) / 12 + (y - neck[1]) / 14),
    );
  // O arco, na frente do corpo.
  const grip = [neck[0] + 44 + (p.loose ? 4 : 0), neck[1] + 26 + (p.down ? 26 : 0)];
  const c = Math.cos(p.tilt);
  const s = Math.sin(p.tilt);
  const at = (x, y) => [grip[0] + x * c - y * s, grip[1] + x * s + y * c];
  const bend = p.pull * 0.35;
  for (const dir of [-1, 1]) {
    layer.stroke(
      bezier(at(0, 0), at(12, dir * 28), at(4 - bend, dir * 52), at(-16 - bend, dir * 68)),
      (t) => 5 - t * 3.2,
      (t, u) => (Math.floor(t * 10) % 4 === 1 ? RUST[2] : pick(STEEL, 1.2 + u * 1.4 + t)),
    );
    line(layer, at(-16 - bend, dir * 68), at(-16 - p.pull, 0), 0.8, STRAW[0]);
  }
  const hand = [grip[0], grip[1]];
  const back = at(-16 - p.pull, 0);
  if (!p.loose && !p.dizzy) {
    line(layer, back, at(34, 0), 1.6, (_t, u) => (u < 0 ? STRAW[0] : STRAW[2]));
    layer.polygon([at(30, -6), at(46, 0), at(30, 6)], (x, y) => pick(STEEL, 0.6 + ((x + y) % 3)));
  }
  for (const [side, to] of [
    [1, hand],
    [-1, p.dizzy ? [neck[0] - 34, neck[1] + (p.down ? 64 : 52)] : back],
  ]) {
    const from = [neck[0] + side * 21, neck[1] + 6];
    const elbow = [(from[0] + to[0]) / 2 + (side < 0 ? -10 : 3), (from[1] + to[1]) / 2 + 13];
    layer.stroke(
      bezier(from, elbow, elbow, to),
      (t) => 5.2 - t * 1.6,
      (t, u) => (t > 0.62 ? pick(STEEL, 1.4 + u) : pick(SLATE, 2 + u * 1.4)),
    );
    layer.ellipse(to[0], to[1], 4.4, 4.4, (_x, _y, u, v) => pick(SKIN, 1 + u + v));
  }
  // Rosto comprido e severo, com o chapéu de duas pontas.
  const [x, y] = [neck[0] + p.lean * 0.3, neck[1] - 13];
  rect(layer, x - 4, y + 8, x + 5, y + 18, SKIN[2]);
  layer.ellipse(x, y + 1, 10, 14, (_x, _y, u, v) => pick(SKIN, 1 + u * 1.2 + v * 0.7));
  for (const side of [-1, 1]) {
    line(layer, [x + side * 10, y - 4], [x + side * 11, y + 16], 2.4, STEEL[1]);
    if (p.dizzy) {
      line(layer, [x + side * 4 - 2, y - 2], [x + side * 4 + 2, y + 2], 0.8, LINE);
      line(layer, [x + side * 4 + 2, y - 2], [x + side * 4 - 2, y + 2], 0.8, LINE);
    } else {
      line(layer, [x + side * 7, y - 5], [x + side * 1.5, y - 2.5], 0.9, LINE);
      layer.ellipse(x + side * 4, y, 1.8, 1.6, LINE);
      layer.dot(x + side * 4, y, RUST[0]);
    }
  }
  line(layer, [x + 1, y + 1], [x + 2, y + 5], 0.9, SKIN[3]);
  if (p.loose || p.dizzy) layer.ellipse(x, y + 9, 3, 2.4, LINE);
  else line(layer, [x - 4, y + 9], [x + 4, y + 8], 0.8, LINE);
  layer.polygon(
    [
      [x - 32, y - 5],
      [x - 14, y - 22],
      [x, y - 27],
      [x + 14, y - 22],
      [x + 32, y - 5],
      [x + 13, y - 9],
      [x - 13, y - 9],
    ],
    (px, py) => pick(SLATE, 3 + (px - x) / 22 + (py - y + 16) / 14),
  );
  line(layer, [x - 31, y - 5], [x, y - 11], 1.4, STRAW[1]);
  line(layer, [x + 31, y - 5], [x, y - 11], 1.4, STRAW[2]);
  layer.ellipse(x, y - 17, 4, 4, RUST[1]);
  layer.stroke(
    bezier([x + 2, y - 24], [x + 4, y - 40], [x + 24, y - 38], [x + 30, y - 22]),
    (t) => 4 - t * 2.4,
    (_t, u) => pick(STEEL, 0.8 + u),
  );
}

/**
 * General Dorso: largo demais, corcunda, com um portão nas costas e um martelo de bigorna.
 * 0-1 parado, 2-3 andando, 4 martelo ao alto, 5 pancada, 6 investida, 7 no chão.
 */
const DORSO = [
  { y: 0, hammer: [58, 122], tilt: 0.25 },
  { y: 2, hammer: [58, 124], tilt: 0.25 },
  { y: 1, step: 8, hammer: [60, 118], tilt: 0.1 },
  { y: 3, step: -8, hammer: [56, 124], tilt: 0.35 },
  { y: -3, hammer: [28, 26], tilt: -2.6, up: 1 },
  { y: 14, hammer: [66, 148], tilt: 1.75, slam: 1 },
  { y: 16, hammer: [-40, 128], tilt: -1.4, dash: 1 },
  { y: 28, hammer: [72, 160], tilt: 1.5, down: 1 },
];

function dorso(layer, frame) {
  const p = DORSO[frame];
  const FLOOR = 176;
  const body = [96 + (p.dash ? 12 : 0), 98 + p.y];
  // O portão que ele carrega como escudo nas costas.
  const back = [body[0] - 30, body[1] - 12];
  layer.polygon(
    [
      [back[0] - 34, back[1] - 44],
      [back[0] + 30, back[1] - 62],
      [back[0] + 46, back[1] + 34],
      [back[0] - 22, back[1] + 56],
    ],
    (x, y) => {
      const u = x - back[0] + (y - back[1]) * -0.16;
      return Math.abs(((u % 15) + 15) % 15) < 1.4
        ? MUD[5]
        : pick(MUD, 2 + (fractalNoise(x / 3, y / 16) - 0.5) * 2 + u / 50);
    },
  );
  for (const dy of [-34, 30])
    line(layer, [back[0] - 32, back[1] + dy + 7], [back[0] + 40, back[1] + dy - 9], 3.4, (t, u) =>
      Math.floor(t * 12) % 3 === 0 ? STEEL[1] : pick(STEEL, 2.6 + u),
    );
  // Pernas curtas de barril.
  for (const [s, move] of [
    [-1, p.step ?? 0],
    [1, -(p.step ?? 0)],
  ]) {
    const x = body[0] + s * (p.down ? 34 : 23) + move;
    layer.ellipse(x, FLOOR - 18, 15, 19, (px, y, u, v) =>
      Math.abs(v) < 0.09 ? MUD[5] : pick(MUD, 2 + u * 1.2 + v),
    );
    layer.ellipse(x + 4, FLOOR - 4, 17, 7, (_x, _y, u, v) => pick(STEEL, 2.4 + u + v));
  }
  // Tronco: uma bola de ferro remendado.
  layer.ellipse(body[0], body[1] + 6, 50, 48, (x, y, u, v) => {
    const plate = Math.abs((Math.atan2(v, u) * 5) % 1);
    if (plate < 0.07 && Math.hypot(u, v) > 0.55) return RUST[4];
    if (Math.abs(Math.hypot(u, v) - 0.55) < 0.025) return RUST[4];
    return pick(RUST, 1.7 + u * 1.2 + v * 1 + (fractalNoise(x / 6, y / 6) - 0.5) * 1.5);
  });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    layer.ellipse(body[0] + Math.cos(a) * 41, body[1] + 6 + Math.sin(a) * 39, 2, 2, STEEL[1]);
  }
  // O sorriso cheio de dentes que ele mandou pintar na barriga.
  layer.ellipse(body[0] + 3, body[1] + 17, 27, 16, (_x, _y, _u, v) => (v < -0.1 ? null : LINE));
  for (let i = -4; i <= 4; i++) {
    const x = body[0] + 3 + i * 5.4;
    const deep = Math.sqrt(1 - (i / 5) ** 2) * 13;
    layer.polygon(
      [
        [x - 2.6, body[1] + 16],
        [x + 2.6, body[1] + 16],
        [x, body[1] + 23],
      ],
      STEEL[0],
    );
    layer.polygon(
      [
        [x - 2.4, body[1] + 17 + deep],
        [x + 2.4, body[1] + 17 + deep],
        [x, body[1] + 11 + deep],
      ],
      STEEL[1],
    );
  }
  line(layer, [body[0] - 46, body[1] - 12], [body[0] + 40, body[1] + 34], 3, (t) =>
    Math.floor(t * 14) % 3 ? MUD[3] : STRAW[2],
  );
  // Cabeça enterrada nos ombros.
  const [x, y] = [body[0] + 16 + (p.dash ? 12 : 0), body[1] - 43];
  layer.ellipse(x, y + 4, 17, 17, (_x, _y, u, v) => pick(SKIN, 1.4 + u + v));
  for (const side of [-1, 1]) {
    if (p.down) line(layer, [x + side * 6 - 3, y + 2], [x + side * 6 + 3, y + 2], 1, LINE);
    else {
      layer.ellipse(x + side * 6, y + 2, 2.6, 2.2, STEEL[0]);
      layer.ellipse(x + side * 6 + 0.6, y + 2.4, 1.2, 1.2, LINE);
      line(layer, [x + side * 10, y - 5], [x + side * 2.5, y - 1.5], 1.6, MUD[5]);
    }
  }
  // Barba trançada em três.
  for (const dx of [-9, 0, 9])
    layer.stroke(
      bezier(
        [x + dx * 0.8, y + 10],
        [x + dx, y + 20],
        [x + dx * 1.4, y + 28],
        [x + dx * 1.3, y + 38],
      ),
      (t) => 5.4 - t * 3,
      (t, u) => (Math.floor(t * 9) % 2 ? RUST[1] : pick(RUST, 1.4 + u)),
    );
  layer.ellipse(x + 1, y + 9, 5, 3.4, SKIN[1]);
  layer.ellipse(x, y + 14, p.up || p.dash || p.down ? 5 : 3, p.up || p.dash ? 4 : 1.4, LINE);
  // Elmo rachado com um chifre só.
  layer.ellipse(x, y - 13, 20, 11, (px, _y, u, v) =>
    Math.abs(px - x - 4) < 1 ? STEEL[4] : pick(STEEL, 1.8 + u + v),
  );
  rect(layer, x - 21, y - 11, x + 21, y - 7, (px) => STEEL[px % 8 < 2 ? 1 : 3]);
  layer.stroke(
    bezier([x - 14, y - 17], [x - 30, y - 20], [x - 36, y - 34], [x - 26, y - 48]),
    (t) => 5.6 - t * 4.4,
    (_t, u) => pick(STRAW, 1 + u),
  );
  layer.ellipse(x + 15, y - 19, 5, 4, STRAW[2]);
  // O martelo.
  const [hx, hy] = [body[0] + p.hammer[0], p.hammer[1] + (p.up ? 0 : p.y * 0.3)];
  const dir = [Math.sin(p.tilt), -Math.cos(p.tilt)];
  const side = [-dir[1], dir[0]];
  const end = [hx - dir[0] * 26, hy - dir[1] * 26];
  const top = [hx + dir[0] * 34, hy + dir[1] * 34];
  line(layer, end, top, 3.4, (t, u) =>
    Math.floor(t * 12) % 4 === 0 ? RUST[2] : pick(MUD, 1.2 + u * 1.5),
  );
  const corner = (a, b) => [top[0] + side[0] * a + dir[0] * b, top[1] + side[1] * a + dir[1] * b];
  layer.polygon([corner(-25, -12), corner(20, -12), corner(20, 14), corner(-25, 14)], (px, py) => {
    const a = (px - top[0]) * side[0] + (py - top[1]) * side[1];
    return a < -21 || a > 16
      ? STEEL[0]
      : pick(STEEL, 2.4 + a / 24 + (fractalNoise(px / 4, py / 4) - 0.5) * 1.4);
  });
  layer.polygon([corner(20, -9), corner(34, 1), corner(20, 11)], (px, py) =>
    pick(STEEL, 1.6 + ((px + py) % 5) / 5),
  );
  for (const [s, to] of [
    [1, [hx, hy]],
    [
      -1,
      p.up
        ? [hx - 10, hy + 13]
        : p.dash
          ? [body[0] + 58, body[1] + 6]
          : p.slam
            ? [hx - 22, hy - 2]
            : [body[0] - 54, body[1] + 36],
    ],
  ]) {
    const from = [body[0] + s * 38, body[1] - 14];
    const elbow = [(from[0] + to[0]) / 2 + s * 13, (from[1] + to[1]) / 2 + 9];
    layer.stroke(
      bezier(from, elbow, elbow, to),
      (t) => 11 - t * 2,
      (t, u) => (t > 0.55 ? pick(STEEL, 2 + u * 1.2) : pick(SKIN, 1.6 + u * 1.2)),
    );
    layer.ellipse(from[0], from[1], 15, 13, (_x, _y, u, v) =>
      Math.hypot(u, v) > 0.84 ? STEEL[3] : pick(RUST, 1.4 + u + v),
    );
    layer.ellipse(from[0], from[1] - 11, 2.4, 6, STEEL[0]);
    layer.ellipse(to[0], to[1], 9, 8.4, (_x, _y, u, v) => pick(STEEL, 1.6 + u + v));
  }
}

export const liraSheet = () =>
  sheet(LIRA_FRAME.width, LIRA_FRAME.height, LIRA_FRAME.count, lira, LINE, 0, 0.84);
export const dorsoSheet = () =>
  sheet(DORSO_FRAME.width, DORSO_FRAME.height, DORSO_FRAME.count, dorso, LINE, 0, 0.86);
