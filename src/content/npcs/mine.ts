import type { Npc } from './types';

/** Dorna, que desce junto. As falas ficam em dialogues/mine.ts. */
export const mineDorna: Npc = { id: 'dorna', name: 'Mestra Dorna', x: 432, y: 200, talks: [] };
/** Vésper depois do duelo: o corte fica até o fim do jogo. */
export const scarredVesper: Npc = { id: 'vesper-marcada', name: 'Vésper', x: 0, y: 0, talks: [] };
export const vesper: Npc = { id: 'vesper', name: 'Vésper', x: 0, y: 0, talks: [] };
