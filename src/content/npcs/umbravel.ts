import type { Npc } from './types';

/** Só o retrato: na luta, ele é desenhado bem maior. */
export const morvan: Npc = { id: 'morvan', name: 'Morvan', x: 0, y: 0, talks: [] };
/** Os convidados do baile. Ninguém nunca viu o rosto deles. */
export const guests: readonly Npc[] = ['vinho', 'cinza', 'noite'].map((color) => ({
  id: `convidado-${color}`,
  name: 'Convidado',
  x: 0,
  y: 0,
  talks: [],
}));

export const umbravelNpcs: readonly Npc[] = [morvan, ...guests];
