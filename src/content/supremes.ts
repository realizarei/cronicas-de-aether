import type { SkillEffect } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';

export const SUPREME_MS = 40000;

export interface Supreme {
  name: string;
  text: string;
  cooldownMs: number;
  /** Os golpes saem um atrás do outro, com este intervalo. */
  everyMs: number;
  effects: readonly SkillEffect[];
  /** Quanto cada um cai longe do ponto mirado. */
  scatter: readonly Point[];
}

const arrow = (damage: number): SkillEffect => ({
  kind: 'burst',
  look: 'flechas',
  at: 'cursor',
  damage,
  knockback: 20,
});

/** Prêmio de Trincália: o jogador escolhe um dos dois. */
export const supremes: Partial<Record<'' | 'lira' | 'dorso', Supreme>> = {
  lira: {
    name: 'Céu de Lira',
    text: 'Seis chuvas de flechas em volta de onde você mira.',
    cooldownMs: SUPREME_MS,
    everyMs: 170,
    effects: [arrow(2.6), arrow(2.2), arrow(2.2), arrow(2.2), arrow(2.2), arrow(4)],
    scatter: [
      { x: 0, y: 0 },
      { x: -38, y: -14 },
      { x: 36, y: 12 },
      { x: -14, y: 26 },
      { x: 20, y: -28 },
      { x: 0, y: 0 },
    ],
  },
  dorso: {
    name: 'Queda de Dorso',
    text: 'Três abalos em volta de você. Quem estiver perto para de se mexer.',
    cooldownMs: SUPREME_MS,
    everyMs: 260,
    effects: [
      { kind: 'burst', look: 'terremoto', at: 'self', damage: 4, stun: 1.2, knockback: 60 },
      { kind: 'burst', look: 'martelo', at: 'self', damage: 4.5, stun: 1.2, knockback: 60 },
      { kind: 'burst', look: 'terremoto', at: 'self', damage: 8, stun: 3, knockback: 200 },
    ],
    scatter: [],
  },
};
