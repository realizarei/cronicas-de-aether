import { describe, expect, it } from 'vitest';
import { CHOIR, HEARTWOOD, TRUNK_PADS } from '@/content/maps/heartwood';
import { cantigaNpcs } from '@/content/npcs/cantiga';
import { raizaltaNpcs } from '@/content/npcs/raizalta';
import { keepInside } from '@/core/movement/ellipse';
import { FLOORS, onFloor, spotOn } from '../heartwood/stage';

describe('troncos da árvore-mãe', () => {
  it('cada cogumelo fica no tronco dele e derruba dentro do outro, longe dos cogumelos de lá', () => {
    for (const { from, to, x, y, landing } of TRUNK_PADS) {
      expect(keepInside({ x, y }, onFloor(from))).toEqual({ x, y });
      expect(keepInside(landing, onFloor(to))).toEqual(landing);
      for (const pad of TRUNK_PADS.filter((other) => other.from === to))
        expect(Math.hypot(landing.x - pad.x, (landing.y - pad.y) * 1.6)).toBeGreaterThan(24);
    }
  });

  it('dá para ir de qualquer tronco a qualquer outro', () => {
    for (const start of FLOORS.keys()) {
      const reached = new Set([start]);
      for (const _ of FLOORS)
        for (const { from, to } of TRUNK_PADS) if (reached.has(from)) reached.add(to);
      expect(reached.size).toBe(FLOORS.length);
    }
  });

  it('a chegada fica no tronco do meio e o arremesso, livre dos cogumelos', () => {
    expect(keepInside(HEARTWOOD.spawn, onFloor(1))).toEqual(HEARTWOOD.spawn);
    for (const trunk of FLOORS.keys()) {
      const { x, y } = spotOn(trunk, 0, 0);
      for (const pad of TRUNK_PADS) expect(Math.hypot(pad.x - x, pad.y - y)).toBeGreaterThan(24);
    }
  });

  it('quem canta existe', () => {
    const ids = [...raizaltaNpcs, ...cantigaNpcs].map(({ id }) => id);
    for (const { id } of CHOIR) expect(ids).toContain(id);
  });
});
