import { darker, Figure, row, SIZE, tone } from './figure.mjs';
import { WEAPONS } from './weapons.mjs';

const TAU = Math.PI * 2;
const INK = '#1a1033';
export const FRAMES = 8;
export const ATTACK_FRAMES = 4;
const HEAD = { rx: 7.4, top: 11, bottom: 25 };
const headHalf =
  (grow = 0) =>
  (k) =>
    (HEAD.rx + grow) * (1 - Math.abs(k * 2 - 1) ** 2.6) ** 0.42;
const plain = (ramp) => (_az, _y, lit) => tone(ramp, lit);

/** Um desenho extra pode manter a cor base (null) ou furar a peça ('skip'). */
const skipOr = (extra, base) => (extra === 'skip' ? null : (extra ?? base));

// Movimento do braço em cada quadro do ataque. `tilt` deita a arma para a frente, em radianos,
// `lift` sobe a mão e `reach` a leva para a frente.
const GESTURES = {
  swing: {
    tilt: [-0.8, 1.1, 1.75, 0.7],
    lift: [5, 3, 1, 1],
    reach: [-2, 3, 4, 2],
    other: [2, -2, -3, -1],
  },
  cast: {
    tilt: [-0.3, 0.6, 0.5, 0.2],
    lift: [2, 6, 5, 2],
    reach: [0, 3, 3, 2],
    other: [1, 3, 3, 1],
  },
  shoot: { tilt: [0, 0, 0.1, 0], lift: [2, 3, 3, 1], reach: [4, 6, 5, 3], other: [4, -3, 1, 0] },
};

/** Gesto de ataque de cada arma. As que não estão aqui golpeiam. */
const GESTURE_OF = {
  arco: 'shoot',
  cajado: 'cast',
  'cajado-caveira': 'cast',
  'cajado-vivo': 'cast',
  cetro: 'cast',
  livro: 'cast',
  alaude: 'cast',
};

/** Desenha um quadro. `action` é 'idle', 'move' ou 'attack'. */
export function drawCharacter(race, outfit, yaw, frame, action) {
  const moving = action === 'move';
  const figure = new Figure(yaw);
  const t = action === 'attack' ? 0 : (frame / FRAMES) * TAU;
  const bulk = race.bulk ?? 1;
  const bob = moving ? (Math.abs(Math.sin(t)) > 0.8 ? -1 : 0) : Math.sin(t) > 0.5 ? 1 : 0;
  const base = race.drop ?? 0;
  const pose = {
    t,
    moving,
    strike: action === 'attack' ? strikeAt(outfit.weapon, frame) : null,
    bulk,
    body: base + bob,
    head: base + (moving ? bob : Math.sin(t - 0.8) > 0.5 ? 1 : 0),
  };
  if (race.wisp && !outfit.robe) drawWisp(figure, race, outfit, pose);
  else drawLegs(figure, race, outfit, pose);
  drawTorso(figure, race, outfit, pose);
  drawArms(figure, race, outfit, pose);
  drawHead(figure, race, outfit, pose);
  drawHat(figure, outfit, pose);
  drawBack(figure, race, outfit, pose);
  drawFace(
    figure,
    race,
    outfit,
    pose,
    action === 'attack' ? 'fierce' : action === 'idle' && frame === 6 ? 'blink' : 'calm',
  );
  figure.finish(darker);
  if (race.halo) drawHalo(figure, pose, outfit);
  return figure.pixels;
}

function strikeAt(weapon, frame) {
  const gesture = GESTURES[GESTURE_OF[weapon] ?? 'swing'];
  return {
    tilt: gesture.tilt[frame],
    lift: gesture.lift[frame],
    reach: gesture.reach[frame],
    other: gesture.other[frame],
  };
}

function drawLegs(figure, race, outfit, { t, moving, body, bulk }) {
  const boots = outfit.trim;
  const top = 32 + body;
  if (outfit.robe) {
    const hem = race.wisp ? 37 : 39;
    figure.solid({
      top: 31 + body,
      bottom: hem,
      flat: 0.85,
      group: 'robe',
      half: (k) => (4.6 + k * 2.4) * bulk,
      at: (k) => [0, moving ? Math.sin(t * 2) * 0.5 * k - k * 0.9 : 0],
      paint: (az, y, lit) => {
        if (y >= hem - 1) return tone(outfit.trim, lit);
        if (Math.abs(az) < 0.22) return tone(outfit.trim, lit - 0.2);
        return tone(
          outfit.cloth,
          lit - (Math.sin(az * 6 + (moving ? Math.sin(t) : 0)) > 0.75 ? 0.5 : 0),
        );
      },
    });
    return;
  }
  for (const side of [-1, 1]) {
    const phase = Math.sin(t + (side > 0 ? 0 : Math.PI));
    const swing = moving ? phase * 3.2 : 0;
    const lift = moving && Math.cos(t + (side > 0 ? 0 : Math.PI)) > 0.35 ? 2 : 0;
    figure.solid({
      top,
      bottom: 39 - lift,
      group: `leg${side}`,
      half: (k) => (k > 0.55 ? 2.4 : 2.1) * bulk,
      at: (k) => [side * 2.5 * bulk, swing * k + (k > 0.7 ? 0.5 : 0)],
      paint: (_az, y, lit) =>
        tone(y >= 36 - lift ? boots : outfit.legs, y >= 36 - lift ? lit : lit - 0.2),
    });
  }
}

