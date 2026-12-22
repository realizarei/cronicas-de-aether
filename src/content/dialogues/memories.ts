/** Vozes de quem ainda não tem nome na tela. */
export const TRAVELER = 'Viajante';
export const GIRL = 'Menina';

/**
 * As lembranças do Viajante. A história dele volta aos poucos, uma por vez, e o herói só entende
 * de quem são na última batalha.
 */
export type MemoryId = 'farewell' | 'hunger' | 'gate';

export const memoryLines = {
  /** A abertura do jogo: ele parte e promete voltar. */
  farewell: {
    when: 'Cem anos atrás',
    wait: 'Espera!',
    question: 'Você volta?',
    always: 'Eu sempre volto.',
    promise: 'Promete?',
    promised: 'Prometo. Guarda um pedaço de bolo para mim.',
  },
  /** Depois da árvore-mãe: a primeira vez que ele não quis soltar a luz. */
  hunger: { more: 'Só mais um pouco...' },
  /** Na metade do jogo: a porta onde tudo termina. Corta antes de ela abrir. */
  gate: { here: 'É aqui.' },
} as const;

/** O que o herói sente ao voltar de cada lembrança. */
export const afterMemory: Partial<Record<MemoryId, readonly string[]>> = {
  hunger: [
    'Você abre os olhos. Os braços ainda estão apertados contra o peito.',
    'Não foi um sonho. Era uma lembrança. Mas de quem?',
  ],
};
