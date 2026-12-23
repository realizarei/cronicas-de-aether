import type { Choice } from '../core/character/types';

/** Quem a Deusa manda junto. Era só até o primeiro chefe. */
export interface GuideKind extends Choice {
  /** Voa em vez de andar. */
  flies: boolean;
}

/** Cada id tem um desenho em tools/art/guides.mjs, na mesma ordem das linhas. */
export const guides: readonly GuideKind[] = [
  {
    id: 'dragao',
    name: 'Faísca, o dragãozinho',
    description: 'Ainda não cospe fogo. Mas espirra umas brasas.',
    effect: 'Conhece todos os caminhos. Quase',
    flies: true,
  },
  {
    id: 'gato',
    name: 'Nino, o gato',
    description: 'Finge que não liga. Não tira o olho de você.',
    effect: 'Conhece todos os caminhos. Quase',
    flies: false,
  },
  {
    id: 'coruja',
    name: 'Lua, a coruja',
    description: 'Sabe quase tudo. O resto, ela inventa bem.',
    effect: 'Conhece todos os caminhos. Quase',
    flies: true,
  },
  {
    id: 'raposa',
    name: 'Canela, a raposa',
    description: 'Conhece todo atalho. Inclusive os que não existem.',
    effect: 'Conhece todos os caminhos. Quase',
    flies: false,
  },
];

export const guideFrame = { size: 32, columns: 4 };
export const guideName = ({ name }: GuideKind) => name.split(',')[0] ?? name;
