import type { Npc } from './types';

/** A Bibliotecária-Mor. */
export const virgula: Npc = { id: 'virgula', name: 'Vírgula', x: 236, y: 178, talks: [] };

/** Os personagens que os autores largaram em Rascunho. */
export const sirSemFim: Npc = { id: 'sir-sem-fim', name: 'Sir Sem-Fim', x: 276, y: 420, talks: [] };
export const princesa: Npc = { id: 'princesa', name: 'Princesa', x: 690, y: 396, talks: [] };
export const figurante: Npc = {
  id: 'figurante',
  name: 'Homem Que Passa',
  x: 392,
  y: 500,
  talks: [],
};

export const paginaraNpcs: readonly Npc[] = [virgula, sirSemFim, princesa, figurante];