/** O espírito não tem pernas: o corpo termina em uma cauda de luz. */
function drawWisp(figure, race, _outfit, { t, moving, body }) {
  figure.solid({
    top: 32 + body,
    bottom: 39,
    group: 'robe',
    half: (k) => 4.4 * (1 - k) ** 0.7 + 0.4,
    at: (k) => [Math.sin(t - k * 3) * 1.6 * k, moving ? -4 * k ** 1.3 : 0],
    paint: (_az, _y, lit, k) => (k > 0.6 ? race.hair[2] : tone(race.skin, lit)),
  });
}

function drawTorso(figure, race, outfit, { body, bulk }) {
  figure.solid({
    top: 24 + body,
    bottom: 34 + body,
    flat: 0.72,
    group: 'torso',
    half: (k) => (4.9 - 0.5 * Math.sin(k * Math.PI) + (k < 0.12 ? -1 : 0)) * bulk,
    paint: (az, y, lit) => {
      const row = y - 24 - body;
      if (row >= 7 && row < 9) return Math.abs(az) < 0.25 ? '#fff0a8' : tone(outfit.trim, lit);
      if (outfit.bare && row < 7) {
        const strap = Math.abs(az * 3 + row - 3.5) < 0.9 && Math.abs(az) < 1.6;
        return tone(strap ? outfit.trim : race.skin, lit);
      }
      if (outfit.sash && row < 7 && Math.abs(az) < 1.5 && az * 4 - row > -1.5)
        return tone(race.skin, lit);
      if (outfit.plate && row < 7) {
        if (Math.abs(az) < 0.3 && row === 4) return outfit.trim[0];
        return row === 6 ? tone(outfit.trim, lit) : tone(outfit.plate, lit + 0.1);
      }
      if (outfit.robe && Math.abs(az) < 0.22) return tone(outfit.trim, lit);
      if (row < 3 && Math.abs(az) < 0.42 - row * 0.12) return tone(race.skin, lit - 0.4);
      return tone(outfit.cloth, lit);
    },
  });
  if (outfit.beads) {
    for (let i = -3; i <= 3; i++)
      figure.ball(
        i * 1.5,
        27.5 + body - Math.abs(i) * 0.7,
        4 - Math.abs(i) * 0.4,
        0.9,
        ['#f7d9a0', '#a5623a', '#7c452f', '#573029'],
        'beads',
      );
  }
  if (outfit.scarf) {
    const ramp = outfit.scarfRamp ?? outfit.trim;
    figure.solid({
      top: 24 + body,
      bottom: 27 + body,
      group: 'scarf',
      half: () => 5.2 * bulk,
      flat: 0.9,
      paint: plain(ramp),
    });
  }
}

/** Desenha a partir da mão: x aponta para fora do corpo, dos dois lados. */
class Hand {
  constructor(figure, side, origin, tilt = 0, grip = origin[1]) {
    this.grip = grip;
    this.figure = figure;
    this.tilt = tilt;
    this.side = side;
    this.origin = origin;
  }

  at([x, y, z]) {
    // Deitada, a arma encurta um pouco para caber no quadro.
    const short = 1 - 0.22 * Math.max(0, Math.sin(this.tilt));
    const [sin, cos] = [Math.sin(this.tilt) * short, Math.cos(this.tilt) * short];
    return [
      this.origin[0] + x * this.side,
      this.origin[1] + y * cos + z * sin,
      this.origin[2] + z * cos - y * sin,
    ];
  }

  /** A mesma mão com a origem deslocada. */
  moved(offset) {
    return new Hand(this.figure, this.side, this.at(offset), this.tilt, this.grip);
  }

  /** Desenha uma peça rígida: ela não estica junto com o corpo. */
  rigid(draw) {
    this.figure.anchor = this.grip;
    draw();
    this.figure.anchor = null;
  }

  line(points, color, thick) {
    this.rigid(() =>
      this.figure.line(
        points.map((point) => this.at(point)),
        color,
        `weapon${this.side}`,
        thick,
      ),
    );
  }

  ball(x, y, z, radius, ramp) {
    const [px, py, pz] = this.at([x, y, z]);
    this.rigid(() => this.figure.ball(px, py, pz, radius, ramp, `weapon${this.side}`));
  }

  /** Bloco reto. `rampAt(u)` escolhe o degradê pela posição lateral, de -1 a 1. */
  block(center, [halfX, halfY, halfZ], rampAt) {
    for (let x = -halfX; x <= halfX; x += 0.5) {
      for (let y = -halfY; y <= halfY; y += 0.5) {
        for (const z of [-halfZ, 0, halfZ]) {
          const [px, py, pz] = this.at([center[0] + x, center[1] + y, center[2] + z]);
          const color = tone(rampAt(x / halfX), -(y / halfY) * 0.8);
          this.rigid(() => this.figure.dot(px, py, pz, color, `weapon${this.side}`));
        }
      }
    }
  }
}

