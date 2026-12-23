import type * as Phaser from 'phaser';
import { seaEnemies } from '@/content/seaEnemies';
import type { Point } from '@/core/movement/ellipse';
import { playSparks, SQUASH } from '../combat/combatEffects';
import { Foe, type FoeWorld } from '../entities/Foe';
import { seaArt } from './art';

const FRAMES = {
  walk: { start: 0, end: 3, frameRate: 9, repeat: -1 },
  aim: { start: 4, end: 5, frameRate: 9, repeat: -1 },
  rush: { start: 6, end: 7, frameRate: 16, repeat: -1 },
  buried: { start: 12, end: 12, frameRate: 1, repeat: -1 },
};
const AIM_MS = 620;
const RUSH_MS = 620;
const RUSH_SPEED = 310;
const REST_MS = 1300;
const ROW = 20;
const TOUCH = 21;
const LEASH = 230;
const SAND = [0xfff6dc, 0xd9cfae, 0xf2695f];

type State = 'walk' | 'aim' | 'rush' | 'rest' | 'buried';

/** Só corre de lado: alinha a altura com o jogador e dispara numa reta. Na cheia, se enterra. */
export class Siri extends Foe {
  readonly radius = 16;
  protected readonly colors = [0xffb59a, 0xf2695f, 0xbf3f58];
  private readonly lane: Phaser.GameObjects.Graphics;
  private state: State = 'walk';
  private side: 1 | -1 = 1;
  private hasHit = false;

  constructor(
    scene: Phaser.Scene,
    home: Point,
    world: FoeWorld,
    private readonly isWet: () => boolean,
  ) {
    super(scene, seaArt('siri'), seaEnemies.siri, home, world, FRAMES);
    this.lane = scene.add.graphics().setDepth(2);
    this.animate('walk');
    this.place();
  }

  /** Enterrado, ninguém acerta. */
  override get alive(): boolean {
    return super.alive && this.state !== 'buried';
  }

  protected think(deltaMs: number, dx: number, dy: number, distance: number): void {
    this.lane.clear();
    if (this.isWet()) {
      if (this.state !== 'buried') {
        this.enter('buried', 0, 'buried');
        playSparks(this.scene, this.ground, SAND, 12, this.ground.y + 1);
      }
      return;
    }
    switch (this.state) {
      case 'buried':
        playSparks(this.scene, this.ground, SAND, 14, this.ground.y + 1);
        this.enter('rest', 500, 'walk');
        break;
      case 'walk':
        this.sidle(deltaMs, dx, dy, distance);
        break;
      case 'aim':
        this.drawLane();
        if (this.timer > 0) break;
        this.hasHit = false;
        this.enter('rush', RUSH_MS, 'rush');
        break;
      case 'rush':
        this.rush(deltaMs, dx, dy);
        break;
      case 'rest':
        if (this.timer <= 0) this.enter('walk', 0, 'walk');
        break;
    }
  }

  protected stagger(ms: number): void {
    if (this.state === 'buried') return;
    this.lane.clear();
    this.enter('rest', ms + 500, 'walk');
  }

  protected override fell(): void {
    this.lane.destroy();
  }

  private enter(state: State, ms: number, look: keyof typeof FRAMES): void {
    this.state = state;
    this.timer = ms;
    this.animate(look);
  }

  private sidle(deltaMs: number, dx: number, dy: number, distance: number): void {
    const away = Math.hypot(this.ground.x - this.home.x, this.ground.y - this.home.y);
    const chasing = distance < this.enemy.sight && away < LEASH;
    if (chasing && Math.abs(dy) < ROW && Math.abs(dx) < 190) {
      this.side = dx < 0 ? -1 : 1;
      this.enter('aim', AIM_MS, 'aim');
      return;
    }
    const goal = chasing
      ? { x: dx * 0.35, y: dy }
      : { x: this.home.x - this.ground.x, y: this.home.y - this.ground.y };
    const far = Math.hypot(goal.x, goal.y);
    if (far < 5) return;
    const step = (this.enemy.speed * deltaMs) / 1000 / far;
    this.moveBy(goal.x * step, goal.y * step);
  }

  private rush(deltaMs: number, dx: number, dy: number): void {
    this.moveBy((this.side * RUSH_SPEED * deltaMs) / 1000, 0);
    playSparks(this.scene, this.ground, SAND, 1, this.ground.y - 1);
    if (!this.hasHit && Math.hypot(dx, dy / SQUASH) < TOUCH) {
      this.hasHit = true;
      this.wound(this.world.hero, { x: this.ground.x, y: this.ground.y - 10 }, 210);
    }
    if (this.timer <= 0) this.enter('rest', REST_MS, 'walk');
  }

  private moveBy(x: number, y: number): void {
    Object.assign(this.ground, this.world.resolve({ x: this.ground.x + x, y: this.ground.y + y }));
  }

  private drawLane(): void {
    const { x, y } = this.ground;
    const reach = this.side * RUSH_SPEED * (RUSH_MS / 1000);
    const share = 1 - Math.max(0, this.timer) / AIM_MS;
    this.lane
      .lineStyle(20, 0xff6a5a, 0.14 + share * 0.2)
      .lineBetween(x, y, x + reach, y)
      .lineStyle(2, 0xffe07a, 0.9)
      .lineBetween(x, y, x + reach * share, y);
  }
}
