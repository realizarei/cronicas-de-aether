import { describe, expect, it } from 'vitest';
import { CAMPS, camps } from '@/content/dialogues/camps';
import { EXPRESSIONS, expressionOf } from '@/content/expressions';
import { dueInterlude } from './interludes';
import { dueCamp } from './roadStops';
import { progressStore } from './stores/progressStore';

const start = progressStore.getInitialState();
const sources = import.meta.glob('../content/**/*.ts', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

describe('as fogueiras', () => {
  it('vêm uma vez, antes da primeira chegada', () => {
    expect(dueCamp('Brasaforte', start)).toBe('brasa');
    expect(dueCamp('Brasaforte', { ...start, camps: ['brasa'] })).toBeUndefined();
    expect(dueCamp('Brasaforte', { ...start, brasa: 'heard' })).toBeUndefined();
    expect(dueCamp('Camp', start)).toBeUndefined();
  });

  it('nunca caem na mesma estrada de um interlúdio', () => {
    for (const scene of ['Brasaforte', 'Horava', 'Library', 'Ossalia', 'Umbravel', 'Lumen'])
      expect(dueInterlude(scene, start)).toBeUndefined();
  });

  it('têm sempre alguém para conversar e a pergunta que a Deusa não responde', () => {
    for (const id of CAMPS) {
      expect(camps[id].talks.naya?.length).toBeGreaterThan(0);
      expect(camps[id].sky.some(({ asks }) => asks.includes('Quantos vieram'))).toBe(true);
    }
  });
});

describe('os rostos', () => {
  it('cada expressão aponta para uma fala que existe', () => {
    const text = Object.entries(sources)
      .filter(([path]) => !path.includes('expressions'))
      .map(([, code]) => code)
      .join('');
    for (const line of Object.values(EXPRESSIONS).flat()) expect(text).toContain(line);
  });

  it('maiúsculas são grito, e siglas e nomes não', () => {
    expect(expressionOf('CORRE! PELO TÚNEL!')).toBe('shout');
    expect(expressionOf('A Vila de Coral fica ao sul.')).toBeUndefined();
    expect(expressionOf('Fui eu, Kael. Eu larguei ela ligada.', 'Kael')).toBe('sad');
  });
});
