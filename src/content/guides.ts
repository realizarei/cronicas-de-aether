import type { Choice } from '../core/character/types';

/** Bichinho que a deusa manda junto até o primeiro chefe. */
export interface GuideKind extends Choice {
  /** Voa em vez de andar. */
  flies: boolean;
  /** O que ele diz ao ir embora, do jeito dele. */
  goodbye: string;
}

/** Cada id tem um desenho em tools/art/guides.mjs, na mesma ordem das linhas. */
export const guides: readonly GuideKind[] = [
  {
    id: 'dragao',
    name: 'Faísca, o dragãozinho',
    description: 'Ainda não cospe fogo. Mas espirra umas brasas.',
    effect: 'Mostra o caminho até o primeiro chefe',
    flies: true,
    goodbye: 'Quando eu for um dragão enorme, venho te buscar para voar. Promessa de dragão!',
  },
  {
    id: 'gato',
    name: 'Nino, o gato',
    description: 'Finge que não liga. Não tira o olho de você.',
    effect: 'Mostra o caminho até o primeiro chefe',
    flies: false,
    goodbye: 'Não estou triste. Entrou pelo no meu olho. É meu, inclusive.',
  },
  {
    id: 'coruja',
    name: 'Lua, a coruja',
    description: 'Sabe quase tudo. O resto, ela inventa bem.',
    effect: 'Mostra o caminho até o primeiro chefe',
    flies: true,
    goodbye: 'Anote esta, é a mais importante: quem tem saudade nunca está sozinho.',
  },
  {
    id: 'raposa',
    name: 'Canela, a raposa',
    description: 'Conhece todo atalho. Inclusive os que não existem.',
    effect: 'Mostra o caminho até o primeiro chefe',
    flies: false,
    goodbye: 'Se ouvir um barulhinho na mata, pode ser eu. Ou pode ser gosma. Olha antes!',
  },
];

export const guideFrame = { size: 32, columns: 4 };
export const guideName = ({ name }: GuideKind) => name.split(',')[0] ?? name;
