// Arma de cada classe, desenhada a partir da mão: x para fora do corpo, y para baixo, z para a frente.
const STEEL = ['#ffffff', '#dfe6fb', '#a3aed2', '#626c98'];
const GOLD = ['#fff0a8', '#f2bd4c', '#c08038', '#855034'];
const WOOD = ['#c98f58', '#9a6540', '#6d452f', '#47302a'];
const AETHER = ['#ffffff', '#a6f4ee', '#6ef3e0', '#38b6cf'];
const BONE = ['#fffbe8', '#e8dfc4', '#b3a68f', '#7d7068'];
const GREEN = ['#f0ffd8', '#b6ff8a', '#6fdc5a', '#3c9a55'];
const BLUE = ['#ffffff', '#b9d2ff', '#6f9bff', '#3f5fd0'];
const LEAF = ['#d2f58a', '#8fce52', '#569a41', '#35683a'];
const RED = ['#ff9a86', '#d94c48', '#982f3d', '#631f34'];

const sword = (blade, guard, length) => (hold) => {
  hold.line(
    [
      [0, 2, -0.4],
      [0, -2, 0.4],
    ],
    guard[2],
    2,
  );
  hold.line(
    [
      [0.4, -2, 0.4],
      [6, -length, 3.4],
    ],
    (k) => (k > 0.9 ? blade[0] : blade[1]),
    (k) => (k > 0.92 ? 1 : 3),
  );
  hold.line(
    [
      [0.9, -3, 1.3],
      [6, -length + 1, 4],
    ],
    blade[0],
    1,
  );
  hold.line(
    [
      [-2.4, -1.6, 0.8],
      [2.8, -2.8, 0.8],
    ],
    guard[1],
    2,
  );
};

const dagger = (blade, guard) => (hold) => {
  hold.line(
    [
      [0, 1, -1],
      [0, -1, 1],
    ],
    guard[2],
    2,
  );
  hold.line(
    [
      [0.4, -1, 1],
      [4, -8, 4],
    ],
    (k) => (k > 0.6 ? blade[0] : blade[2]),
    (k) => (k > 0.8 ? 1 : 2),
  );
  hold.line(
    [
      [-1.4, -1, 1.2],
      [2, -1.6, 1.2],
    ],
    guard[1],
    1,
  );
};

/** Cabo comprido inclinado para fora, para a ponta não sumir atrás do chapéu. */
const pole = (hold, color, length = 17) =>
  hold.line(
    [
      [0, 5, 0.6],
      [5.4, -length, 3.4],
    ],
    color,
    2,
  );

const staff = (wood, head) => (hold) => {
  pole(hold, (k) => wood[k > 0.55 ? 0 : 1]);
  head(hold.moved([4.4, 0, 2.6]));
};

