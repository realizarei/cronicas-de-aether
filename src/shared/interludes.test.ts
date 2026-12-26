import { describe, expect, it } from 'vitest';
import { INTERLUDES, NO_BEAST, revealText } from '@/content/dialogues/interludes';
import { notebookOf } from '@/content/dialogues/notebook';
import { dueInterlude } from './interludes';
import { progressStore } from './stores/progressStore';

const start = progressStore.getInitialState();

describe('os interlúdios', () => {
  it('vêm na primeira chegada a cada reino, e uma vez só', () => {
    expect(dueInterlude('Altoraio', start)).toBe('porta');
    expect(dueInterlude('Altoraio', { ...start, altoraio: 'judged' })).toBeUndefined();
    const beast = { ...NO_BEAST, seen: ['porta'] as const };
    expect(dueInterlude('Altoraio', { ...start, beast })).toBeUndefined();
    expect(dueInterlude('Village', start)).toBeUndefined();
  });

  it('o final conta os números deste jogador', () => {
    const told = (change: object) =>
      INTERLUDES.map((id) =>
        revealText(id, { ...NO_BEAST, ...change }, 'Eu volto.').join(' '),
      ).join(' ');
    expect(told({ flores: 3 })).toContain('as três');
    expect(told({ flores: 2 })).toContain('Uma ficou');
    expect(told({ porta: 41 })).toContain('41 segundos');
    expect(told({ voltas: 6 })).toContain('6 vezes');
    expect(told({})).toContain('Eu volto.');
  });
});

describe('o caderno da Naya', () => {
  it('começa vazio e risca o que caiu', () => {
    expect(notebookOf(start)).toEqual([]);
    const early = notebookOf({ ...start, raizalta: 'saved' });
    expect(early[0]).not.toHaveProperty('correction');
    expect(notebookOf({ ...start, raizalta: 'saved', ossalia: 'told' })[0]?.correction).toContain(
      'Caveira',
    );
  });

  it('não perde a página de Azhar quando o sultão fica sabendo', () => {
    for (const azhar of ['calm', 'told'] as const)
      expect(notebookOf({ ...start, azhar }).some(({ text }) => text.includes('o sol'))).toBe(true);
  });

  it('o que a outra escreveu só é riscado quando a Naya volta', () => {
    const fake = { ...start, coral: 'told' as const, aurora: 'ashes' as const };
    expect(notebookOf({ ...fake, naya: 'found' }).some(({ correction }) => correction)).toBe(false);
    expect(notebookOf({ ...fake, naya: 'saved' }).every(({ correction }) => correction)).toBe(true);
  });
});
