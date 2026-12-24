import { describe, expect, it, vi } from 'vitest';

vi.mock('../entities/Villager', () => ({ Villager: class {} }));
const { GESTURES, gestureAt } = await import('./Echo');

describe('os últimos gestos', () => {
  it('todo gesto começa onde a pessoa estava e nunca salta de um quadro para o outro', () => {
    const from = { x: 200, y: 200 };
    for (const gesture of GESTURES) {
      let last = gestureAt(gesture, from, { x: 0.6, y: 0.8 }, 0);
      expect(Math.hypot(last.x - from.x, last.y - from.y)).toBeLessThan(27);
      for (let ms = 16; ms < 6000; ms += 16) {
        const next = gestureAt(gesture, from, { x: 0.6, y: 0.8 }, ms);
        expect(Math.hypot(next.x - last.x, next.y - last.y)).toBeLessThan(4.5);
        last = next;
      }
    }
  });
});
