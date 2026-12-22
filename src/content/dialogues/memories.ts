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

/** O que o herói diz antes de toda lembrança, logo antes de desmaiar. */
export const faintLines = ['Ah... minha cabeça dói...', 'Acho que eu vou...'] as const;

export interface Awakening {
  /** Quem está em volta quando ele acorda, pelo id do morador, e o que diz. */
  helpers: readonly { id: string; text: string }[];
  /** A resposta do herói. */
  reply: readonly string[];
}

/** Como o herói acorda de cada lembrança. A abertura fica de fora: nela ele ainda nem existe. */
export const awakenings: Partial<Record<MemoryId, Awakening>> = {
  hunger: {
    helpers: [
      { id: 'tico', text: 'Abriu os olhos! {nome}! Está me ouvindo? Quantos dedos tem aqui?' },
      { id: 'ysolde', text: 'Devagar. Você caiu de repente, sem ninguém encostar. Está tudo bem?' },
      { id: 'olma', text: 'Isso não é doença, minha rainha. Isso é saudade.' },
    ],
    reply: [
      'Eu vi alguém... segurando uma luz. Não queria soltar.',
      'Parecia uma lembrança. Mas não é minha. Ou é?',
    ],
  },
};
