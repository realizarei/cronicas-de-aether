import type * as Phaser from 'phaser';
import { seaEnemies } from '@/content/seaEnemies';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { playSparks, SQUASH } from '../combat/combatEffects';
import { Foe, type FoeWorld } from '../entities/Foe';
import { SPARK_COLORS, seaArt } from './art';

const FRAMES = {
  drift: { start: 0, end: 3, frameRate: 6, repeat: -1 },
  charge: { start: 4, end: 5, frameRate: 11, repeat: -1 },
  zap: { start: 6, end: 7, frameRate: 16, repeat: 3 },
  limp: { start: 12, end: 12, frameRate: 1, repeat: -1 },
};
const CHARGE_FROM = 56;
const CHARGE_MS = 820;
const REST_MS = 1700;
const RADIUS = 58;
const LEASH = 240;

type State = 'drift' | 'charge' | 'rest' | 'limp';

/** Flutua até perto e dá um choque em volta. Na seca, vira uma poça mole e indefesa. */
export class Medusa extends Foe {
  readonly radius = 16;
  protected readonly colors = [0xf1d2ff, 0xc08cec, 0x8a58c0];
  private readonly field: Phaser.GameObjects.Graphics;
  private state: State = 'drift';

  constructor(
    scene: Phaser.Scene,
    home: Point,
    world: FoeWorld,
    private readonly isWet: () => boolean,
  ) {
    super(scene, seaArt('medusa'), seaEnemies.medusa, home, world, FRAMES);
    this.field = scene.add.graphics().setDepth(2);
    this.timer = Math.random() * 800;
    this.animate('drift');
    this.place();
  }

  protected think(deltaMs: number, dx: number, dy: number, distance: number): void {
    this.field.clear();
    if (!this.isWet()) {
      if (this.state !== 'limp') this.enter('limp', 0, 'limp');
      return;
    }
    if (this.state === 'limp') this.enter('rest', 700, 'drift');
    if (this.state === 'charge') {
      this.drawField(1 - this.timer / CHARGE_MS);
      if (this.timer <= 0) this.zap(dx, dy);
      return;
    }
    if (this.state === 'rest' && this.timer <= 0) this.state = 'drift';
    const away = Math.hypot(this.ground.x - this.home.x, this.ground.y - this.home.y);
    const chasing = distance < this.enemy.sight && away < LEASH;
    if (chasing && this.state === 'drift' && distance < CHARGE_FROM) {
      this.enter('charge', CHARGE_MS, 'charge');
      return;
    }
    const goal = chasing
      ? { x: dx, y: dy }
      : { x: this.home.x - this.ground.x, y: this.home.y - this.ground.y };
    const far = Math.hypot(goal.x, goal.y);
    if (far < 6) return;
    const beat = 0.5 + Math.abs(Math.sin(this.scene.time.now / 420));
    const step = (this.enemy.speed * beat * deltaMs) / 1000 / far;
    Object.assign(
      this.ground,
      this.world.resolve({ x: this.ground.x + goal.x * step, y: this.ground.y + goal.y * step }),
    );
  }

  protected stagger(ms: number): void {
    if (this.state !== 'limp') this.enter('rest', ms + 600, 'drift');
  }

  protected override fell(): void {
    this.field.destroy();
  }

  private enter(state: State, ms: number, look: keyof typeof FRAMES): void {
    this.state = state;
    this.timer = ms;
    this.animate(look);
  }

  private zap(dx: number, dy: number): void {
    this.enter('rest', REST_MS, 'zap');
    this.sprite.chain(`${seaArt('medusa')}-drift`);
    playSound('zap');
    playSparks(this.scene, this.center, SPARK_COLORS, 26, this.ground.y + 2);
    if (Math.hypot(dx, dy / SQUASH) < RADIUS) this.wound(this.world.hero, this.center, 190);
  }

  private drawField(share: number): void {
    const { x, y } = this.ground;
    this.field
      .fillStyle(0xffe07a, 0.1 + share * 0.16)
      .fillEllipse(x, y, RADIUS * 2, RADIUS * 2 * SQUASH)
      .lineStyle(2, 0xfffbd0, 0.9)
      .strokeEllipse(x, y, RADIUS * 2 * share, RADIUS * 2 * share * SQUASH)
      .lineStyle(1, 0xffe07a, 0.8)
      .strokeEllipse(x, y, RADIUS * 2, RADIUS * 2 * SQUASH);
  }
}
