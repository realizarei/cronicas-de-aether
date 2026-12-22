import type * as Phaser from 'phaser';
import { desertEnemies } from '@/content/desertEnemies';
import type { Point } from '@/core/movement/ellipse';
import { playSparks, SQUASH } from '../combat/combatEffects';
import { Foe, type FoeWorld } from '../entities/Foe';
import { ambarraArt, SAND_COLORS } from './art';

const FRAMES = {
  walk: { start: 0, end: 3, frameRate: 8, repeat: -1 },
  aim: { start: 4, end: 5, frameRate: 9, repeat: -1 },
  rush: { start: 6, end: 7, frameRate: 14, repeat: -1 },
};
const RUSH_FROM = 118;
const AIM_MS = 720;
const RUSH_MS = 430;
const RUSH_SPEED = 330;
const REST_MS = 1500;
const LEASH = 190;
const TOUCH = 19;

type State = 'prowl' | 'aim' | 'rush' | 'rest';

/** Trava a mira, mostra por onde vai passar e investe em linha reta. */
export class Escorpiao extends Foe {
  readonly radius = 15;
  protected readonly colors = [0xffc9a0, 0xff8a63, 0xe24f4c];
  private readonly lane: Phaser.GameObjects.Graphics;
  private state: State = 'prowl';
  private heading: Point = { x: 1, y: 0 };
  private hasHit = false;

  constructor(scene: Phaser.Scene, home: Point, world: FoeWorld) {
    super(scene, ambarraArt('escorpiao'), desertEnemies.escorpiao, home, world, FRAMES);
    this.lane = scene.add.graphics().setDepth(2);
    this.animate('walk');
    this.place();
  }

  protected think(deltaMs: number, dx: number, dy: number, distance: number): void {
    this.lane.clear();
    if (this.state === 'aim') this.drawLane();
    switch (this.state) {
      case 'prowl':
        this.prowl(deltaMs, dx, dy, distance);
        break;
      case 'aim':
        if (this.timer > 0) break;
        this.enter('rush', RUSH_MS, 'rush');
        this.hasHit = false;
        break;
      case 'rush':
        this.rush(deltaMs, dx, dy);
        break;
      case 'rest':
        if (this.timer <= 0) this.enter('prowl', 0, 'walk');
        break;
    }
  }

  protected stagger(ms: number): void {
    this.lane.clear();
    this.enter('rest', ms + 400, 'walk');
  }

  protected override fell(): void {
    this.lane.destroy();
  }

  private enter(state: State, ms: number, look: keyof typeof FRAMES): void {
    this.state = state;
    this.timer = ms;
    this.animate(look);
  }

  private prowl(deltaMs: number, dx: number, dy: number, distance: number): void {
    const fromHome = Math.hypot(this.ground.x - this.home.x, this.ground.y - this.home.y);
    if (distance < RUSH_FROM) {
      this.heading = { x: dx / Math.max(1, distance), y: dy / Math.max(1, distance) };
      this.sprite.setFlipX(dx < 0);
      this.enter('aim', AIM_MS, 'aim');
      return;
    }
    const chasing = distance < this.enemy.sight && fromHome < LEASH;
    const goal = chasing ? { x: dx, y: dy, far: distance } : this.wayHome(fromHome);
    if (goal.far < 6) return;
    const step = (this.enemy.speed * deltaMs) / 1000 / goal.far;
    this.sprite.setFlipX(goal.x < 0);
    this.moveBy(goal.x * step, goal.y * step);
  }

  private wayHome(far: number) {
    return { x: this.home.x - this.ground.x, y: this.home.y - this.ground.y, far };
  }

  private rush(deltaMs: number, dx: number, dy: number): void {
    const step = (RUSH_SPEED * deltaMs) / 1000;
    this.moveBy(this.heading.x * step, this.heading.y * step);
    playSparks(this.scene, this.ground, SAND_COLORS, 2, this.ground.y - 1);
    if (!this.hasHit && Math.hypot(dx, dy / SQUASH) < TOUCH) {
      this.hasHit = true;
      this.wound(this.world.hero, { x: this.ground.x, y: this.ground.y - 12 }, 210);
    }
    if (this.timer <= 0) this.enter('rest', REST_MS, 'walk');
  }

  private moveBy(x: number, y: number): void {
    Object.assign(this.ground, this.world.resolve({ x: this.ground.x + x, y: this.ground.y + y }));
  }

  private drawLane(): void {
    const reach = (RUSH_SPEED * RUSH_MS) / 1000;
    const { x, y } = this.ground;
    const end = { x: x + this.heading.x * reach, y: y + this.heading.y * reach };
    const share = 1 - Math.max(0, this.timer) / AIM_MS;
    this.lane
      .lineStyle(16, 0xff6a5a, 0.14 + share * 0.2)
      .lineBetween(x, y, end.x, end.y)
      .lineStyle(2, 0xffd98a, 0.9)
      .lineBetween(x, y, x + (end.x - x) * share, y + (end.y - y) * share);
  }
}
