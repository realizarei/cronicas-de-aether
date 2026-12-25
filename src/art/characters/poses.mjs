// As poses do corpo, quadro a quadro. Tudo é medido na grade de 40 unidades de figure.mjs.
//
// body e head: quanto desce (agachar) ou sobe; as pernas encurtam junto.
// twist: giro do tronco em relação aos pés; look: giro da cabeça. Em radianos.
// lean: quanto o corpo cai para a frente; negativo cai para trás.
// arms[lado]: reach leva a mão para a frente, raise a sobe, out a afasta. -1 é a mão da arma.
// tilt: deita a arma para a frente. legs[lado]: swing leva o pé para a frente, lift o tira do chão.
const TAU = Math.PI * 2;

/** Cada ação e quantos quadros ela tem, na ordem das colunas da folha. */
export const ACTIONS = [
  ['idle', 8],
  ['move', 8],
  ['blow1', 6],
  ['blow2', 6],
  ['blow3', 6],
  ['charge', 2],
  ['roll', 6],
  ['jump', 5],
  ['hurt', 2],
];

const still = () => ({
  t: 0,
  moving: false,
  body: 0,
  head: 0,
  twist: 0,
  look: 0,
  lean: 0,
  spin: 0,
  tilt: 0,
  arms: { [-1]: { reach: 0, raise: 0, out: 0 }, 1: { reach: 0, raise: 0, out: 0 } },
  legs: { [-1]: { swing: 0, lift: 0 }, 1: { swing: 0, lift: 0 } },
  mood: 'calm',
});

/** Monta uma pose a partir de números soltos: [mão da arma], [outra mão], [pé da arma], [outro pé]. */
const pose = ({ arm = [0, 0, 0], off = [0, 0, 0], foot = [0, 0], back = [0, 0], ...rest }) => ({
  ...still(),
  mood: 'fierce',
  ...rest,
  arms: {
    [-1]: { reach: arm[0], raise: arm[1], out: arm[2] ?? 0 },
    1: { reach: off[0], raise: off[1], out: off[2] ?? 0 },
  },
  legs: { [-1]: { swing: foot[0], lift: foot[1] }, 1: { swing: back[0], lift: back[1] } },
});

/** Respirando: o peito sobe, os braços abrem um pouco e a cabeça chega depois. */
function idle(frame) {
  const t = (frame / 8) * TAU;
  const breath = Math.sin(t);
  const late = Math.sin(t - 0.9);
  const next = still();
  next.t = t;
  next.body = breath > 0.4 ? -0.6 : 0;
  next.head = late > 0.4 ? -0.6 : 0;
  next.twist = Math.sin(t) * 0.05;
  for (const side of [-1, 1])
    next.arms[side] = { reach: 0.3 + late * 0.4, raise: late > 0.3 ? 0.5 : 0, out: late * 0.35 };
  next.tilt = late * 0.05;
  if (frame === 6) next.mood = 'blink';
  return next;
}

/** Andando: o corpo cai para a frente, e o tronco gira contra as pernas. */
function move(frame) {
  const t = (frame / 8) * TAU;
  const next = still();
  next.t = t;
  next.moving = true;
  // Baixo quando o pé bate, alto quando uma perna passa pela outra.
  const pass = Math.abs(Math.cos(t));
  next.body = pass > 0.75 ? -1 : pass < 0.3 ? 0.6 : 0;
  next.head = Math.abs(Math.cos(t - 0.5)) > 0.75 ? -1 : 0;
  next.twist = Math.sin(t) * 0.2;
  next.look = -Math.sin(t) * 0.04;
  next.lean = 0.07;
  for (const side of [-1, 1]) {
    const phase = t + (side > 0 ? 0 : Math.PI);
    next.legs[side] = {
      swing: Math.sin(phase) * 4,
      lift: Math.max(0, Math.cos(phase)) * 2.6,
    };
    const arm = -Math.sin(phase);
    next.arms[side] = { reach: arm * 3.4, raise: Math.max(0, arm) * 1.8, out: 0.2 };
  }
  next.tilt = 0.12 - Math.sin(t) * 0.1;
  return next;
}

