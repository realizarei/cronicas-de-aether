export type HeadKind = 'stone' | 'water' | 'abyss';
export type HydraMove =
  'slam' | 'slam-late' | 'burrow' | 'rocks' | 'lunge' | 'lunge-late' | 'ring' | 'whirl';

/** A Hidra das Marés: três cabeças, e cada maré acorda uma. */
export const HYDRA = {
  name: 'Hidra das Marés',
  title: 'A que bebe o mar',
  /** Vida de cada cabeça. A barra mostra a soma. */
  parts: { stone: 2300, water: 2300, abyss: 3400 } as Record<HeadKind, number>,
  /** A cabeça volta para o buraco com esta parte da vida. */
  retreatAt: 0.5,
  /** Quanto passa quando ela está alerta, e quanto entra na brecha. */
  guarded: 0.4,
  open: 1.25,
  damage: { slam: 62, burrow: 56, rock: 34, lunge: 54, bubble: 26, snap: 66 },
  /** Parte da vida cheia que a onda leva de quem ficou de fora. */
  flood: 0.5,
  xp: 520,
} as const;

/** Sequências de cada cabeça. A mesma nunca sai duas vezes seguidas. */
export const HYDRA_COMBOS: Record<HeadKind, readonly (readonly HydraMove[])[]> = {
  stone: [
    ['slam', 'slam-late'],
    ['burrow', 'slam'],
    ['rocks', 'burrow'],
    ['slam', 'slam', 'slam-late'],
  ],
  water: [['lunge', 'lunge'], ['ring', 'lunge-late'], ['whirl'], ['lunge', 'lunge', 'lunge-late']],
  abyss: [
    ['slam', 'ring', 'slam-late'],
    ['ring', 'slam', 'slam'],
    ['slam', 'slam-late', 'slam'],
  ],
};
