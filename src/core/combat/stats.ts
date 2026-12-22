import type { Attribute, CharacterOption } from '../character/types';

export interface CombatStats {
  maxHealth: number;
  maxMana: number;
  /** Mana por segundo. */
  manaRegen: number;
  power: number;
  /** Chance de crítico, de 0 a 1. */
  criticalChance: number;
  /** Multiplicador da velocidade de ataque. */
  haste: number;
  /** Parte do dano que chega à vida. */
  damageTaken: number;
  /** Parte do dano causado que volta como vida. */
  lifesteal: number;
}

/** Ajustes vindos da bênção. */
export interface CombatBonus {
  maxHealth?: number;
  manaRegen?: number;
  criticalChance?: number;
  damageTaken?: number;
  lifesteal?: number;
}

const BASE_ATTRIBUTE = 5;

export function attributeValue(
  attribute: Attribute,
  origins: readonly (CharacterOption | null)[],
): number {
  return origins.reduce(
    (total, origin) => total + (origin?.attribute === attribute ? origin.bonus : 0),
    BASE_ATTRIBUTE,
  );
}

/** Calcula os números de combate a partir de raça e classe, nível, atributo da classe e bênção. */
export function combatStats(
  origins: readonly (CharacterOption | null)[],
  level: number,
  scaling: Attribute,
  bonus: CombatBonus = {},
): CombatStats {
  const value = (attribute: Attribute) => attributeValue(attribute, origins);
  return {
    maxHealth: 80 + value('Vitalidade') * 9 + level * 6 + (bonus.maxHealth ?? 0),
    maxMana: 40 + value('Inteligência') * 4,
    manaRegen: 4 * (bonus.manaRegen ?? 1),
    power: 8 + value(scaling) * 1.2 + level * 2,
    criticalChance: 0.05 + value('Sorte') * 0.006 + (bonus.criticalChance ?? 0),
    haste: 1 + (value('Agilidade') - BASE_ATTRIBUTE) * 0.025,
    damageTaken: (1 - value('Defesa') * 0.015) * (bonus.damageTaken ?? 1),
    lifesteal: bonus.lifesteal ?? 0,
  };
}
