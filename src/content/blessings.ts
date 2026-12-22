import type { Choice } from '../core/character/types';
import type { CombatBonus } from '../core/combat/stats';

export interface Blessing extends Choice {
  /** Cor da luz que passa a acompanhar o jogador. */
  color: number;
  /** Multiplicador da velocidade de andar. */
  moveSpeed?: number;
  combat?: CombatBonus;
}

/** Cada id tem um símbolo em tools/art/blessings.mjs, na mesma ordem dos quadros. */
export const blessings: readonly Blessing[] = [
  {
    id: 'coracao-de-carvalho',
    name: 'Coração de Carvalho',
    description: 'Raízes que não deixam você cair.',
    effect: '+40 de vida máxima',
    color: 0x8fce52,
    combat: { maxHealth: 40 },
  },
  {
    id: 'lamina-faminta',
    name: 'Lâmina Faminta',
    description: 'O que ela tira dos outros, devolve a você.',
    effect: 'Cura 6% do dano causado',
    color: 0xff6a6a,
    combat: { lifesteal: 0.06 },
  },
  {
    id: 'passo-do-vento',
    name: 'Passo do Vento',
    description: 'O chão mal percebe que você passou.',
    effect: '+15% de velocidade',
    color: 0xb8ffd0,
    moveSpeed: 1.15,
  },
  {
    id: 'olho-do-falcao',
    name: 'Olho do Falcão',
    description: 'Você vê a brecha antes de ela existir.',
    effect: '+12% de chance de crítico',
    color: 0xffc861,
    combat: { criticalChance: 0.12 },
  },
  {
    id: 'fonte-arcana',
    name: 'Fonte Arcana',
    description: 'Uma nascente que nunca seca.',
    effect: 'Mana volta 2x mais rápido',
    color: 0x7fa8ff,
    combat: { manaRegen: 2 },
  },
  {
    id: 'pele-de-pedra',
    name: 'Pele de Pedra',
    description: 'Que batam. Vão se cansar primeiro.',
    effect: '-15% de dano recebido',
    color: 0xc9c2e6,
    combat: { damageTaken: 0.85 },
  },
];
