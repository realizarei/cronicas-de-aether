import type * as Phaser from 'phaser';
import { mineEnemies } from '@/content/mineEnemies';
import type { Point } from '@/core/movement/ellipse';
import { Foe, type FoeWorld } from '../entities/Foe';
import { FIRE_COLORS, mineArt } from './art';
import type { Fires } from './Fires';

const FRAMES = {
  float: { start: 0, end: 3, frameRate: 7, repeat: -1 },
  swell: { start: 4, end: 5, frameRate: 7, repeat: -1 },
  toss: { start: 6, end: 7, frameRate: 6, repeat: 0 },
};
const KEEP = 118;
const SWELL_MS = 560;
const REST_MS = 2100;

/** Mantém distância e joga brasas pelo alto. */
export class Lampiao extends Foe {
  readonly radius = 14;
  protected readonly colors = FIRE_COLORS;
  private isSwelling = false;
  private readonly side = Math.random() < 0.5 ? -1 : 1;

  constructor(
    scene: Phaser.Scene,
    home: Point,
    world: FoeWorld,
    private readonly fires: Fires,
  ) {
    super(scene, mineArt('lampiao'), mineEnemies.lampiao, home, world, FRAMES);
    this.timer = 700 + Math.random() * 1200;
    this.animate('float');
    this.place();
  }

  protected think(deltaMs: number, dx: number, dy: number, distance: number): void {
    if (this.isSwelling) {
      if (this.timer > 0) return;
      this.isSwelling = false;
      this.timer = REST_MS;
      this.animate('toss');
      this.sprite.chain(`${mineArt('lampiao')}-float`);
      const to = this.world.resolve({ x: this.ground.x + dx, y: this.ground.y + dy });
      this.fires.toss(this.center, to, this.enemy.damage);
      return;
    }
    if (distance > this.enemy.sight) return;
    const near = Math.max(-1, Math.min(1, (distance - KEEP) / 40));
    const [ux, uy] = [dx / Math.max(1, distance), dy / Math.max(1, distance)];
    const step = (this.enemy.speed * deltaMs) / 1000;
    const next = {
      x: this.ground.x + (ux * near - uy * this.side * 0.6) * step,
      y: this.ground.y + (uy * near + ux * this.side * 0.6) * step,
    };
    Object.assign(this.ground, this.world.resolve(next));
    if (this.timer > 0) return;
    this.isSwelling = true;
    this.timer = SWELL_MS;
    this.animate('swell');
  }

  protected stagger(ms: number): void {
    this.isSwelling = false;
    this.timer = ms + 800;
    this.animate('float');
  }
}
