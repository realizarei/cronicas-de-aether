import type { Npc } from './types';

/** As falas acompanham o torneio, em dialogues/arena.ts. */
export const zuzu: Npc = { id: 'zuzu', name: 'Zuzu', x: 400, y: 214, talks: [] };
export const trombeta: Npc = { id: 'trombeta', name: 'Seu Trombeta', x: 246, y: 184, talks: [] };
export const marreta: Npc = { id: 'marreta', name: 'Marreta', x: 74, y: 240, talks: [] };
export const pancada: Npc = { id: 'pancada', name: 'Dona Pancada', x: 156, y: 242, talks: [] };

export const arenaNpcs: readonly Npc[] = [zuzu, trombeta, marreta, pancada];
