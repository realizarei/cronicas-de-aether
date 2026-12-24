import type { Point } from '@/core/movement/ellipse';

const clamp = (value: number, least: number, most: number) =>
  Math.max(least, Math.min(most, value));

/** Onde olhar para caber o herói e um chefe alto, sem nunca perder o herói de vista. `up` é o quanto dá para subir. */
export function frameBoss(hero: Point, boss: Point, tall: number, up = 96): Point {
  return {
    x: hero.x + clamp((boss.x - hero.x) / 2, -110, 110),
    y: hero.y + clamp((boss.y - tall - hero.y) / 2, -up, 40),
  };
}
