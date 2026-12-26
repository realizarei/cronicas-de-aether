/** Os momentos em que o jogador controla alguma coisa enorme, e o jogo não diz o quê. */
export const INTERLUDES = ['flor', 'porta', 'crianca', 'letras', 'piada'] as const;
export type InterludeId = (typeof INTERLUDES)[number];

/** O que o jogador fez em cada um. O final lembra de tudo. */
export interface Beast {
  seen: readonly InterludeId[];
  /** Flores esmagadas, de 0 a 3. */
  flores: number;
  /** Segundos sentado na porta. */
  porta: number;
  /** Vezes em que ele tentou ir embora, e a tecla não respondeu. */
  voltas: number;
  /** Se ficou parado até o fim da piada. */
  piada: boolean;
}
export const NO_BEAST: Beast = { seen: [], flores: 0, porta: 0, voltas: 0, piada: false };

export const interludeLabels = {
  take: 'pegar',
  leave: 'deixar',
  sit: 'sentar',
  stand: 'levantar',
  go: 'ir embora',
  more: 'Só mais um pouco',
  write: 'segure para riscar',
  walk: 'segure para andar',
};

/** De dentro do peito, bem baixinho. Só continua para quem para de andar. */
export const joke: readonly string[] = [
  'Ei. Tem alguém aí fora?',
  'Tá. Então escuta. Sabe por que o Cláudio nunca perdeu uma corrida?',
  'Porque ninguém nunca viu ele chegar.',
  '...É que ele é uma pedra.',
  'Tá. Da primeira vez teve mais graça.',
];

/** O que aparece por cima de cada momento, na hora em que ele se vira. Tudo com os números deste jogador. */
export function revealText(id: InterludeId, beast: Beast, sentence: string): readonly string[] {
  const { flores, porta, voltas, piada } = beast;
  if (id === 'flor')
    return [
      'Três flores.',
      flores >= 3
        ? 'Eu quebrei as três. Eu só queria segurar uma.'
        : flores === 0
          ? 'Você não encostou em nenhuma. Obrigado.'
          : `Eu quebrei ${flores === 1 ? 'uma' : 'duas'}. ${flores === 1 ? 'Duas ficaram' : 'Uma ficou'}, porque você parou.`,
    ];
  if (id === 'porta')
    return [
      `Você sentou comigo por ${porta <= 1 ? 'um segundo' : `${porta} segundos`}.`,
      'Era a padaria. O forno ficava do outro lado dessa porta.',
    ];
  if (id === 'crianca')
    return voltas > 0
      ? [
          `Você tentou ir embora ${voltas === 1 ? 'uma vez' : `${voltas} vezes`}.`,
          'Eu também tentei. A outra tecla é a única que me obedece.',
        ]
      : ['Você nem tentou ir embora.', 'Eu também parei de tentar.'];
  if (id === 'letras') return [`“${sentence}”`, 'A frase era sua. A mão era minha.'];
  return piada
    ? ['Você parou para ouvir a piada.', 'Eu parava todas as noites.']
    : ['Você não parou para ouvir a piada.', 'Era sobre o Cláudio.'];
}

export const revealLines = {
  before: 'Você já esteve aqui dentro. Lembra?',
  after: ['A mão era minha.', 'Quem mexia era você.'],
};