export const WEAPONS = {
  espada: { right: sword(STEEL, GOLD, 16) },
  'espada-runica': { right: sword(AETHER, ['#a9a7f5', '#6d6bc8', '#4a4899', '#333169'], 17) },
  adagas: { right: dagger(STEEL, RED), left: dagger(STEEL, RED) },
  sabre: {
    right: (hold) => {
      hold.line(
        [
          [0, 1, 0],
          [0, -1.5, 0.5],
        ],
        WOOD[2],
        2,
      );
      hold.line(
        [
          [0.2, -1.5, 0.6],
          [3.4, -6, 2.4],
          [3.8, -10, 3],
          [2, -13.5, 3.2],
        ],
        (k) => STEEL[k > 0.5 ? 0 : 1],
        (k) => (k > 0.85 ? 1 : 2),
      );
      hold.line(
        [
          [-1.8, -1, 1],
          [2.4, -1.8, 1],
        ],
        GOLD[1],
        2,
      );
    },
  },
  cajado: {
    right: staff(WOOD, (hold) => {
      hold.line(
        [
          [-1.4, -16, 0.8],
          [-1.6, -20, 0.8],
        ],
        GOLD[1],
        1,
      );
      hold.line(
        [
          [3.4, -16, 0.8],
          [3.6, -20, 0.8],
        ],
        GOLD[1],
        1,
      );
      hold.line(
        [
          [-1.4, -16, 0.8],
          [3.4, -16, 0.8],
        ],
        GOLD[1],
        2,
      );
      hold.ball(1, -20, 0.8, 2.3, BLUE);
    }),
  },
  'cajado-caveira': {
    right: staff(['#8d7ba0', '#5f4d73', '#403252', '#2b2139'], (hold) => {
      hold.ball(1, -19, 0.8, 3, BONE);
      hold.line(
        [
          [-0.4, -16, 1.4],
          [2.4, -16, 1.4],
        ],
        BONE[1],
        1,
      );
      hold.line(
        [
          [-0.3, -19, 4],
          [-0.3, -18.4, 4],
        ],
        GREEN[2],
        1,
      );
      hold.line(
        [
          [1.9, -19, 4],
          [1.9, -18.4, 4],
        ],
        GREEN[2],
        1,
      );
    }),
  },
  'cajado-vivo': {
    right: staff(WOOD, (hold) => {
      hold.line(
        [
          [1, -16, 0.8],
          [3.8, -19, 0.8],
          [2.4, -23, 0.8],
          [-1, -22, 0.8],
          [-0.4, -19.4, 0.8],
        ],
        WOOD[1],
        2,
      );
      hold.ball(4.4, -17, 0.8, 1.6, LEAF);
      hold.ball(-1.6, -23, 0.8, 1.5, LEAF);
      hold.ball(-1.4, -13, 1, 1.4, LEAF);
    }),
  },
  cetro: {
    right: staff(GOLD, (hold) => {
      hold.line(
        [
          [1, -16, 0.8],
          [1, -23, 0.8],
        ],
        GOLD[0],
        2,
      );
      hold.line(
        [
          [-2.4, -19.6, 0.8],
          [4.4, -19.6, 0.8],
        ],
        GOLD[0],
        2,
      );
      hold.line(
        [
          [1, -19.6, 2.4],
          [1, -19.8, 2.4],
        ],
        AETHER[2],
        2,
      );
    }),
  },
  bastao: {
    right: (hold) =>
      pole(
        hold,
        (k) => (k < 0.1 || k > 0.9 ? GOLD[1] : k > 0.18 && k < 0.3 ? RED[1] : WOOD[0]),
        20,
      ),
  },
  martelo: {
    right: (hold) => {
      pole(hold, WOOD[1], 12);
      hold.block([5.6, -14, 3.2], [4.4, 3, 2.6], (u) => (Math.abs(u) > 0.62 ? GOLD : STEEL));
    },
  },
  machado: {
    right: (hold) => {
      pole(hold, WOOD[1], 15);
      for (const side of [-1, 1]) {
        for (let i = 0; i <= 4; i++) {
          const x = 4.8 + side * (1.2 + i);
          const half = 1.2 + i * 0.8;
          const color = i === 4 ? STEEL[0] : STEEL[i > 1 ? 1 : 2];
          const edge = [
            [x, -12 - half, 3.2],
            [x, -12 + half, 3.2],
          ];
          hold.line(edge, color, 1);
        }
      }
    },
  },
  arco: {
    right: (hold) => {
      const tips = [
        [0, -14, -2],
        [0, 7, -2],
      ];
      hold.line(tips, '#e8ecff', 1);
      hold.line(
        [tips[0], [2.6, -10.5, 2], [3.4, -3.5, 3.4], [2.6, 3.5, 2], tips[1]],
        (k) => (k > 0.42 && k < 0.58 ? GOLD[1] : WOOD[0]),
        2,
      );
    },
  },
  livro: {
    right: (hold) => {
      hold.block([1.4, -2.5, 2.4], [3.4, 4, 1.3], () => [
        '#ff9bd8',
        '#c95fb0',
        '#8a3f8a',
        '#5c2d66',
      ]);
      hold.line(
        [
          [1.4, -3.4, 4.2],
          [1.4, -1.8, 4.2],
        ],
        AETHER[1],
        2,
      );
      hold.line(
        [
          [4.4, -5.5, 2.6],
          [4.4, 0.5, 2.6],
        ],
        '#fff6e0',
        1,
      );
    },
  },
  alaude: {
    right: (hold) => {
      hold.ball(2, -1, 3, 4, WOOD);
      hold.line(
        [
          [2, -1, 7],
          [2.2, -1.2, 7],
        ],
        '#3f2322',
        2,
      );
      hold.line(
        [
          [2.6, -4.5, 3],
          [4.6, -13, 3],
        ],
        WOOD[2],
        2,
      );
      hold.line(
        [
          [3.6, -13.5, 3],
          [6, -13.5, 3],
        ],
        GOLD[1],
        2,
      );
    },
  },
};