// Golpes de perto. Antecipa em um quadro, acerta no segundo, e o resto é o peso indo embora.
const SWING = {
  blow1: [
    {
      twist: 0.6,
      lean: -0.05,
      tilt: -0.9,
      arm: [-3, 6, 1.5],
      off: [3, 1],
      foot: [-1.5, 0],
      back: [1.5, 0],
      body: 0.6,
    },
    { twist: 0.1, lean: 0.08, tilt: 0.4, arm: [2, 7, 2], off: [1, 1], foot: [1, 1], back: [0, 0] },
    {
      twist: -0.6,
      lean: 0.2,
      tilt: 1.35,
      arm: [5, 5, 0],
      off: [-3, 1, 1],
      foot: [3.5, 0],
      back: [-2.5, 0],
      body: 1,
    },
    {
      twist: -0.85,
      lean: 0.2,
      tilt: 1.8,
      arm: [4.5, 3, -2],
      off: [-4, 2, 1],
      foot: [3.5, 0],
      back: [-3, 0],
      body: 1.2,
    },
    {
      twist: -0.6,
      lean: 0.12,
      tilt: 1.7,
      arm: [3.5, 2, -2],
      off: [-3, 1],
      foot: [3, 0],
      back: [-2, 0],
      body: 0.8,
    },
    {
      twist: -0.2,
      lean: 0.04,
      tilt: 0.8,
      arm: [1.5, 1, 0],
      off: [-1, 0],
      foot: [1, 0],
      back: [-1, 0],
    },
  ],
  blow2: [
    {
      twist: -0.8,
      lean: 0.02,
      tilt: 1.6,
      arm: [3, 4, -3],
      off: [-3, 1, 1],
      foot: [2, 0],
      back: [-1.5, 0],
      body: 0.8,
    },
    {
      twist: -0.2,
      lean: 0.1,
      tilt: 1.5,
      arm: [5, 5, -1],
      off: [-1, 1],
      foot: [1, 0],
      back: [1, 1],
    },
    {
      twist: 0.6,
      lean: 0.17,
      tilt: 1.4,
      arm: [5, 6, 3],
      off: [2, 2, 1],
      foot: [-2.5, 0],
      back: [3.5, 0],
      body: 1,
    },
    {
      twist: 0.95,
      lean: 0.14,
      tilt: 1.1,
      arm: [2, 6, 4],
      off: [3, 2],
      foot: [-3, 0],
      back: [3.5, 0],
      body: 1,
    },
    {
      twist: 0.7,
      lean: 0.08,
      tilt: 0.7,
      arm: [0, 5, 3],
      off: [2, 1],
      foot: [-2, 0],
      back: [2.5, 0],
      body: 0.6,
    },
    {
      twist: 0.25,
      lean: 0.02,
      tilt: 0.2,
      arm: [0, 2, 1],
      off: [1, 0],
      foot: [-1, 0],
      back: [1, 0],
    },
  ],
  blow3: [
    {
      twist: 0.35,
      lean: -0.16,
      tilt: -0.7,
      arm: [-1, 15, 0],
      off: [2, 9],
      foot: [-2.5, 0],
      back: [2, 0],
      body: -1,
      head: -1,
    },
    {
      twist: 0.1,
      lean: 0.02,
      tilt: 0.3,
      arm: [3, 14, 0],
      off: [3, 7],
      foot: [0, 1.5],
      back: [1, 0],
      body: -1,
      head: -0.6,
    },
    {
      twist: -0.3,
      lean: 0.3,
      tilt: 1.7,
      arm: [6, 5, -1],
      off: [3, 3],
      foot: [4.5, 0],
      back: [-3, 0],
      body: 2.6,
      head: 3,
    },
    {
      twist: -0.35,
      lean: 0.32,
      tilt: 2,
      arm: [5.5, 2, -1],
      off: [2, 2],
      foot: [4.5, 0],
      back: [-3.5, 0],
      body: 3.2,
      head: 3.6,
    },
    {
      twist: -0.3,
      lean: 0.24,
      tilt: 1.9,
      arm: [5, 2, -1],
      off: [1, 1],
      foot: [4, 0],
      back: [-3, 0],
      body: 2.4,
      head: 2.6,
    },
    {
      twist: -0.1,
      lean: 0.08,
      tilt: 1,
      arm: [2, 1, 0],
      off: [0, 0],
      foot: [1.5, 0],
      back: [-1, 0],
      body: 0.8,
      head: 0.8,
    },
  ],
};
// Magia: a mão livre puxa, o cajado empurra.
const CAST = {
  blow1: [
    {
      twist: 0.4,
      lean: -0.08,
      tilt: -0.3,
      arm: [-1, 5, 1],
      off: [2, 4],
      foot: [-1, 0],
      back: [1.5, 0],
      body: 0.6,
    },
    { twist: 0, lean: 0.04, tilt: 0.2, arm: [2, 8, 0], off: [3, 5], foot: [1, 0], back: [0, 0] },
    {
      twist: -0.45,
      lean: 0.14,
      tilt: 0.75,
      arm: [5, 8, 0],
      off: [-2, 2, 2],
      foot: [3, 0],
      back: [-2, 0],
      body: 0.6,
    },
    {
      twist: -0.5,
      lean: 0.1,
      tilt: 0.65,
      arm: [5, 7, 0],
      off: [-3, 2, 2],
      foot: [3, 0],
      back: [-2, 0],
      body: 0.8,
    },
    {
      twist: -0.3,
      lean: 0.05,
      tilt: 0.4,
      arm: [3, 5, 0],
      off: [-2, 1, 1],
      foot: [2, 0],
      back: [-1, 0],
      body: 0.4,
    },
    {
      twist: -0.1,
      lean: 0.02,
      tilt: 0.15,
      arm: [1, 2, 0],
      off: [0, 0],
      foot: [1, 0],
      back: [0, 0],
    },
  ],
  blow2: [
    {
      twist: -0.4,
      lean: -0.06,
      tilt: 0.2,
      arm: [1, 4, 0],
      off: [-2, 4, 1],
      foot: [1, 0],
      back: [-1, 0],
      body: 0.6,
    },
    { twist: 0, lean: 0.04, tilt: -0.1, arm: [1, 6, 1], off: [2, 7], foot: [0, 0], back: [1, 0] },
    {
      twist: 0.45,
      lean: 0.14,
      tilt: -0.3,
      arm: [-1, 6, 2],
      off: [6, 7],
      foot: [-2, 0],
      back: [3, 0],
      body: 0.6,
    },
    {
      twist: 0.5,
      lean: 0.1,
      tilt: -0.25,
      arm: [-2, 5, 2],
      off: [6, 6],
      foot: [-2, 0],
      back: [3, 0],
      body: 0.8,
    },
    {
      twist: 0.3,
      lean: 0.05,
      tilt: -0.1,
      arm: [-1, 4, 1],
      off: [4, 4],
      foot: [-1, 0],
      back: [2, 0],
      body: 0.4,
    },
    { twist: 0.1, lean: 0.02, tilt: 0, arm: [0, 2, 0], off: [1, 1], foot: [0, 0], back: [1, 0] },
  ],
  blow3: [
    {
      twist: 0.2,
      lean: -0.14,
      tilt: -0.2,
      arm: [0, 13, 1],
      off: [2, 10, 1],
      foot: [-2, 0],
      back: [2, 0],
      body: 1.5,
      head: 1,
    },
    {
      twist: 0,
      lean: -0.06,
      tilt: 0,
      arm: [1, 16, 1],
      off: [2, 14, 1],
      foot: [0, 0],
      back: [0, 0],
      body: -1,
      head: -1,
    },
    {
      twist: -0.2,
      lean: 0.24,
      tilt: 1,
      arm: [6, 8, 0],
      off: [6, 7, 0],
      foot: [4, 0],
      back: [-3, 0],
      body: 1.6,
      head: 1.8,
    },
    {
      twist: -0.2,
      lean: 0.24,
      tilt: 1.1,
      arm: [6, 6, 0],
      off: [6, 6, 0],
      foot: [4, 0],
      back: [-3, 0],
      body: 2.2,
      head: 2.4,
    },
    {
      twist: -0.1,
      lean: 0.16,
      tilt: 0.8,
      arm: [4, 5, 0],
      off: [4, 4, 0],
      foot: [3, 0],
      back: [-2, 0],
      body: 1.4,
      head: 1.4,
    },
    {
      twist: 0,
      lean: 0.05,
      tilt: 0.3,
      arm: [1, 2, 0],
      off: [1, 1, 0],
      foot: [1, 0],
      back: [-1, 0],
      body: 0.4,
      head: 0.4,
    },
  ],
};
// Arco: estica, solta, e o corpo sente o coice.
const DRAWN = {
  twist: 0.45,
  lean: -0.05,
  tilt: 0,
  arm: [6, 7, 0],
  off: [-2, 7, 0],
  foot: [2.5, 0],
  back: [-2, 0],
  body: 0.8,
};
const LOOSE = { ...DRAWN, lean: -0.12, arm: [6, 8, 0], off: [-4, 6, 2] };
const SHOOT = {
  blow1: [
    { ...DRAWN, off: [3, 7, 0], twist: 0.2 },
    DRAWN,
    LOOSE,
    { ...LOOSE, arm: [5, 6, 0], off: [-4, 4, 2] },
    { ...DRAWN, arm: [4, 5, 0], off: [-2, 2, 1], twist: 0.25 },
    { ...DRAWN, arm: [2, 2, 0], off: [0, 0, 0], twist: 0.1, body: 0.2, lean: 0 },
  ],
};
SHOOT.blow2 = SHOOT.blow1;
SHOOT.blow3 = SHOOT.blow1.map((frame, i) => ({
  ...frame,
  body: frame.body + 1.4,
  head: 1.4,
  lean: i === 2 ? -0.2 : frame.lean,
}));

