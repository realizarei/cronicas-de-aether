import { describe, expect, it } from 'vitest';
import { FOES, NO_ARENA, ROUNDS, topHabit, winsOf } from '@/content/arena';
import { BOSS_WEIGHTS } from '@/content/bosses';
import { travel } from '@/content/dialogues/chapterTen';
import { SAVE_AREAS } from './save';
import { progressStore } from './stores/progressStore';

const start = progressStore.getInitialState();

describe('Arenária', () => {
  it('o livro começa vazio, e voltar ao ponto da luta desfaz a vitória', () => {
    for (const { id, isBeaten, before, scene } of FOES) {
      expect(isBeaten(start), id).toBe(false);
      expect(isBeaten({ ...start, ...before }), id).toBe(false);
      expect(BOSS_WEIGHTS[scene], id).toBeDefined();
      expect(SAVE_AREAS as readonly string[]).toContain(scene);
    }
  });

  it('quem troca de forma só cai quando a história diz', () => {
    const { isOver } = FOES.find(({ id }) => id === 'mimica') ?? {};
    expect(isOver?.({ ...start, horava: 'mimic' })).toBe(false);
    expect(isOver?.({ ...start, horava: 'unmasked' })).toBe(true);
  });

  it('três chefes diferentes abrem a final, e repetir o mesmo não conta', () => {
    const best = { 'rei:comum': 40, 'rei:furia': 50, 'gula:comum': 60 };
    expect(winsOf({ ...NO_ARENA, best })).toBe(2);
    expect(winsOf({ ...NO_ARENA, best: { ...best, 'hidra:comum': 9 } })).toBe(ROUNDS);
  });

  it('Zuzu estuda o que o jogador mais faz', () => {
    expect(topHabit({ roll: 60, swing: 90, heavy: 2 })).toBe('roll');
    expect(topHabit({ roll: 5, swing: 200, heavy: 4 })).toBe('swing');
    expect(topHabit({ roll: 5, swing: 60, heavy: 30 })).toBe('heavy');
  });

  it('dá para chegar lá dormindo', () => {
    expect(travel.places.some(({ scene }) => scene === 'Arena')).toBe(true);
  });
});
