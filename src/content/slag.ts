import type { LastingEffect } from '../core/combat/types';

export type PieceId = 'escudo' | 'lanca' | 'elmo' | 'peito' | 'manopla';

/** O Rei Escória, vestido com tudo o que perdeu o dono. */
export const SLAG = {
  name: 'Rei Escória',
  title: 'O que veste quem não voltou',
  health: 11000,
  xp: 620,
  /** Parte da vida em que a lava sobe, e em que acaba a armadura. */
  floodAt: 0.56,
  bareAt: 0.18,
  /** Dano acumulado que arranca uma peça, e a folga entre uma e outra. */
  ripAt: 620,
  ripEveryMs: 2600,
  /** Quanto a peça fica no chão até ele puxar de volta. */
  groundMs: 6500,
  /** As que voltam depois da lava voltam maiores. */
  grown: 1.4,
  /** Cada peça de proteção vestida corta isto do dano. */
  plate: 0.22,
  damage: { smash: 66, thrust: 58, charge: 62, glob: 30, burn: 20, dash: 44 },
  /** Parte da vida cheia que a lava leva de quem cai nela. */
  lava: 0.15,
  heldMs: 3300,
} as const;

const RUNE = { look: 'runa', speed: 300, range: 320, radius: 9, homing: true } as const;

/** O que cada peça faz por quem pega primeiro. */
export const PIECES: Record<PieceId, { name: string; text: string; effect: LastingEffect }> = {
  escudo: {
    name: 'Escudo',
    text: 'Segura três golpes.',
    effect: { kind: 'ward', blocks: 3, seconds: 16, color: 0xffd66a },
  },
  lanca: {
    name: 'Lança',
    text: 'Alcança de longe, sozinha.',
    effect: { kind: 'hunt', shot: RUNE, seconds: 11, every: 0.5, damage: 0.7 },
  },
  elmo: {
    name: 'Elmo',
    text: 'Aguenta um golpe.',
    effect: { kind: 'ward', blocks: 1, seconds: 45, color: 0xb4adc4 },
  },
  peito: {
    name: 'Peitoral',
    text: 'Segura dois golpes.',
    effect: { kind: 'ward', blocks: 2, seconds: 24, color: 0xe8a070 },
  },
  manopla: {
    name: 'Manopla',
    text: 'Você bate muito mais forte.',
    effect: { kind: 'power', factor: 1.6, haste: 1.1, seconds: 12, color: 0xf4702c },
  },
};
