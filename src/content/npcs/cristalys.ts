import type { Npc } from './types';

/** As falas acompanham a história, em dialogues/chapterNine.ts. */
export const brunna: Npc = { id: 'brunna', name: 'Jarl Brunna', x: 614, y: 606, talks: [] };
export const cristalysNpcs: readonly Npc[] = [
  brunna,
  { id: 'neva', name: 'Vó Neva', x: 474, y: 372, talks: [] },
  { id: 'floco', name: 'Floco', x: 688, y: 392, talks: [] },
  { id: 'geada', name: 'Mestre Geada', x: 852, y: 390, talks: [] },
];
/** Sem a armadura. */
export const teo: Npc = { id: 'teo', name: 'Téo', x: 0, y: 0, talks: [] };
/** De quando a Mímica usava o rosto dela, sobraram os desenhos na parede. */
export const trueNaya: Npc = { id: 'naya', name: 'Naya', x: 0, y: 0, talks: [] };
