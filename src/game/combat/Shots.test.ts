import { describe, expect, it, vi } from 'vitest';

const shot = { look: 'arcano', speed: 100, range: 400, radius: 5, homing: true } as const;
vi.mock('./combatEffects', () => ({
  createShotSprite: (_: unknown, __: string, { x, y }: { x: number; y: number }) => ({
    x,
    y,
    isDestroyed: false,
    setDepth() {
      return this;
    },
    setScale() {
      return this;
    },
    destroy() {
      this.isDestroyed = true;
    },
  }),
  turnShotSprite: (sprite: { isDestroyed: boolean }) => {
    if (sprite.isDestroyed) throw new Error('tiro apagado ainda voando');
  },
}));

const { Shots } = await import('./Shots');

/** Um palco de mentira, em que tudo o que some some na hora. */
const stage = { tweens: { add: ({ onComplete }: { onComplete: () => void }) => onComplete() } };
const near = { center: { x: 8, y: 0 }, radius: 6, alive: true, hurt: () => {} };

describe('os tiros no ar', () => {
  it('um acerto que limpa todos não deixa nenhum voando', () => {
    const shots = new Shots(stage as never, () => false);
    const hits = vi.fn(() => shots.clear());
    for (let i = 0; i < 3; i++) shots.fire(shot, { x: 0, y: 0 }, 0, () => [near], hits);
    shots.update(50);
    expect(hits).toHaveBeenCalledTimes(1);
    expect(shots.points).toHaveLength(0);
    expect(() => shots.update(50)).not.toThrow();
  });

  it('um tiro solto no meio de um acerto continua no ar', () => {
    const shots = new Shots(stage as never, () => false);
    const again = () =>
      shots.fire(
        shot,
        { x: 200, y: 0 },
        0,
        () => [],
        () => {},
      );
    shots.fire(shot, { x: 0, y: 0 }, 0, () => [near], again);
    shots.update(50);
    expect(shots.points).toHaveLength(1);
  });
});
