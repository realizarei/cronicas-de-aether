import { describe, expect, it, vi } from 'vitest';
import type { LastingEffect } from '@/core/combat/types';
import { Lasting } from './Lasting';
import { Shots } from './Shots';
import type { Target } from './target';

// Desenho, luz e som ficam de fora: aqui só importa quem apanha.
const { sprite } = vi.hoisted(() => ({
  sprite: (x: number, y: number) => {
    const self = {
      x,
      y,
      setPosition: (nx: number, ny: number) => Object.assign(self, { x: nx, y: ny }),
      setDepth: () => self,
      setRotation: () => self,
      setAlpha: () => self,
      setScale: () => self,
      destroy: () => {},
    };
    return self;
  },
}));
vi.mock('./combatEffects', () => ({
  SQUASH: 0.6,
  createShotSprite: (_: unknown, __: unknown, at: { x: number; y: number }) => sprite(at.x, at.y),
  turnShotSprite: () => {},
  floatText: () => {},
  playBurst: () => {},
  playSlash: () => {},
  playSparks: () => {},
}));
vi.mock('../effects/light', () => ({
  addGlow: (_: unknown, x: number, y: number) => sprite(x, y),
  addPulse: () => {},
}));
vi.mock('@/shared/audio/playSound', () => ({ playSound: () => {} }));

const graphics = {
  clear: () => graphics,
  setDepth: () => graphics,
  lineStyle: () => graphics,
  strokeEllipse: () => graphics,
};
const scene = {
  add: { graphics: () => graphics },
  tweens: { add: () => {} },
  time: { delayedCall: (_: number, run: () => void) => run() },
  cameras: { main: { shake: () => {} } },
} as never;

const person = (x: number, isDoubtful = false): Target => ({
  center: { x, y: -14 },
  radius: 11,
  alive: true,
  isDoubtful,
  hurt: () => {},
});

function fight(effect: LastingEffect, targets: readonly Target[]) {
  const struck = new Set<Target>();
  const shots = new Shots(scene, () => false);
  const hero = { x: 0, y: 0, setPosition: () => {}, face: () => {} } as never;
  const lasting = new Lasting({
    scene,
    hero,
    shots,
    targets: () => targets,
    aim: () => ({ x: 0, y: 0 }),
    strike: (target) => struck.add(target),
    heal: () => {},
    protect: () => {},
  });
  lasting.start(effect);
  const run = () => {
    for (let i = 0; i < 120; i++) {
      lasting.update(16);
      shots.update(16);
    }
    return struck;
  };
  return { lasting, run };
}

const hunt: LastingEffect = {
  kind: 'hunt',
  shot: { look: 'flecha', speed: 280, range: 230, radius: 6, homing: true },
  seconds: 5,
  every: 0.3,
  damage: 1,
};

describe('quem é duvidoso', () => {
  it('não é caçado', () => {
    expect(fight(hunt, [person(60, true)]).run().size).toBe(0);
    expect(fight(hunt, [person(60)]).run().size).toBe(1);
  });

  it('não é cortado pelo que gira em volta', () => {
    const orbit: LastingEffect = {
      kind: 'orbit',
      look: 'adaga',
      count: 3,
      radius: 40,
      seconds: 5,
      damage: 1,
      every: 0.4,
    };
    expect(fight(orbit, [person(40, true)]).run().size).toBe(0);
    expect(fight(orbit, [person(40)]).run().size).toBe(1);
  });

  it('não é escolhido por quem salta de um em um', () => {
    const chain: LastingEffect = {
      kind: 'chain',
      look: 'assassino',
      hits: 3,
      range: 200,
      damage: 1,
    };
    expect(fight(chain, [person(60, true)]).run().size).toBe(0);
  });

  it('não puxa o tiro teleguiado, mas ainda apanha se o jogador acertar', () => {
    const hits = (angle: number, doubtful: boolean) => {
      const shots = new Shots(scene, () => false);
      const target = person(80, doubtful);
      let count = 0;
      shots.fire(
        hunt.shot,
        { x: 0, y: -14 },
        angle,
        () => [target],
        () => count++,
      );
      for (let i = 0; i < 60; i++) shots.update(16);
      return count;
    };
    expect(hits(0.6, false)).toBe(1);
    expect(hits(0.6, true)).toBe(0);
    expect(hits(0, true)).toBe(1);
  });

  it('e a zona deixada no chão some quando mandam', () => {
    const zone: LastingEffect = {
      kind: 'zone',
      look: 'luz',
      at: 'self',
      seconds: 5,
      every: 0.5,
      damage: 1,
    };
    const { lasting, run } = fight(zone, [person(10, true)]);
    lasting.dropZones();
    expect(lasting.isActive).toBe(false);
    expect(run().size).toBe(0);
  });
});
