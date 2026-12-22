import { MOTHER } from '@/content/heartwood';
import type { Shot } from '@/core/combat/types';
import { FLOORS, type Grove } from './stage';

const LEAF: Shot = { look: 'brasa', speed: 118, range: 205, radius: 5 };
const GAP = 25;
/** Quantas folhas faltam na abertura por onde dá para passar. */
const HOLE = 3;

/** Uma cortina de folhas em brasa cai sobre os três troncos, com uma abertura em cada um. */
export function dropLeaves({ shots, target }: Grove): void {
  for (const { x, y, rx, ry } of FLOORS) {
    const count = Math.floor((rx * 2) / GAP) + 1;
    const hole = Math.floor(Math.random() * (count - HOLE));
    for (let i = 0; i < count; i++) {
      if (i >= hole && i < hole + HOLE) continue;
      const from = { x: x - rx + i * GAP, y: y - ry - 58 - (i % 2) * 7 };
      shots.fire(
        LEAF,
        from,
        Math.PI / 2,
        () => [target],
        (hero, origin) =>
          hero.hurt({
            damage: MOTHER.damage.leaf,
            critical: false,
            from: origin,
            knockback: 70,
          }),
      );
    }
  }
}
