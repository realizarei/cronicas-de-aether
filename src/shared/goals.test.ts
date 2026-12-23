import { describe, expect, it } from 'vitest';
import { goalOf } from './goals';
import { type ProgressState, progressStore } from './stores/progressStore';

const at = (change: Partial<ProgressState>) =>
  goalOf({ ...progressStore.getInitialState(), prologue: 'done', king: 'defeated', ...change });
const DESERT = { raizalta: 'saved', song: 'told', mother: 'farewell' } as const;

describe('marcador de objetivo', () => {
  it('de manhã leva ao treino, e na festa, ao bolo', () => {
    const start = progressStore.getInitialState();
    expect(goalOf(start)).toEqual({ scene: 'Village', who: 'ivo' });
    expect(goalOf({ ...start, prologue: 'fight' })).toBeNull();
    expect(goalOf({ ...start, prologue: 'party' })).toEqual({ scene: 'Village', who: 'maelis' });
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
    const sea = { ...lake, oasis: 'finished', gula: 'told', caravan: 'finished' } as const;
    expect(at({ ...sea, azhar: 'told' })?.who).toBe('naya');
    expect(at({ ...sea, azhar: 'told', maraveu: 'prayed' })?.who).toBe('marina');
    const reef = { ...sea, azhar: 'told', maraveu: 'finished' } as const;
    expect(at(reef)?.scene).toBe('Maraveu');
    expect(at({ ...reef, coral: 'arrived' })?.who).toBe('madreperola');
    expect(at({ ...reef, coral: 'told' })).toEqual({ scene: 'Maraveu', who: 'marina' });
    expect(at({ ...reef, coral: 'told', hydra: 'told' })).toBeNull();
  });
});