const GESTURE_OF = {
  arco: SHOOT,
  cajado: CAST,
  'cajado-caveira': CAST,
  'cajado-vivo': CAST,
  cetro: CAST,
  livro: CAST,
  alaude: CAST,
};

const CHARGE = [
  {
    twist: 0.7,
    lean: -0.1,
    tilt: -0.8,
    arm: [-3, 7, 1.5],
    off: [4, 3],
    foot: [-3, 0],
    back: [3, 0],
    body: 2,
    head: 1.8,
  },
  {
    twist: 0.75,
    lean: -0.12,
    tilt: -0.85,
    arm: [-3.4, 7.6, 1.5],
    off: [4, 3.4],
    foot: [-3, 0],
    back: [3, 0],
    body: 2.6,
    head: 2.4,
  },
];
const TUCK = {
  body: 4.4,
  head: 5.4,
  arm: [3.4, 3],
  off: [3.4, 3],
  foot: [1.5, 0],
  back: [1.5, 0],
  tilt: 1.5,
};
const ROLL = [
  {
    lean: 0.42,
    body: 2.4,
    head: 3,
    arm: [5, 4],
    off: [5, 4],
    foot: [-3, 0],
    back: [-1, 1],
    tilt: 1.3,
  },
  { ...TUCK, spin: 0.25 },
  { ...TUCK, spin: 0.5 },
  { ...TUCK, spin: 0.75 },
  { ...TUCK, lean: 0.12, body: 3.6, head: 4.2 },
  {
    lean: 0.14,
    body: 1.6,
    head: 1.6,
    arm: [1, 1, 1],
    off: [-1, 1, 1],
    foot: [3, 0],
    back: [-2.5, 0],
    tilt: 0.7,
  },
];
const JUMP = [
  { body: 3.2, head: 3, lean: 0.12, arm: [-3, 1, 1], off: [-3, 1, 1], tilt: 0.5 },
  {
    body: -1,
    head: -1.4,
    lean: 0.08,
    arm: [2, 7, 1.5],
    off: [2, 9, 1.5],
    foot: [-2, 0],
    back: [1, 2.5],
    tilt: 0.1,
  },
  {
    body: 0.4,
    head: 0,
    lean: 0.03,
    arm: [1, 5, 2.6],
    off: [1, 6, 2.6],
    foot: [2, 3.4],
    back: [-1, 2.4],
    tilt: 0.3,
  },
  {
    body: -0.6,
    head: 0,
    lean: -0.04,
    arm: [0, 8, 3],
    off: [0, 10, 3],
    foot: [1, 0],
    back: [-1.4, 1],
    tilt: -0.3,
  },
  {
    body: 3.8,
    head: 4.2,
    lean: 0.14,
    arm: [2, 1, 2.4],
    off: [2, 1, 2.4],
    foot: [1.6, 0],
    back: [-1.6, 0],
    tilt: 0.9,
  },
];
const HURT = [
  {
    lean: -0.3,
    twist: -0.3,
    body: 0.8,
    head: 0.4,
    arm: [4, 5, 2],
    off: [4, 6, 2],
    foot: [2.4, 1],
    back: [-2, 0],
    tilt: 0.5,
    mood: 'hurt',
  },
  {
    lean: -0.14,
    twist: -0.12,
    body: 1.2,
    head: 1,
    arm: [2, 2, 1],
    off: [2, 2, 1],
    foot: [1, 0],
    back: [-1, 0],
    tilt: 0.3,
    mood: 'hurt',
  },
];

/** A pose de um quadro. `weapon` escolhe o jeito de golpear. */
export function poseOf(action, frame, weapon) {
  if (action === 'idle') return idle(frame);
  if (action === 'move') return move(frame);
  const table =
    { charge: CHARGE, roll: ROLL, jump: JUMP, hurt: HURT }[action] ??
    (GESTURE_OF[weapon] ?? SWING)[action];
  return pose(table[frame]);
}