/** A arma sozinha, centralizada no quadro. */
export function drawWeapon(id) {
  const figure = new Figure(0);
  const weapon = WEAPONS[id];
  weapon.right?.(new Hand(figure, 1, [weapon.left ? 3 : -3, 28, 0]));
  weapon.left?.(new Hand(figure, -1, [-3, 28, 0]));
  figure.finish(darker);
  const columns = [...figure.pixels.keys()].map((index) => index % SIZE);
  const rows = [...figure.pixels.keys()].map((index) => Math.floor(index / SIZE));
  const shiftX = Math.round((SIZE - 1 - Math.min(...columns) - Math.max(...columns)) / 2);
  const shiftY = SIZE - 1 - Math.max(...rows);
  return new Map(
    [...figure.pixels].map(([index, pixel]) => [index + shiftX + shiftY * SIZE, pixel]),
  );
}

function drawArms(figure, race, outfit, { t, moving, body, bulk, strike }) {
  for (const side of [-1, 1]) {
    if (side === outfit.missingArm) {
      // A manga amarrada num nó.
      figure.solid({
        top: 25 + body,
        bottom: 28 + body,
        group: `arm${side}`,
        half: (k) => 1.8 - k * 0.8,
        at: () => [side * 5.8 * bulk, 0],
        paint: (_az, _y, lit, k) => tone(k > 0.6 ? outfit.trim : outfit.cloth, lit),
      });
      continue;
    }
    const phase = Math.sin(t + (side > 0 ? Math.PI : 0));
    // Quem tem duas armas golpeia com as duas; nos outros, o braço livre só acompanha.
    const striking = strike && (side < 0 || WEAPONS[outfit.weapon]?.left);
    const swing = striking ? strike.reach : strike ? strike.other : moving ? phase * 3 : 0;
    const raise = striking ? strike.lift : moving && phase > 0.5 ? 1 : 0;
    const bare = outfit.bare || (outfit.sash && side > 0);
    const wide = outfit.robe ? 0.7 : 0;
    figure.solid({
      top: 25 + body,
      bottom: 34 + body - raise,
      group: `arm${side}`,
      half: (k) => (k < 0.1 ? 1.4 : 1.8) + (k > 0.45 && k < 0.8 ? wide : 0),
      at: (k) => [side * (5.7 + k * 0.7) * bulk, swing * k],
      paint: (_az, _y, lit, k) => {
        if (k > 0.78) return tone(race.skin, lit + 0.2);
        if (k > 0.62) return tone(outfit.trim, lit);
        return tone(bare ? race.skin : outfit.cloth, lit);
      },
    });
    const wield = WEAPONS[outfit.weapon]?.[side < 0 ? 'right' : 'left'];
    wield?.(new Hand(figure, side, [side * 6.6 * bulk, 32.5 + body - raise, swing], strike?.tilt));
    if (outfit.pads) {
      figure.solid({
        top: 23.6 + body,
        bottom: 28 + body,
        group: `pad${side}`,
        half: (k) => 2.9 * Math.sqrt(1 - (k * 1.1 - 0.7) ** 2) || 0,
        at: () => [side * 6 * bulk, 0],
        paint: (_az, _y, lit, k) =>
          k > 0.7 && outfit.plate ? tone(outfit.trim, lit) : tone(outfit.pads, lit + 0.1),
      });
    }
  }
}

const HATS_THAT_HIDE_HAIR = [
  'hood',
  'helm',
  'visor',
  'horned',
  'winged',
  'bandana',
  'ranger',
  'mitre',
  'wizard',
  'beret',
];

