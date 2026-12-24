import type { Npc } from './types';

/** As falas acompanham a história, em dialogues/chapterFourteen.ts. */
export const nico: Npc = { id: 'nico', name: 'Cabo Nico', x: 292, y: 206, talks: [] };
export const rita: Npc = { id: 'rita', name: 'Rita', x: 520, y: 196, talks: [] };
export const zeca: Npc = { id: 'zeca', name: 'Zeca', x: 280, y: 432, talks: [] };
export const amaro: Npc = { id: 'amaro', name: 'Amaro', x: 548, y: 462, talks: [] };
export const ema: Npc = { id: 'ema', name: 'Ema', x: 400, y: 300, talks: [] };
/** Só o retrato: na luta, os dois são desenhados bem maiores. */
export const lira: Npc = { id: 'lira', name: 'General Lira', x: 0, y: 0, talks: [] };
export const dorso: Npc = { id: 'dorso', name: 'General Dorso', x: 0, y: 0, talks: [] };

export const trincaliaNpcs: readonly Npc[] = [nico, rita, zeca, amaro, ema, lira, dorso];
