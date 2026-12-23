import { describe, expect, it } from 'vitest';
import { DECKS, MARAVEU } from '@/content/maps/maraveu';
import { BARRIERS, REEF, REEF_ENEMIES, SLABS } from '@/content/maps/reef';
import { maraveuNpcs } from '@/content/npcs/maraveu';
import type { Point } from '@/core/movement/ellipse';
import { isDryOnReef, isOnDeck, resolveMaraveuCollision, resolveReefCollision } from './seaLayout';

/** Desce em linha reta, desviando, e diz até onde dá para chegar. */
function deepest(isHigh: boolean, from: number): number {
  let at: Point = { x: 380, y: from };
  for (let i = 0; i < 900; i++) at = resolveReefCollision({ x: at.x, y: at.y + 3 }, isHigh);
  return at.y;
}

describe('recife das marés', () => {
  it('nenhuma maré sozinha leva até a cidade', () => {
    const [coral, current] = BARRIERS;
    if (!coral || !current) throw new Error('faltam barreiras');
    expect(deepest(false, REEF.spawn.y)).toBeLessThan(coral.y);
    const high = deepest(true, REEF.spawn.y);
    expect(high).toBeGreaterThan(coral.y);
    expect(high).toBeLessThan(current.y);
  });

  it('trocando de maré, cada barreira se abre', () => {
    let y = REEF.spawn.y;
    for (const { kind } of BARRIERS) y = deepest(kind === 'coral', y);
    expect(deepest(false, y)).toBeGreaterThan(REEF.exitY);
  });

  it('a praia e as lajes ficam secas, e os bichos, na água', () => {
    expect(isDryOnReef(REEF.spawn)).toBe(true);
    for (const slab of SLABS) expect(isDryOnReef(slab)).toBe(true);
    for (const spot of REEF_ENEMIES) expect(isDryOnReef(spot)).toBe(false);
  });
});

describe('maravéu', () => {
  it('todo morador fica num convés, menos quem é de água', () => {
    for (const npc of maraveuNpcs) if (npc.id !== 'bolha') expect(isOnDeck(npc)).toBe(true);
  });

  it('dá para sair de cada convés', () => {
    for (const { left, right, bottom } of DECKS) {
      const at = { x: (left + right) / 2 + 60, y: bottom + 14 };
      const { x, y } = resolveMaraveuCollision(at);
      expect(Math.hypot(x - at.x, y - at.y)).toBeLessThan(1);
    }
    expect(MARAVEU.spawn.y).toBeGreaterThan(MARAVEU.exitY);
  });
});
