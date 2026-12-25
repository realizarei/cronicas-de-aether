import { describe, expect, it } from 'vitest';
import { Stumbles } from './stumbles';

const trips = (stumbles: Stumbles, times: number, now = 0) =>
  Array.from({ length: times }, () => stumbles.trip(now)).filter(Boolean).length;

describe('os tropeços do jogo', () => {
  it('um quadro ruim não recomeça nada', () => {
    const stumbles = new Stumbles();
    for (let i = 0; i < 200; i++) {
      expect(stumbles.trip(i)).toBe(false);
      stumbles.fine();
    }
  });

  it('muitos seguidos recomeçam uma vez só, e de novo só depois de um descanso', () => {
    const stumbles = new Stumbles();
    expect(trips(stumbles, 300)).toBe(1);
    expect(trips(stumbles, 300, 9000)).toBe(1);
  });
});
