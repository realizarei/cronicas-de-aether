import { describe, expect, it } from 'vitest';
import { goalOf } from './goals';
import { type ProgressState, progressStore } from './stores/progressStore';

const at = (change: Partial<ProgressState>) =>
  goalOf({ ...progressStore.getInitialState(), training: 'finished', king: 'defeated', ...change });
const DESERT = { raizalta: 'saved', song: 'told', mother: 'farewell' } as const;

describe('marcador de objetivo', () => {
  it('começa no Mestre Ivo', () => {
    expect(goalOf(progressStore.getInitialState())).toEqual({ scene: 'Village', who: 'ivo' });
  });

  it('acompanha Raizalta', () => {
    expect(at({ raizalta: 'heard' })?.label).toBe('Rezar para Mirwen');
    expect(at({ raizalta: 'descending', puppeteer: 'defeated' })?.who).toBe('ysolde');
    expect(at({ raizalta: 'saved', song: 'searching', verses: ['lume'] })?.who).toBe('joca');
  });

  it('acompanha o deserto até Azhar', () => {
    expect(at({ ...DESERT, ambarra: 'finished', mine: 'open' })?.scene).toBe('Ambarra');
    const lake = { ...DESERT, ambarra: 'finished', mine: 'told' } as const;
    expect(at({ ...lake, oasis: 'asked', treasures: ['sino'] })).toBeNull();
    expect(at({ ...lake, oasis: 'finished', gula: 'told', caravan: 'arrived' })?.who).toBe(
      'jasmim',
    );
    expect(
      at({ ...lake, oasis: 'finished', gula: 'told', caravan: 'finished', azhar: 'told' }),
    ).toBeNull();
  });
});