function drawHead(figure, race, outfit, { t, moving, head }) {
  const top = HEAD.top + head;
  const bottom = HEAD.bottom + head;
  figure.solid({
    top,
    bottom,
    half: headHalf(),
    flat: 0.95,
    group: 'head',
    paint: plain(race.skin),
  });
  if (race.snout) figure.ball(0, 21.6 + head, 6.4, 2.2, race.skin, 'head');
  const covered = HATS_THAT_HIDE_HAIR.includes(outfit.hat);
  const hair = race.hair;

  const hairline = (az) => {
    const a = Math.abs(az);
    if (race.style === 'slick') return a < 0.25 ? 16 : a < 1.18 ? 14 : 23;
    if (race.style === 'long') return a < 1.15 ? 15 + (az > 0 ? 1 : 0) : 40;
    if (race.style === 'wild') return (a < 1.18 ? 15 : 24) + (Math.sin(az * 9) > 0 ? 1 : 0);
    if (race.style === 'bob') return a < 1.02 ? 15 : 27;
    if (race.style === 'curly') return (a < 1.1 ? 15 : 23) + (Math.sin(az * 11) > 0 ? 1 : 0);
    if (race.style === 'ponytail') return a < 0.5 ? 14 : a < 1.18 ? 15 : 21;
    if (race.style === 'patchy') return Math.sin(az * 5 + 1) > 0.1 ? 16 : 12;
    return (a < 1.18 ? 15 : a < 1.4 ? 20 : 22) + (Math.sin(az * 8 + 1) > 0.3 ? 1 : 0);
  };
  if (!['topknot', 'crest', 'flame', 'mohawk', 'bald'].includes(race.style)) {
    figure.solid({
      top: top - 1,
      bottom,
      half: headHalf(0.8),
      flat: 0.98,
      group: 'hair',
      paint: (az, y, lit) =>
        y - head < hairline(az) ? tone(hair, lit + (Math.sin(az * 7) > 0.6 ? 0.25 : 0)) : null,
    });
  }
  if (race.style === 'long' && outfit.hat !== 'hood') {
    figure.solid({
      top: 20 + head,
      bottom: 31 + head,
      group: 'hair',
      half: (k) => 7.4 - k * 2.6,
      flat: 0.6,
      at: (k) => [0, -2.6 - (moving ? k * 1.4 : 0)],
      paint: (az, _y, lit) =>
        Math.abs(az) > 1.25
          ? tone(hair, lit + (Math.sin(az * 6 + Math.sin(t)) > 0.5 ? 0.3 : -0.1))
          : null,
    });
  }
  if (race.style === 'bob')
    figure.solid({
      top: 19 + head,
      bottom: 27.5 + head,
      group: 'hair',
      half: (k) => 7.9 - k * 0.5,
      flat: 0.9,
      paint: (az, _y, lit) =>
        Math.abs(az) > 0.98 ? tone(hair, lit + (Math.sin(az * 9) > 0.5 ? 0.3 : 0)) : null,
    });
  if (race.style === 'curly')
    for (let i = 0; i < 15; i++) {
      const az = (i / 15) * TAU;
      const isFace = Math.cos(az) > 0.62;
      if (covered && !isFace && i % 2) continue;
      for (const [y, r] of covered
        ? [[21, 6.8]]
        : [
            [14, 6.4],
            [19, 7.6],
          ]) {
        if (isFace && y > 15) continue;
        figure.ball(Math.sin(az) * r, y + head, Math.cos(az) * r * 0.95, 2.3, hair, 'hair');
      }
    }
  if (race.style === 'curly' && !covered)
    for (const [x, z] of [
      [0, 0],
      [-3.4, 1],
      [3.4, 1],
      [0, -4],
    ])
      figure.ball(x, top + 0.6, z, 2.6, hair, 'hair');
  if (race.style === 'ponytail') {
    const sway = Math.sin(t) * (moving ? 1.6 : 0.6);
    figure.line(
      [
        [0, 16 + head, -6.5],
        [sway * 0.4, 17.5 + head, -10],
        [sway, 24 + head, -10.5],
        [sway * 1.6, 30 + head, -8.5],
      ],
      (k) => (k < 0.12 ? outfit.trim[0] : hair[k > 0.8 ? 2 : k > 0.35 ? 1 : 0]),
      'hair',
      (k) => (k < 0.12 ? 3 : 4.4 - Math.abs(k - 0.45) * 3.4),
    );
  }
  if (race.style === 'braids')
    for (const side of [-1, 1])
      figure.line(
        [
          [side * 6.8, 20 + head, 1.4],
          [side * 7.4, 25 + head, 2.6],
          [side * 5.8, 31 + head, 3.6],
        ],
        (k) => (k > 0.84 ? outfit.trim[0] : hair[Math.floor(k * 11) % 2 ? 2 : 0]),
        'braid',
        (k) => (k > 0.92 ? 2 : 3),
      );
  if (race.style === 'mohawk' && !covered)
    for (let i = 0; i < 9; i++) {
      const a = -0.75 + (i / 8) * 2.75;
      figure.ball(0, 18 + head - Math.cos(a) * 9.4, -Math.sin(a) * 9, 2.2, hair, 'hair');
      figure.ball(0, 18 + head - Math.cos(a) * 7.4, -Math.sin(a) * 7.2, 1.7, hair, 'hair');
    }
  if (race.style === 'topknot' && !covered) {
    figure.solid({
      top: top - 1,
      bottom: top + 3,
      half: (k) => 1 + k * 3.4,
      at: () => [0, -1],
      group: 'hair',
      paint: plain(hair),
    });
    figure.ball(0, top - 2, -2, 2.3, hair, 'hair');
  }
  if (race.style === 'crest' && !covered) {
    for (let i = 0; i < 5; i++)
      figure.ball(0, top + [1.5, -0.5, 0, 3, 7][i], [5, 2, -2, -5.5, -7][i], 1.9, hair, 'hair');
  }
  if (race.style === 'flame' && !covered) {
    figure.solid({
      top: top - 7,
      bottom: top + 5,
      group: 'hair',
      half: (k) => 0.6 + 6.6 * k ** 1.2,
      at: (k) => [Math.sin(t - (1 - k) * 2.5) * 2 * (1 - k), -(1 - k) * (moving ? 5 : 1.5)],
      paint: (az, _y, lit, k) =>
        k > 0.72 && Math.abs(az) < 0.9 ? null : tone(hair, lit + 0.2 - (1 - k) * 0.6),
    });
  }
  if (race.style === 'wild' && !covered) {
    for (const [x, y, z] of [
      [-3, -0.5, 1],
      [2.5, -1, 0],
      [0, 0, -4],
      [-5, 5, -4],
      [5, 5, -4],
    ])
      figure.ball(x, top + y, z, 2.1, hair, 'hair');
  }

  for (const side of [-1, 1]) {
    const ramp = race.skin;
    if (race.ears === 'long')
      figure.line(
        [
          [side * 6.8, 19 + head, 0],
          [side * 9.5, 17 + head, -1.4],
          [side * 11.5, 14.5 + head, -2.4],
        ],
        (k) => (k < 0.5 ? ramp[1] : ramp[0]),
        'ear',
        (k) => (k < 0.55 ? 3 : k < 0.85 ? 2 : 1),
      );
    if (race.ears === 'short')
      figure.line(
        [
          [side * 6.8, 18.5 + head, 0],
          [side * 9.3, 16.5 + head, -1],
        ],
        ramp[1],
        'ear',
        (k) => (k < 0.6 ? 3 : 1),
      );
    if (race.ears === 'wolf')
      figure.solid({
        top: top - 6,
        bottom: top + 3,
        flat: 0.55,
        group: 'ear',
        half: (k) => 0.4 + k * 2.6,
        at: (k) => [side * (6.2 - k * 1.4), -0.5],
        paint: (az, _y, lit, k) =>
          Math.abs(az) < 0.7 && k > 0.4 ? '#f2b7a0' : tone(hair, lit + 0.3),
      });
    if (race.horns)
      figure.line(
        [
          [side * 4.6, top + 2, 1.5],
          [side * 7.6, top - 0.5, 1],
          [side * 8.2, top - 3.6, -0.5],
          [side * 6.6, top - 6, -1.5],
        ],
        (k) => (k > 0.35 ? race.horns[0] : race.horns[1]),
        'horn',
        (k) => (k < 0.5 ? 3 : k < 0.85 ? 2 : 1),
      );
  }
  if (race.beard) {
    figure.solid({
      top: 20 + head,
      bottom: 31 + head,
      group: 'beard',
      flat: 0.75,
      half: (k) => (k < 0.35 ? 7.2 : 7.2 - (k - 0.35) * 7.6),
      at: () => [0, 2.4],
      paint: (az, y, lit) => {
        if (Math.abs(az) > 1.35) return null;
        if (y - head === 22 && Math.abs(az) < 0.22) return '#8a3b34';
        return y - head < 21 && Math.abs(az) < 0.75
          ? null
          : tone(hair, lit + (Math.sin(az * 8) > 0.4 ? 0.3 : 0));
      },
    });
  }
}

