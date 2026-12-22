import type * as Phaser from 'phaser';
import type { Shot } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { RootFoe, type RootWorld } from './RootFoe';

const FRAMES = {
  idle: { start: 0, end: 3, frameRate: 6, repeat: -1 },
  swell: { start: 4, end: 5, frameRate: 4, repeat: 0 },
  shoot: { start: 6, end: 7, frameRate: 6, repeat: 0 },
};
const THORN: Shot = { look: 'espinho', speed: 135, range: 210, radius: 5 };
const SWELL_MS = 620;
const REST_MS = 1900;
const FAN = 2;
const FAN_GAP = 0.3;

/** Enraizado no lugar: incha e solta um leque de espinhos. */
export class Espinheiro extends RootFoe {
  readonly radius = 16;
  protected readonly colors = [0xd9b8ff, 0xa67ae0, 0x7d52b0];
  private swelling = false;

  constructor(scene: Phaser.Scene, home: Point, world: RootWorld) {
    super(scene, 'espinheiro', home, world, FRAMES);
    this.timer = 400 + Math.random() * 900;
    this.animate('idle');
    this.place();
  }

  protected think(_deltaMs: number, dx: number, dy: number, distance: number): void {
    if (this.timer > 0) return;
    if (this.swelling) {
      this.shoot(Math.atan2(dy, dx));
      return;
    }
    if (distance > this.enemy.sight) return;
    this.swelling = true;
    this.timer = SWELL_MS;
    this.animate('swell');
  }

  protected stagger(ms: number): void {
    this.swelling = false;
    this.timer = ms + 500;
    this.animate('idle');
  }

  private shoot(aim: number): void {
    this.swelling = false;
    this.timer = REST_MS;
    this.animate('shoot');
    this.sprite.chain('roots-espinheiro-idle');
    const { hero, shots } = this.world;
    for (let i = -FAN; i <= FAN; i++)
      shots.fire(
        THORN,
        this.center,
        aim + i * FAN_GAP,
        () => [hero],
        (target, from) => this.wound(target, from, 110),
      );
  }
}
