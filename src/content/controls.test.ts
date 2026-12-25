import { describe, expect, it } from 'vitest';
import { ACTIONS } from '@/core/input/keys';

const files = import.meta.glob('./{dialogues/*.ts,*.ts}', { query: '?raw', eager: true }) as Record<
  string,
  { default: string }
>;
const texts = Object.entries(files)
  .filter(([path]) => !path.includes('.test.'))
  .flatMap(([path, { default: code }]) =>
    [...code.matchAll(/\{([^{}|\n]*)\|([^{}|\n]*)\}/g)].map(([, keyboard = '']) => ({
      path,
      keyboard,
    })),
  );

describe('os textos que ensinam os controles', () => {
  it('nunca escrevem a tecla direto, porque ela pode mudar', () => {
    expect(texts.length).toBeGreaterThan(10);
    const fixed = texts.filter(({ keyboard }) =>
      /(^|\s)(o )?[A-Z](\s|$)|botão (esquerdo|direito)|WASD/.test(keyboard),
    );
    expect(fixed).toEqual([]);
  });

  it('só citam ações que existem', () => {
    const names = texts.flatMap(({ keyboard }) =>
      [...keyboard.matchAll(/\[([a-z]+)\]/g)].map(([, name]) => name),
    );
    for (const name of names) expect([...ACTIONS, 'move']).toContain(name);
  });
});