function drawHat(figure, outfit, { t, moving, head }) {
  const ramp = outfit.hatRamp;
  const top = HEAD.top + head;
  const cap = (grow, limit, extra) =>
    figure.solid({
      top: top - 2,
      bottom: 26 + head,
      half: headHalf(grow),
      flat: 1,
      group: 'hat',
      paint: (az, y, lit) =>
        y - head < limit(Math.abs(az), az)
          ? skipOr(extra?.(az, y - head, lit), tone(ramp, lit))
          : null,
    });
  const brim = (y, radius, paint = plain(ramp)) =>
    figure.solid({ top: y + head, bottom: y + 2 + head, half: () => radius, group: 'brim', paint });
  const plume = (points) =>
    figure.line(
      points.map(([x, y, z]) => [x, y + head, z - (moving ? 1 : 0)]),
      (k) => (k > 0.6 ? '#ffffff' : outfit.plume),
      'plume',
      (k) => (k < 0.75 ? 3 : 2),
    );

  switch (outfit.hat) {
    case 'hood':
      cap(
        1.6,
        (a) => (a < 1.18 ? 14 : 40),
        (az, y, lit) => (Math.abs(az) < 1.05 && y >= 13 ? tone(outfit.trim, lit) : null),
      );
      figure.solid({
        top: top - 3,
        bottom: top + 3,
        half: (k) => 1 + k * 4,
        at: (k) => [0, -4 + k * 2],
        group: 'hat',
        paint: plain(ramp),
      });
      break;
    case 'helm':
      cap(
        1.3,
        (a) => (a < 0.16 ? 19 : a < 1.18 ? 15 : 23),
        (az, y, lit) => (y === 14 && Math.abs(az) < 0.95 ? tone(outfit.trim, lit) : null),
      );
      plume([
        [0, 10, 3],
        [0, 6.5, 0],
        [0, 6.5, -4],
        [0, 10, -8],
        [0, 14, -9],
      ]);
      break;
    case 'visor':
      cap(
        1.3,
        (a) => (a < 1.18 ? 16 : 25),
        (az, y) =>
          y === 14 && Math.abs(az) < 1
            ? outfit.trim[1]
            : Math.abs(az) > 1.5 && Math.abs(az) < 1.75 && y > 13 && y < 21
              ? outfit.trim[2]
              : null,
      );
      plume([
        [0, 9, 1],
        [0, 5, -2],
        [0, 6, -6],
        [0, 10, -9],
      ]);
      break;
    case 'winged':
      cap(
        1.2,
        (a) => (a < 1.18 ? 15 : a < 1.9 ? 19 : 22),
        (az, y) => (Math.abs(az) < 0.2 && y > 10 && y < 14 ? '#6ef3e0' : null),
      );
      for (const side of [-1, 1])
        for (let f = 0; f < 3; f++)
          figure.line(
            [
              [side * 8, 16 + head + f * 1.4, 0],
              [side * (11.5 - f * 0.7), 8.5 + head + f * 3, -2.5],
            ],
            f === 0 ? '#ffffff' : '#d5d3f0',
            'feather',
            2,
          );
      break;
    case 'horned':
      cap(
        1.2,
        (a) => (a < 1.18 ? 14 : 19),
        (az, y, lit) => (y === 13 || Math.abs(az) < 0.14 ? tone(outfit.pads, lit) : null),
      );
      for (const side of [-1, 1])
        figure.line(
          [
            [side * 7, 14 + head, 0],
            [side * 11, 12.5 + head, 0],
            [side * 12.5, 8 + head, 0],
          ],
          (k) => (k < 0.3 ? '#b98a4e' : '#fff0d0'),
          'horn',
          (k) => (k < 0.5 ? 3 : k < 0.85 ? 2 : 1),
        );
      break;
    case 'wizard':
      brim(14, 11.4, (_az, y, lit) => tone(ramp, y - head === 14 ? lit + 0.7 : lit - 0.3));
      figure.solid({
        top: 1 + head,
        bottom: 14 + head,
        group: 'hat',
        half: (k) => 0.8 + k ** 0.85 * 7.2,
        at: (k) => [(1 - k) ** 2 * (3 + Math.sin(t) * 0.6), -((1 - k) ** 2) * (moving ? 6 : 4)],
        paint: (az, y, lit) =>
          y - head >= 12
            ? Math.abs(az) < 0.25
              ? '#ffffff'
              : tone(outfit.trim, lit)
            : tone(ramp, lit),
      });
      break;
    case 'mitre':
      figure.solid({
        top: 3 + head,
        bottom: 15 + head,
        group: 'hat',
        flat: 0.8,
        half: (k) => (k < 0.35 ? 1 + k * 18 : 7.4 + (k - 0.35) * 1.2),
        paint: (az, y, lit) => {
          const row = y - head;
          if (row >= 13 || (Math.abs(az) < 0.16 && row > 5) || (Math.abs(az) < 0.45 && row === 8))
            return tone(outfit.trim, lit);
          return tone(ramp, lit);
        },
      });
      break;
    case 'ranger':
      cap(1.2, (a) => (a > 2 ? 19 : a < 1.18 ? 14 : 17));
      figure.solid({
        top: 13 + head,
        bottom: 15 + head,
        half: () => 8.6,
        at: () => [0, 1.8],
        group: 'brim',
        paint: (az, _y, lit) => (Math.abs(az) < 1.9 ? tone(ramp, lit - 0.35) : null),
      });
      plume([
        [6, 13, 0],
        [8, 9, -3],
        [8, 5, -6],
      ]);
      break;
    case 'beret':
      figure.solid({
        top: 7 + head,
        bottom: 14 + head,
        group: 'hat',
        half: (k) => 9.4 * Math.sqrt(1 - (k * 1.5 - 0.8) ** 2),
        at: () => [-1.4, -0.6],
        paint: (_az, y, lit) => (y - head === 13 ? tone(outfit.trim, lit) : tone(ramp, lit)),
      });
      plume([
        [5, 11, 1],
        [8.5, 7, -2],
        [10, 4, -6],
      ]);
      break;
    case 'bandana':
      cap(
        1.1,
        (a) => (a < 1 ? 15 : 17 + a),
        (az, y) => (Math.sin(az * 6) > 0.8 && y === 12 ? '#ffe9c4' : null),
      );
      for (const side of [-1, 1])
        figure.line(
          [
            [0, 17 + head, -8],
            [side * 2.4, 22 + head, -9.5 - (moving ? 2 : 0) + Math.sin(t + side)],
          ],
          ramp[1],
          'knot',
          2,
        );
      break;
    case 'headband':
      cap(
        1.2,
        () => 15,
        (_az, y) => (y < 13 ? 'skip' : null),
      );
      figure.line(
        [
          [0, 14 + head, -8.5],
          [1.5, 18 + head, -10 - (moving ? 2 : 0)],
          [1 + Math.sin(t), 22 + head, -10.5 - (moving ? 3 : 0)],
        ],
        ramp[1],
        'knot',
        2,
      );
      break;
    case 'circlet':
      cap(
        1.2,
        () => 14,
        (az, y) => (y < 13 ? 'skip' : Math.abs(az) < 0.3 ? '#ffffff' : null),
      );
      figure.ball(
        0,
        11.6 + head,
        7.6,
        1.3,
        outfit.orbs ?? ['#ffffff', '#a6f4ee', '#6ef3e0', '#38b6cf'],
        'hat',
      );
      break;
    case 'antlers':
      cap(
        1.4,
        (a) => (Math.sin(a * 9) > 0 ? 15 : 14),
        (az, y, lit) => (y < 11 ? 'skip' : tone(ramp, lit + Math.sin(az * 9) * 0.7)),
      );
      for (const side of [-1, 1]) {
        const bone = (k) => (k < 0.4 ? '#8b5b3a' : '#d9b07a');
        figure.line(
          [
            [side * 4, 12 + head, 0],
            [side * 7, 7 + head, 0],
            [side * 6.5, 2 + head, -1],
          ],
          bone,
          'horn',
          2,
        );
        figure.line(
          [
            [side * 6.5, 7.5 + head, 0],
            [side * 11, 4 + head, 0],
          ],
          bone,
          'horn',
          2,
        );
      }
      break;
  }
}

