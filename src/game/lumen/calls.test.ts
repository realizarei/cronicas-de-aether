import { describe, expect, it } from 'vitest';
import { callsFor } from './calls';

const story = { promised: ['duda', 'samir', 'hora'], kept: ['hora'], gone: [] };

describe('quem chama o herói de volta', () => {
  it('quem viu ele voltar chama primeiro, e quem ainda espera demora', () => {
    const calls = callsFor(story, 5);
    expect(calls.map(({ name }) => name)).toEqual(
      expect.arrayContaining(['Rainha Ysolde', 'Nuri', 'Nácar', 'Regente Hora']),
    );
    expect(calls[0]).toMatchObject({ name: 'Regente Hora', isLoud: true });
    expect(calls.slice(-2).map(({ name }) => name)).toEqual(['Duda', 'Velho Samir']);
    expect(calls.at(-1)?.waitMs).toBeGreaterThan(calls[0]?.waitMs ?? 0);
  });

  it('sem promessa nenhuma, ainda há gente bastante para chamar', () => {
    expect(callsFor({ promised: [], kept: [], gone: ['duda'] }, 5)).toHaveLength(5);
  });
});
