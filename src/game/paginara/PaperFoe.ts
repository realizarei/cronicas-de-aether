import type * as Phaser from 'phaser';
import { ERASER } from '@/content/eraser';
import type { Shot } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { Foe, type FoeWorld } from '../entities/Foe';
import { PAPER_COLORS, paginaraArt } from './art';

const BALL: Shot = { look: 'gosma', speed: 120, range: 210, radius: 6 };
const FRAMES = {
  walk: { start: 0, end: 3, frameRate: 7, repeat: -1 },
  attack: { start: 4, end: 7, frameRate: 7, repeat: 0 },
};

export type PaperKind = 'soldier' | 'thrower';

/** Recortado de papel: o soldado investe, o outro joga bolas de tinta. */
export class PaperFoe extends Foe {
  readonly radius = 10;
  protected readonly colors = PAPER_COLORS;
  private state: 'walk' | 'windup' | 'strike' | 'stunned' = 'walk';
  private aim: Point = { x: 0, y: 1 };
  private hasHit = false;

  constructor(
    scene: Phaser.Scene,
    private readonly kind: PaperKind,
    home: Point,
    world: FoeWorld,
  ) {
    const name = kind === 'soldier' ? 'Soldado de papel' : 'Atirador de papel';
    super(
      scene,
      paginaraArt(kind),
      { name, ...ERASER.paper, speed: kind === 'soldier' ? 46 : 34, sight: 135 },
      home,
      world,
      FRAMES,
    );
    this.animate('walk');
  }

  protected think(deltaMs: number, dx: number, dy: number, distance: number): void {
    const step = deltaMs / 1000;
    if (this.state === 'stunned') {
      if (this.timer <= 0) this.state = 'walk';
      return;
    }
    if (this.state === 'windup') {
      if (this.timer > 0) return;
      this.state = 'strike';
      this.timer = 320;
      this.hasHit = false;
      if (this.kind === 'thrower') this.throwInk();
      return;
    }
    if (this.state === 'strike') {
      if (this.kind === 'soldier') {
        this.move(this.aim.x * 190 * step, this.aim.y * 190 * step);
        if (!this.hasHit && distance < 24) {
          this.hasHit = true;
          this.wound(this.world.hero, this.ground);
        }
      }
      if (this.timer <= 0) {
        this.state = 'walk';
        this.timer = this.kind === 'soldier' ? 900 : 1700;
      }
      return;
    }
    if (distance > this.enemy.sight) {
      this.animate('walk');
      return;
    }
    const toward = { x: dx / (distance || 1), y: dy / (distance || 1) };
    this.sprite.setFlipX(dx < 0);
    const reach = this.kind === 'soldier' ? 44 : 120;
    if (distance <= reach && this.timer <= 0) {
      this.state = 'windup';
      this.timer = 430;
      this.aim = toward;
      this.animate('attack');
      return;
    }
    // O atirador foge de quem chega perto.
    const way = this.kind === 'thrower' && distance < 70 ? -1 : distance > reach * 0.8 ? 1 : 0;
    this.move(toward.x * way * this.enemy.speed * step, toward.y * way * this.enemy.speed * step);
    this.animate('walk');
  }

  protected stagger(ms: number): void {
    this.state = 'stunned';
    this.timer = ms;
    this.animate('walk');
  }

  private move(x: number, y: number): void {
    const next = this.world.resolve({ x: this.ground.x + x, y: this.ground.y + y });
    this.ground.x = next.x;
    this.ground.y = next.y;
  }

  private throwInk(): void {
    const from = this.center;
    const { x, y } = this.world.hero.center;
    playSound('shoot');
    this.world.shots.fire(
      BALL,
      from,
      Math.atan2(y - from.y, x - from.x),
      () => [this.world.hero],
      (target, at) => this.wound(target, at, 80),
    );
  }
}