function drawBack(figure, race, outfit, { t, moving, body, bulk }) {
  if (outfit.cape) {
    figure.solid({
      top: 25 + body,
      bottom: 38,
      flat: 0.45,
      group: 'cape',
      half: (k) => (5.4 + k * 2.4) * bulk,
      at: (k) => [0, -2.8 - k * (moving ? 3.4 + Math.sin(t * 2) * 0.6 : 1.2)],
      paint: (az, y, lit, k) =>
        Math.abs(az) > 1.7
          ? y >= 37
            ? tone(outfit.trim, lit)
            : tone(outfit.cape, lit + (Math.sin(az * 9 + Math.sin(t) * k) > 0.6 ? 0.35 : -0.05))
          : null,
    });
  }
  if (outfit.pack) {
    const canvas = ['#d9a566', '#b57c4c', '#8b5a40', '#643f38'];
    figure.solid({
      top: 19 + body,
      bottom: 34 + body,
      flat: 0.6,
      group: 'pack',
      half: (k) => 7.6 * Math.sin(0.5 + k * 2.1) ** 0.5,
      at: () => [0, -6.5],
      paint: (_az, y, lit) => ((y - body) % 7 === 5 ? canvas[3] : tone(canvas, lit)),
    });
    figure.solid({
      top: 15 + body,
      bottom: 20 + body,
      flat: 0.5,
      group: 'roll',
      half: () => 8.4,
      at: () => [0, -6.5],
      paint: (az, _y, lit) =>
        tone(
          Math.abs(Math.sin(az * 3)) > 0.93 ? canvas : ['#c79af0', '#8a5cc4', '#63419a', '#452d70'],
          lit,
        ),
    });
  }
  if (outfit.quiver) {
    figure.line(
      [
        [-3.5, 34 + body, -5],
        [3.2, 25 + body, -5],
      ],
      outfit.trim[1],
      'quiver',
      4,
    );
    for (const dx of [0, 1.6, 3.2])
      figure.line(
        [
          [3 + dx * 0.6, 25 + body, -5],
          [4 + dx, 21.5 + body, -5],
        ],
        (k) => (k > 0.5 ? '#ffffff' : '#d9b07a'),
        'arrow',
        1,
      );
  }
  if (race.tail) {
    const sway = Math.sin(t) * (moving ? 2.4 : 1.4);
    const ramp = race.tail === 'fur' ? race.hair : race.skin;
    const width = {
      thin: () => 1.6,
      thick: (k) => 4.6 - k * 3.2,
      fur: (k) => 2.4 + Math.sin(k * Math.PI) * 3,
    }[race.tail];
    const end = race.tail === 'fur' ? 30 : 34;
    figure.line(
      [
        [0, 33 + body, -3],
        [sway * 0.5, 36, -6.5],
        [sway * 1.6, 36.5, -10],
        [sway * 2, end, -12.5],
      ],
      (k) =>
        race.tail === 'fur' && k > 0.75
          ? '#fff0d8'
          : race.tail === 'thin' && k > 0.88
            ? race.skin[3]
            : ramp[k > 0.5 ? 1 : 2],
      'tail',
      (k) => Math.round(width(k)) + (race.tail === 'thin' && k > 0.88 ? 1 : 0),
    );
  }
  if (race.wings) {
    const flap = Math.sin(t) * (moving ? 2.2 : 1.1);
    for (const side of [-1, 1])
      for (let f = 0; f < 5; f++) {
        const reach = 14 - f * 1.9;
        figure.line(
          [
            [side * 2.5, 27 + body + f * 0.8, -4.2],
            [side * (5 + reach * 0.45), 22.5 + body + f * 2 - flap * 0.5, -6],
            [side * (3.5 + reach), 21 + body + f * 3 - flap, -7.5],
          ],
          (k) => (k > 0.72 ? '#c5cbfa' : f % 2 ? '#e8ecff' : '#ffffff'),
          `wing${side}`,
          (k) => (k > 0.88 ? 2 : 3),
        );
      }
  }
  if (outfit.orbs) {
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * TAU + t / 3;
      figure.ball(
        Math.sin(angle) * 13,
        29 + body + Math.sin(t + i * 2) * 1.2,
        Math.cos(angle) * 13,
        1.7,
        outfit.orbs,
        'orb',
      );
    }
  }
  if (outfit.skull) {
    figure.ball(0, 28.5 + body, 4.2, 2, ['#fffbe8', '#e8dfc4', '#b3a68f', '#7d7068'], 'skull');
    for (const side of [-1, 1]) figure.dot(side * 0.9, 28.5 + body, 7, '#2d183d', 'skull');
  }
}

