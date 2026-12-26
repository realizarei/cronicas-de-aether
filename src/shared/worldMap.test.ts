import { describe, expect, it } from 'vitest';
import { WAITERS } from '@/content/dialogues/notebook';
import { isMapPerfect, isWindowLit, PLACES } from '@/content/worldMap';
import { progressStore } from './stores/progressStore';

const start = progressStore.getInitialState();
const placeOf = (id: string) => {
  const place = PLACES.find((one) => one.id === id);
  if (!place) throw new Error(id);
  return place;
};

describe('o mapa da Naya', () => {
  it('começa só com Aurora', () => {
    expect(PLACES.filter(({ isKnown }) => isKnown(start)).map(({ id }) => id)).toEqual(['aurora']);
  });

  it('acende a janela de quem espera, e apaga quando o herói volta', () => {
    const aurora = placeOf('aurora');
    expect(isWindowLit(aurora, start)).toBe(false);
    const waiting = { ...start, promised: ['duda'] };
    expect(isWindowLit(aurora, waiting)).toBe(true);
    expect(isWindowLit(aurora, { ...waiting, kept: ['duda'] })).toBe(false);
    expect(isWindowLit(aurora, { ...start, promised: ['bram'], gone: ['bram'] })).toBe(false);
    expect(isWindowLit(aurora, { ...waiting, kept: ['duda'], finale: 'peace' })).toBe(true);
  });

  it('todo mundo que espera no caderno tem um lugar no mapa', () => {
    const placed = PLACES.flatMap(({ waiters }) => waiters ?? []);
    expect([...placed].sort()).toEqual(Object.keys(WAITERS).sort());
  });

  it('toda área do jogo tem lugar no mapa, menos sonhos e cenas do fim', () => {
    const nowhere = ['Pesadelo', 'Soníria', 'Fogueira', 'A última porta', 'Aquele dia'];
    const sources = {
      ...import.meta.glob('../content/maps/*.ts', {
        eager: true,
        query: '?raw',
        import: 'default',
      }),
      ...import.meta.glob('../game/scenes/*.ts', { eager: true, query: '?raw', import: 'default' }),
    } as Record<string, string>;
    const names = Object.values(sources).flatMap((code) =>
      [...code.matchAll(/name: '([^']+)',\s*width/g)].map(([, name]) => name ?? ''),
    );
    const placed = new Set([...PLACES.flatMap(({ areas }) => areas), ...nowhere]);
    expect(names.length).toBeGreaterThan(40);
    expect(names.filter((name) => !placed.has(name))).toEqual([]);
  });

  it('fica perfeito demais só enquanto a outra está no lugar dela', () => {
    expect(isMapPerfect(start)).toBe(false);
    expect(isMapPerfect({ ...start, naya: 'found' })).toBe(true);
    expect(isMapPerfect({ ...start, naya: 'saved' })).toBe(false);
  });
});
