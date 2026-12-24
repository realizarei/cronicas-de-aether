import { describe, expect, it } from 'vitest';
import { reckoningLines, restoreOne, stillWaiting } from './reckon';

const story = { promised: [] as string[], kept: [] as string[], gone: [] as string[], cravings: 0 };
const text = (change: Partial<typeof story>) =>
  reckoningLines({ ...story, ...change })
    .map((line) => line.text)
    .join(' ');

describe('a cobrança do Viajante', () => {
  it('diz só quem ficou esperando de verdade', () => {
    const change = {
      promised: ['duda', 'samir', 'bram', 'vesper'],
      kept: ['samir'],
      gone: ['bram'],
    };
    expect(stillWaiting({ ...story, ...change })).toEqual(['duda']);
    expect(text(change)).toContain('cadeira');
    expect(text(change)).not.toContain('chá');
  });

  it('quem cumpriu tudo ouve outra pergunta', () => {
    expect(text({ promised: ['hora'], kept: ['hora'] })).toContain('Como foi?');
    expect(text({})).not.toContain('Voltei');
  });

  it('o número da tecla é o deste jogador', () => {
    expect(text({ cravings: 47 })).toContain('47 vezes.');
    expect(text({ cravings: 1 })).toContain('Uma vez.');
    expect(text({})).toContain('Você nunca apertou.');
  });

  it('na volta para casa, tudo o que sumiu volta em no máximo seis passos', () => {
    let cravings = 300;
    for (let i = 0; i < 6; i++) cravings = restoreOne(cravings);
    expect(cravings).toBe(0);
  });
});
