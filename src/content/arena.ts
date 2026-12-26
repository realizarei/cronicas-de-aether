/** As regras de uma revanche. A segunda e a terceira só existem depois da final. */
export const RULES = ['comum', 'furia', 'fio'] as const;
export type RuleId = (typeof RULES)[number];
export const ruleNames: Readonly<Record<RuleId, { name: string; text: string }>> = {
  comum: { name: 'Como foi', text: 'A luta do jeito que você lembra.' },
  furia: { name: 'Furioso', text: 'Ele bate muito mais forte e sente menos.' },
  fio: { name: 'Por um fio', text: 'Qualquer golpe derruba. Sem escudo e sem segunda chance.' },
};
/** Quanto o chefe furioso bate a mais, e quanto do golpe do herói entra. */
export const FURY = { might: 1.45, give: 0.8 };

/** O que o jogador faz nas lutas. Zuzu anota tudo. */
export type Habit = 'roll' | 'swing' | 'heavy';
export interface ArenaRecord {
  step: 'unseen' | 'entered' | 'won';
  /** Melhor tempo em segundos, por `chefe:regra`. */
  best: Readonly<Record<string, number>>;
  notes: Readonly<Record<Habit, number>>;
}
export const NO_ARENA: ArenaRecord = {
  step: 'unseen',
  best: {},
  notes: { roll: 0, swing: 0, heavy: 0 },
};

/** O que a revanche precisa saber e trocar na viagem. */
export interface FoeStory {
  king: string;
  puppeteer: string;
  gula: string;
  hydra: string;
  brasa: string;
  horava: string;
  cristalys: string;
  paginara: string;
  vitralia: string;
  ossalia: string;
  trincalia: string;
  umbravel: string;
  lumen: string;
}

export interface Foe {
  id: string;
  name: string;
  /** A cena da luta. */
  scene: string;
  /** Só aparece no livro quem já foi vencido. */
  isBeaten: (story: FoeStory) => boolean;
  /** O ponto da história logo antes da luta. */
  before: Partial<Record<keyof FoeStory, string>>;
  /** Quando a barra some no meio da luta, quem diz que acabou é a história. */
  isOver?: (story: FoeStory) => boolean;
}

const past = (value: string, ...steps: readonly string[]) => steps.includes(value);

/** Vésper, o Devorador e o Viajante não estão aqui. Zuzu não teve coragem de anotar. */
export const FOES: readonly Foe[] = [
  {
    id: 'rei',
    name: 'Rei Gosma',
    scene: 'King',
    isBeaten: ({ king }) => king === 'defeated',
    before: { king: 'met' },
  },
  {
    id: 'titereiro',
    name: 'Titereiro',
    scene: 'Theater',
    isBeaten: ({ puppeteer }) => puppeteer === 'defeated',
    before: { puppeteer: 'met' },
    isOver: ({ puppeteer }) => puppeteer === 'defeated',
  },
  {
    id: 'gula',
    name: 'Gula',
    scene: 'Banquet',
    isBeaten: ({ gula }) => past(gula, 'defeated', 'told'),
    before: { gula: 'met' },
  },
  {
    id: 'hidra',
    name: 'Hidra das Marés',
    scene: 'Hydra',
    isBeaten: ({ hydra }) => past(hydra, 'defeated', 'told'),
    before: { hydra: 'met' },
  },
  {
    id: 'escoria',
    name: 'Rei Escória',
    scene: 'Crater',
    isBeaten: ({ brasa }) => past(brasa, 'defeated', 'told'),
    before: { brasa: 'met' },
  },
  {
    id: 'mimica',
    name: 'Mímica',
    scene: 'Mimic',
    isBeaten: ({ horava }) => past(horava, 'unmasked', 'calm', 'told'),
    before: { horava: 'mimic' },
    // A barra some quando ela veste o rosto do guia, e a luta continua.
    isOver: ({ horava }) => horava === 'unmasked',
  },
  {
    id: 'meia-noite',
    name: 'A Meia-Noite',
    scene: 'Midnight',
    isBeaten: ({ horava }) => past(horava, 'calm', 'told'),
    before: { horava: 'unmasked' },
  },
  {
    id: 'reflexo',
    name: 'O Reflexo',
    scene: 'Mirror',
    isBeaten: ({ cristalys }) => past(cristalys, 'known', 'told'),
    before: { cristalys: 'mirror' },
  },
  {
    id: 'borracha',
    name: 'A Borracha',
    scene: 'Eraser',
    isBeaten: ({ paginara }) => paginara === 'told',
    before: { paginara: 'eraser' },
  },
  {
    id: 'relicario',
    name: 'Relicário',
    scene: 'Reliquary',
    isBeaten: ({ vitralia }) => vitralia === 'told',
    before: { vitralia: 'relicary' },
  },
  {
    id: 'morte',
    name: 'A Morte',
    scene: 'Reaper',
    isBeaten: ({ ossalia }) => past(ossalia, 'spared', 'told'),
    before: { ossalia: 'death' },
  },
  {
    id: 'generais',
    name: 'Os Dois Generais',
    scene: 'Generals',
    isBeaten: ({ trincalia }) => past(trincalia, 'tired', 'answered', 'told'),
    before: { trincalia: 'generals' },
  },
  {
    id: 'morvan',
    name: 'Morvan',
    scene: 'Ballroom',
    isBeaten: ({ umbravel }) => past(umbravel, 'falling', 'camp', 'told'),
    before: { umbravel: 'ball' },
  },
  {
    id: 'serafim',
    name: 'Serafim',
    scene: 'Seraph',
    isBeaten: ({ lumen }) => lumen === 'told',
    before: { lumen: 'seraph' },
  },
];

/** Quantas revanches diferentes abrem o portão da final. */
export const ROUNDS = 3;
export const winsOf = ({ best }: ArenaRecord) =>
  FOES.filter(({ id }) => best[`${id}:comum`] !== undefined).length;

/** O que o jogador mais faz numa luta. É o terceiro estilo dela. */
export const topHabit = ({ roll, swing, heavy }: ArenaRecord['notes']): Habit => {
  // Golpe comum sai muito mais vezes que os outros: cada um pesa pelo que custa.
  const weights = { roll: roll * 3, swing, heavy: heavy * 5 };
  return (['roll', 'swing', 'heavy'] as const).reduce((a, b) => (weights[b] > weights[a] ? b : a));
};

export const ZUZU = {
  name: 'Zuzu',
  title: 'Vice-campeã, noventa e nove vezes',
  health: 18000,
  xp: 1200,
  /** Em que parte da vida ela vira a página do caderno. */
  turnsAt: [0.68, 0.36] as readonly number[],
  guard: 0.65,
  exposed: 1.35,
  openMs: 2000,
  /** Cada página é mais rápida que a anterior. Furiosa, ela usa a última. */
  paces: [1, 1.08, 1.16, 1.3] as readonly number[],
  /** Sem tentar nada por este tempo, cair foi de propósito. */
  idleMs: 9000,
  damage: { slam: 50, ring: 38, dash: 46, counter: 58, heavy: 70 },
} as const;
