import { describe, expect, it } from 'vitest';
import { RAIZALTA, RAIZALTA_PADS, RAIZALTA_WAY_DOWN } from '@/content/maps/raizalta';
import { guards } from '@/content/npcs/guards';
import { raizaltaNpcs } from '@/content/npcs/raizalta';
import { PRAYER_SPOT, resolveRaizaltaCollision } from './raizaltaLayout';

const isFree = (point: { x: number; y: number }) => {
  const { x, y } = resolveRaizaltaCollision(point);
  return Math.hypot(x - point.x, y - point.y) < 0.5;
};

describe('planta de Raizalta', () => {
  it('deixa livres a chegada, a reza, os cogumelos e onde eles derrubam', () => {
    const spots = [
      RAIZALTA.spawn,
      RAIZALTA.wellSpawn,
      RAIZALTA.vineSpawn,
      PRAYER_SPOT,
      RAIZALTA_WAY_DOWN,
      ...RAIZALTA_PADS.flatMap((pad) => [{ x: pad.x, y: pad.y }, pad.landing]),
    ];
    expect(spots.filter((spot) => !isFree(spot))).toEqual([]);
  });

  it('não derruba o jogador em cima de outro cogumelo', () => {
    const close = RAIZALTA_PADS.filter(({ landing }) =>
      [...RAIZALTA_PADS, RAIZALTA_WAY_DOWN].some(
        ({ x, y }) => Math.hypot(landing.x - x, (landing.y - y) * 1.6) < 24,
      ),
    );
    expect(close).toEqual([]);
  });

  it('deixa chegar perto de cada morador', () => {
    const people = [...raizaltaNpcs, ...guards];
    const stuck = people.filter(({ x, y }) => !isFree({ x, y: y + 12 }));
    expect(stuck.map(({ id }) => id)).toEqual([]);
  });
});
