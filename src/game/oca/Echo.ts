import type * as Phaser from 'phaser';
import { grays } from '@/content/npcs/oca';
import type { Npc } from '@/content/npcs/types';
import { directionFromVector } from '@/core/movement/direction';
import type { Point } from '@/core/movement/ellipse';
import { Villager } from '../entities/Villager';

/** O último gesto de cada um. Repetem para sempre, e ferem só de encostar. */
export type Gesture = 'wave' | 'sweep' | 'dance' | 'run' | 'lift';
export const GESTURES: readonly Gesture[] = ['run', 'sweep', 'dance', 'wave', 'lift'];
const FADE_MS = 700;

/** Onde a forma está depois de `ms`, a partir de onde nasceu. */
export function gestureAt(gesture: Gesture, { x, y }: Point, aim: Point, ms: number): Point {
  const s = ms / 1000;
  if (gesture === 'run') return { x: x + aim.x * s * 92, y: y + aim.y * s * 92 };
  if (gesture === 'sweep')
    return {
      x: x + aim.x * s * 34 + Math.sin(s * 3.4) * 46 * -aim.y,
      y: y + aim.y * s * 34 + Math.sin(s * 3.4) * 46 * aim.x,
    };
  if (gesture === 'dance') {
    const reach = 26 + s * 13;
    return { x: x + Math.cos(s * 2.2) * reach, y: y + Math.sin(s * 2.2) * reach * 0.7 };
  }
  if (gesture === 'wave')
    return { x: x + aim.x * s * 46, y: y + aim.y * s * 46 + Math.abs(Math.sin(s * 5)) * -7 };
  return { x: x + Math.sin(s * 1.5) * 90 * aim.x, y: y + Math.sin(s * 1.5) * 90 * aim.y };
}

export class Echo {
  readonly body: Villager;
  private time = 0;
  hasHit = false;

  constructor(
    scene: Phaser.Scene,
    private readonly from: Point,
    private readonly aim: Point,
    private readonly gesture: Gesture,
    private readonly lifeMs: number,
    kind: number,
  ) {
    this.body = new Villager(scene, { ...(grays[kind % grays.length] as Npc), ...from });
    this.body.setAlpha(0);
  }

  /** Enquanto aparece ou some, ela não fere. */
  get isSolid(): boolean {
    return this.time > FADE_MS && this.time < this.lifeMs;
  }

  get at(): Point {
    return gestureAt(this.gesture, this.from, this.aim, Math.max(0, this.time - FADE_MS));
  }

  /** Falso quando acabou. */
  update(deltaMs: number): boolean {
    this.time += deltaMs;
    const before = { x: this.body.x, y: this.body.y };
    const { x, y } = this.at;
    this.body.settleAt({ x, y });
    const direction = directionFromVector(x - before.x, y - before.y);
    if (direction && this.time > FADE_MS) this.body.run(direction);
    const alpha = Math.min(1, this.time / FADE_MS, (this.lifeMs + FADE_MS - this.time) / FADE_MS);
    this.body.setAlpha(Math.max(0, alpha) * 0.92);
    if (this.time < this.lifeMs + FADE_MS) return true;
    this.leave();
    return false;
  }

  leave(): void {
    if (this.body.active) this.body.leave();
  }
}
