import { describe, expect, it } from 'vitest';
import type { CharacterOption } from '../character/types';
import { angleBetween, isInArc, rollDamage } from './damage';
import { gainXp, xpToNext } from './level';
import { combatStats } from './stats';

const option = (attribute: CharacterOption['attribute'], bonus: number): CharacterOption => ({
  id: 'teste',
  name: 'Teste',
  description: '',
  attribute,
  bonus,
});

describe('combatStats', () => {
  it('soma os bônus de raça e classe no poder', () => {
    const plain = combatStats([null, null], 1, 'Força');
    const strong = combatStats([option('Força', 5), option('Força', 4)], 1, 'Força');
    expect(strong.power - plain.power).toBeCloseTo(9 * 1.2);
  });

  it('aplica a bênção', () => {
    const plain = combatStats([], 1, 'Força');
    expect(combatStats([], 1, 'Força', { maxHealth: 40 }).maxHealth).toBe(plain.maxHealth + 40);
    expect(combatStats([], 1, 'Força', { damageTaken: 0.85 }).damageTaken).toBeCloseTo(
      plain.damageTaken * 0.85,
    );
  });
});

describe('rollDamage', () => {
  const stats = { power: 20, criticalChance: 0.1 };

  it('fica no valor médio no meio do sorteio', () => {
    expect(rollDamage(stats, 1.5, () => 0.5)).toEqual({ damage: 30, critical: false });
  });

  it('multiplica o crítico', () => {
    const rolls = [0.05, 0.5];
    expect(rollDamage(stats, 1, () => rolls.shift() ?? 0)).toEqual({ damage: 36, critical: true });
  });
});

describe('isInArc', () => {
  const swing = { origin: { x: 0, y: 0 }, angle: 0, arc: 90, reach: 30 };

  it('acerta na frente e erra atrás ou longe', () => {
    expect(isInArc({ x: 25, y: 0 }, 5, swing)).toBe(true);
    expect(isInArc({ x: -25, y: 0 }, 5, swing)).toBe(false);
    expect(isInArc({ x: 40, y: 0 }, 5, swing)).toBe(false);
  });

  it('funciona na virada de 180 graus', () => {
    expect(isInArc({ x: -20, y: -3 }, 2, { ...swing, angle: Math.PI })).toBe(true);
    expect(angleBetween(Math.PI * 0.95, -Math.PI * 0.95)).toBeCloseTo(-Math.PI * 0.1);
  });
});

describe('gainXp', () => {
  it('guarda o que sobra e pode subir mais de um nível', () => {
    const enough = xpToNext(1) + xpToNext(2) + 3;
    expect(gainXp({ level: 1, xp: 0 }, enough)).toEqual({ level: 3, xp: 3 });
  });
});
