import type * as Phaser from 'phaser';
import { REST } from '@/content/oca';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { headingTo, isInDisc, warnDisc } from '../effects/warnings';
import { Giant } from '../entities/Giant';
import { ASH_COLORS, ocaArt } from './art';

const POSE = { idle: 0, breathe: 1, open: 2, hug: 3, fall: 4, sit: 5 };
type State = 'walk' | 'hug' | 'reach' | 'fall' | 'rest' | 'still';
const MOVES = ['hug', 'reach', 'hug', 'fall'] as const;

export interface RestWorld {
  marks: Phaser.GameObjects.Graphics;
  keep: (point: Point) => Point;
  /** Cada golpe do herói leva uma cor dele. */
  onHit: () => void;
}

/** O Resto: o que sobra quando alguém é devorado. Ele não quer lutar. Quer um abraço. */
export class Rest extends Giant {
  readonly radius = 34;
  protected readonly guarded = 1;
  private state: State = 'walk';
  private move = -1;
  private aim: Point = { x: 0, y: 0 };

  constructor(
    scene: Phaser.Scene,
    hero: Target,
    private readonly world: RestWorld,
    at: Point,
  ) {
    super(
      scene,
      hero,
      {
        texture: ocaArt('rest'),
        foot: 0.97,
        shadow: [110, 32],
        body: [60, 140],
        heart: 46,
        colors: ASH_COLORS,
      },
      at,
    );
    this.wait(1500);
  }

  get alive(): boolean {
    return !this.isGone && this.state !== 'still';
  }

  get isExposed(): boolean {
    return true;
  }

  protected wound(): void {}

  /** Bater nele não faz número nenhum: só espalha cinza, e custa alguma coisa. */
  override hurt({ damage }: Hit): void {
    if (!this.alive || !damage) return;
    playSparks(this.scene, this.center, ASH_COLORS, 6, this.at.y + 2);
    this.world.onHit();
  }

  sit(): void {
    this.state = 'still';
    this.pose(POSE.sit);
  }

  still(): void {
    this.state = 'still';
    this.pose(POSE.idle);
  }

  resume(): void {
    this.enter('walk', 1200);
  }

  private enter(state: State, ms: number): void {
    this.state = state;
    this.wait(ms);
  }

  update(deltaMs: number): void {
    if (this.isGone || this.state === 'still') return;
    this.time += deltaMs;
    this.timer -= deltaMs;
    const { marks } = this.world;
    if (this.state === 'walk') {
      const { foot, at } = this;
      const { x, y } = headingTo(at, foot);
      if (Math.hypot(foot.x - at.x, foot.y - at.y) > 58) {
        const step = (REST.walk * deltaMs) / 1000;
        Object.assign(at, this.world.keep({ x: at.x + x * step, y: at.y + y * step }));
      }
      this.pose(Math.floor(this.time / 420) % 2 ? POSE.breathe : POSE.idle);
      if (this.timer <= 0) this.start();
    } else if (this.state === 'rest') {
      this.pose(POSE.breathe);
      if (this.timer <= 0) this.enter('walk', 900);
    } else if (this.state === 'hug') {
      // Os braços se fecham em volta dele: dá para sair por baixo, ou rolar.
      this.pose(this.share < 0.82 ? POSE.open : POSE.hug);
      warnDisc(marks, this.at, 84, this.share, 0x8a8a8a);
      if (this.timer <= 0) this.land(this.at, 84, REST.damage.hug);
    } else if (this.state === 'reach') {
      this.pose(this.share < 0.7 ? POSE.open : POSE.fall);
      warnDisc(marks, this.aim, 40, this.share, 0x8a8a8a);
      marks
        .lineStyle(3, 0x6a6a6a, 0.5)
        .lineBetween(this.at.x, this.at.y - 40, this.aim.x, this.aim.y);
      if (this.timer <= 0) this.land(this.aim, 40, REST.damage.reach);
    } else {
      this.pose(this.share < 0.6 ? POSE.open : POSE.fall);
      const spot = { x: this.at.x + this.aim.x * 62, y: this.at.y + this.aim.y * 62 };
      warnDisc(marks, spot, 66, this.share, 0x8a8a8a);
      if (this.timer <= 0) this.land(spot, 66, REST.damage.fall);
    }
    this.draw();
  }

  private start(): void {
    this.move += 1;
    const next = MOVES[this.move % MOVES.length] ?? 'hug';
    this.turnTo(this.foot.x);
    this.aim = next === 'fall' ? headingTo(this.at, this.foot) : { ...this.foot };
    this.enter(next, { hug: 1500, reach: 1150, fall: 1400 }[next]);
  }

  private land(at: Point, radius: number, share: number): void {
    this.scene.cameras.main.shake(240, 0.008);
    playSparks(this.scene, at, ASH_COLORS, 26, at.y + 20);
    if (isInDisc(this.foot, at, radius)) this.strike(share, 40, at);
    this.enter('rest', 1500);
  }
}