/** Pontos do rosto, em pixels a partir do topo da cabeça. */
const FACE = { brow: 5, eye: 7, cheek: 11, nose: 10, mouth: 13 };

function drawFace(figure, race, outfit, { head }, mood) {
  const crown = Math.round(row(HEAD.top + head));
  const mark = (x, y, color) => figure.decal(x, crown + y, 'head', color);
  const middle = SIZE / 2;
  const hair = race.brow ?? race.hair[2];
  for (const side of [-1, 1]) {
    const angle = figure.yaw + side * 0.47;
    const depth = Math.cos(angle);
    if (depth < 0.1) continue;
    const wide = depth > 0.45 ? 3 : 2;
    const left = Math.round(middle + Math.sin(angle) * 8.2 - wide / 2);
    const [dark, iris] = [INK, race.eye];
    for (let dx = 0; dx < wide; dx++) {
      // O lado de fora do olho leva o cílio.
      const outer = wide === 3 && dx === (side > 0 ? 2 : 0);
      const inner = wide === 3 && dx === (side > 0 ? 0 : 2);
      if (race.hollow) {
        for (let y = 0; y < 4; y++) mark(left + dx, FACE.eye + y, '#28332f');
        if (!outer && !inner) {
          mark(left + dx, FACE.eye + 1, iris);
          mark(left + dx, FACE.eye + 2, iris);
        }
      } else if (mood === 'blink') mark(left + dx, FACE.eye + 2, dark);
      else {
        mark(left + dx, FACE.eye, dark);
        mark(left + dx, FACE.eye + 1, outer ? dark : inner ? '#ffffff' : dark);
        mark(left + dx, FACE.eye + 2, outer ? dark : iris);
        mark(left + dx, FACE.eye + 3, outer ? iris : inner ? '#ffffff' : iris);
      }
      // Sobrancelha: séria no golpe, leve no resto do tempo.
      const tilt = mood === 'fierce' ? (inner ? 1 : 0) : outer ? 1 : 0;
      if (!race.hollow && !race.snout) mark(left + dx, FACE.brow + tilt, hair);
    }
    const cheek = side > 0 ? left + wide - 1 : left;
    if (outfit.paint) for (const y of [0, 1, 2]) mark(cheek, FACE.cheek + y, outfit.paint);
    else if (depth > 0.45 && !race.hollow && !race.snout) {
      mark(cheek, FACE.cheek + 1, race.blush ?? race.skin[2]);
      mark(cheek - side, FACE.cheek + 1, race.blush ?? race.skin[2]);
    }
    if (race.freckles && depth > 0.45)
      for (const [dx, y] of [
        [0, 1],
        [2, 0],
        [1, 2],
      ])
        mark(left + dx, FACE.cheek + y, race.skin[3]);
    // Corte recente: atravessa da testa à bochecha, na cor pedida.
    if (race.cut && side < 0)
      for (let y = 0; y < 10; y++)
        if (y < 3 || y > 5) mark(left + 2 - Math.floor(y / 3), FACE.brow - 1 + y, race.cut);
    if (race.scar && side < 0)
      for (let y = 0; y < 8; y++)
        if (y < 2 || y > 5) mark(left + 1, FACE.brow - 1 + y, race.skin[0]);
    if (race.marks && depth > 0.3)
      for (const y of [0, 1]) {
        mark(left, FACE.cheek + y * 2, race.marks);
        mark(left + 1, FACE.cheek + y * 2, race.marks);
      }
    if (race.glasses) {
      for (let dx = -1; dx <= wide; dx++)
        for (const y of [-1, 4]) mark(left + dx, FACE.eye + y, race.glasses);
      for (let y = 0; y < 4; y++)
        for (const dx of [-1, wide]) mark(left + dx, FACE.eye + y, race.glasses);
    }
  }
  const front = Math.cos(figure.yaw);
  if (front > -0.1) {
    const center = middle + Math.sin(figure.yaw) * 8.4;
    const x = Math.round(center - 1);
    if (race.snout) {
      const nose = Math.round(middle + Math.sin(figure.yaw) * 10.4 - 1.5);
      for (const dx of [0, 1, 2]) mark(nose + dx, FACE.nose + 1, '#33203a');
      mark(nose + 1, FACE.nose + 2, '#33203a');
    } else if (!race.hollow) mark(x + (figure.yaw > 0.1 ? 1 : 0), FACE.nose, race.skin[2]);
    const mouth = race.hollow ? '#3b4436' : race.skin[3];
    if (!race.beard) {
      for (let dx = 0; dx < 3; dx++) mark(x - 1 + dx, FACE.mouth, mouth);
      // Um canto levantado: ninguém aqui é de cera.
      if (front > 0.5 && mood !== 'fierce' && !race.hollow) mark(x + 2, FACE.mouth - 1, mouth);
    }
    if (race.fangs)
      for (const dx of front > 0.5 ? [-1, 1] : [0]) mark(x + dx, FACE.mouth + 1, '#ffffff');
    if (race.tusks)
      for (const dx of front > 0.5 ? [-3, 3] : [0])
        for (const y of [-1, 0]) mark(x + dx, FACE.mouth + y, '#fff6d8');
  }
  if (outfit.mask) {
    for (const [index, pixel] of figure.pixels) {
      const y = Math.floor(index / SIZE) - crown;
      if (pixel.group === 'head' && y >= FACE.cheek + 1)
        pixel.color = outfit.cloth[y === FACE.cheek + 1 ? 0 : 1];
    }
  }
}

function drawHalo(figure, { head }, outfit) {
  const tall = { wizard: -7, mitre: -5, antlers: -5, helm: -2, visor: -2 }[outfit.hat] ?? 0;
  const cy = Math.max(2, Math.round(row(6 + head + tall)));
  for (let i = 0; i < 96; i++) {
    const angle = (i / 96) * TAU;
    const x = Math.round(SIZE / 2 - 0.5 + Math.cos(angle) * 7);
    const y = Math.round(cy + Math.sin(angle) * 2);
    const index = y * SIZE + x;
    if (Math.sin(angle) < 0 && figure.pixels.has(index)) continue;
    figure.pixels.set(index, {
      z: 99,
      color: Math.sin(angle) > 0.2 ? '#fff6b8' : '#ffd75e',
      group: 'halo',
    });
  }
}
