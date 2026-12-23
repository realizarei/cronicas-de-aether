import { describe, expect, it } from 'vitest';
import { forDevice } from './forDevice';

describe('forDevice', () => {
  const text = '{Aperte Q|Toque na faísca}, {nome}! {Solte|Tire o dedo}.';

  it('escolhe a parte do teclado', () => {
    expect(forDevice(text, false)).toBe('Aperte Q, {nome}! Solte.');
  });

  it('escolhe a parte do toque', () => {
    expect(forDevice(text, true)).toBe('Toque na faísca, {nome}! Tire o dedo.');
  });
});
