import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { SQUASH } from '../combat/combatEffects';
import { isInDisc, isInLane, warnDisc, warnLane } from '../effects/warnings';

interface Base {
  /** Espera antes de aparecer. */
  waitMs: number;
  warnMs: number;
  damage: number;
  color: number;
}
export type Danger =
  | (Base & { kind: 'disc'; at: Point; radius: number })
  | (Base & { kind: 'lane'; at: Point; heading: Point; long: number; half: number })
  | (Base & { kind: 'ring'; at: Point });

interface Live {
  danger: Danger;
  time: number;
  hasHit: boolean;
}
const RING_MS = 1500;

/** Perigos marcados no chão, cada um no seu tempo. Serve para emendar golpes de vários donos. */
export class Dangers {
  private live: Live[] = [];

  constructor(
    private readonly marks: Phaser.GameObjects.Graphics,
    private readonly onHit: (damage: number, from: Point) => void,
    private readonly onLand: (danger: Danger) => void,
  ) {}

  add(dangers: readonly Danger[]): void {
    this.live.push(...dangers.map((danger) => ({ danger, time: -danger.waitMs, hasHit: false })));
  }

  clear(): void {
    this.live = [];
  }

  get isBusy(): boolean {
    return this.live.length > 0;
  }

  /** O que ainda vai cair, para quem precisa saber onde não ficar. */
  get list(): readonly Live[] {
    return this.live;
  }

  update(deltaMs: number, foot: Point): void {
    this.live = this.live.filter((item) => {
      item.time += deltaMs;
      return item.time < 0 || this.step(item, foot);
    });
  }

  private step(item: Live, foot: Point): boolean {
    const { danger } = item;
    const share = item.time / danger.warnMs;
    if (danger.kind === 'ring') return this.spread(item, foot);
    if (share < 1) {
      if (danger.kind === 'disc')
        warnDisc(this.marks, danger.at, danger.radius, share, danger.color);
      else warnLane(this.marks, danger.at, danger.heading, danger, share, danger.color);
      return true;
    }
    this.onLand(danger);
    const isIn =
      danger.kind === 'disc'
        ? isInDisc(foot, danger.at, danger.radius)
        : isInLane(foot, danger.at, danger.heading, danger);
    if (isIn) this.onHit(danger.damage, danger.at);
    return false;
  }

  private spread(item: Live, foot: Point): boolean {
    const { danger, time } = item;
    if (danger.kind !== 'ring') return false;
    if (time < danger.warnMs) {
      warnDisc(this.marks, danger.at, 34, time / danger.warnMs, danger.color);
      return true;
    }
    const since = time - danger.warnMs;
    const reach = 26 + since * 0.17;
    this.marks
      .lineStyle(7, danger.color, 0.5)
      .strokeEllipse(danger.at.x, danger.at.y, reach * 2, reach * 2 * SQUASH)
      .lineStyle(2, 0xffffff, 0.95)
      .strokeEllipse(danger.at.x, danger.at.y, reach * 2, reach * 2 * SQUASH);
    const gap = Math.hypot(foot.x - danger.at.x, (foot.y - danger.at.y) / SQUASH) - reach;
    if (!item.hasHit && Math.abs(gap) < 9) {
      item.hasHit = true;
      this.onHit(danger.damage, danger.at);
    }
    return since < RING_MS;
  }
}
