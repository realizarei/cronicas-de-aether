import type { Npc } from './types';

/** As falas de Ígnea e da sineira acompanham a história, em dialogues/chapterSix.ts. */
export const ignea: Npc = { id: 'ignea', name: 'Forjamestra Ígnea', x: 552, y: 336, talks: [] };
export const cinira: Npc = { id: 'cinira', name: 'Sineira Cinira', x: 926, y: 556, talks: [] };
export const brasaNpcs: readonly Npc[] = [
  ignea,
  cinira,
  { id: 'fole', name: 'Seu Fole', x: 452, y: 590, talks: [] },
  { id: 'fagulha', name: 'Dona Fagulha', x: 706, y: 672, talks: [] },
  { id: 'faisquinha', name: 'Tição', x: 612, y: 600, talks: [] },
];
