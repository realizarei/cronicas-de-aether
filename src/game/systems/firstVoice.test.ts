import { describe, expect, it } from 'vitest';
import { awaitsVoice, CALM_MS, isQuietPlace, isVoiceDue } from './firstVoice';

const story = {
  king: 'defeated',
  hasHeardVoice: false,
  raizalta: 'saved',
  aurora: 'whole',
} as const;

describe('a primeira vez da voz', () => {
  it('espera o Rei Gosma cair e acontece uma vez só', () => {
    expect(awaitsVoice(story)).toBe(true);
    expect(awaitsVoice({ ...story, king: 'met' })).toBe(false);
    expect(awaitsVoice({ ...story, hasHeardVoice: true })).toBe(false);
  });

  it('vem com a vida no fim ou depois de um tempo de sossego', () => {
    expect(isVoiceDue(0.2, 0)).toBe(true);
    expect(isVoiceDue(1, CALM_MS - 1)).toBe(false);
    expect(isVoiceDue(1, CALM_MS)).toBe(true);
  });

  it('só procura sossego depois do primeiro capítulo e longe das lutas', () => {
    expect(isQuietPlace(story, 'Brasaforte')).toBe(true);
    expect(isQuietPlace(story, 'Hydra')).toBe(false);
    expect(isQuietPlace({ ...story, raizalta: 'unseen' }, 'Village')).toBe(false);
    expect(isQuietPlace({ ...story, aurora: 'burning' }, 'Ashes')).toBe(false);
  });
});
