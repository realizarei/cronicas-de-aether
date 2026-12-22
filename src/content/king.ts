/** Meia largura e altura do corpo do Rei em cada quadro. Usado pelo desenho e para apoiar a coroa. */
export const KING_POSES: readonly (readonly [number, number])[] = [
  // Parado.
  [54, 42],
  [56, 40],
  [54, 42],
  [52, 44],
  // Se encolhendo para pular.
  [60, 34],
  [65, 29],
  // No ar.
  [43, 54],
  [46, 50],
  // Caindo.
  [68, 26],
  [60, 35],
  // Cuspindo.
  [54, 43],
  [55, 42],
  // Sugando.
  [58, 44],
  [59, 43],
];
export const KING_FRAME = { width: 144, height: 112, floor: 4 };

/** O mesmo, para as gosmas comuns. */
export const SLIME_POSES: readonly (readonly [number, number])[] = [
  [11, 9],
  [11.6, 8.4],
  [11, 9],
  [10.4, 9.8],
  [12.6, 7],
  [13.4, 6],
  [8.8, 12],
  [9.6, 11],
  [13.6, 6.2],
  [11.8, 8],
  [13, 6],
  [14.6, 4],
  [15, 2.4],
  [15.4, 1.2],
];

/** Altura do topo do corpo acima do pé do desenho. */
export const poseTop = (tall: number) => tall * 1.8;

/** Vida total e os pontos em que a luta muda de ato. */
export const KING = {
  name: 'Rei Gosma',
  title: 'O que engoliu a Estrela',
  health: 2300,
  /** Abaixo disso ele engole o jogador. */
  swallowAt: 1250,
  /** Abaixo disso o coração racha e ele explode. */
  burstAt: 600,
  /** Parte da vida que a luz da Estrela devolve a cada mudança de ato. */
  respite: 0.5,
  xp: 150,
  damage: { crush: 30, wave: 16, glob: 12, acid: 14 },
};

/** Ritmo do Rei gigante. Quem luta de perto fica onde ele cai, então ganha mais aviso e mais brecha. */
export interface KingPace {
  /** Encolhendo para o pulo alto. */
  windupMs: number;
  /** Tempo no céu. No fim dele, por `lockMs`, a marca no chão para de seguir. */
  hoverMs: number;
  lockMs: number;
  fallMs: number;
  /** Pulinhos: tempo de aviso, tempo no ar e quantos são. */
  hopAimMs: number;
  hopAirMs: number;
  hops: number;
  /** Se cada pulinho também abre uma onda. */
  hopWaves: boolean;
  /** Descanso depois da queda e dos pulinhos: a hora de bater. */
  crashRestMs: number;
  hopRestMs: number;
  /** Ondas depois da queda grande. */
  crashWaves: number;
  /** Multiplica o dano de ser esmagado. */
  crush: number;
}

export const KING_PACE: Record<'near' | 'far', KingPace> = {
  near: {
    windupMs: 700,
    hoverMs: 1350,
    lockMs: 700,
    fallMs: 320,
    hopAimMs: 640,
    hopAirMs: 620,
    hops: 2,
    hopWaves: false,
    crashRestMs: 2500,
    hopRestMs: 2100,
    crashWaves: 1,
    crush: 0.75,
  },
  far: {
    windupMs: 560,
    hoverMs: 1100,
    lockMs: 480,
    fallMs: 270,
    hopAimMs: 420,
    hopAirMs: 520,
    hops: 3,
    hopWaves: true,
    crashRestMs: 1500,
    hopRestMs: 1200,
    crashWaves: 2,
    crush: 1,
  },
};

/** Falas da luta e do prêmio. */
export const kingLines = {
  touch: [
    'A gosma é grossa demais para passar. Tem um brilho de estrela preso lá dentro.',
    'Você encosta a mão. Ela está quente. E respira.',
  ],
  wake: ['Quem... cutuca... o Rei?'],
  star: [
    '{nome}... você me ouviu, mesmo dentro da escuridão.',
    'Leve a minha luz. Ainda há outros pedaços, e outros famintos.',
  ],
};
