import type * as Phaser from 'phaser';
import { mineEnemies } from '@/content/mineEnemies';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { playSparks, SQUASH } from '../combat/combatEffects';
import { Foe, type FoeWorld } from '../entities/Foe';
import { drawMark, IRON_COLORS, mineArt, ROCK_COLORS } from './art';

const FRAMES = {
  idle: { start: 0, end: 3, frameRate: 7, repeat: -1 },
  crouch: { start: 4, end: 5, frameRate: 8, repeat: -1 },
  air: { start: 6, end: 6, frameRate: 1, repeat: -1 },
  slam: { start: 7, end: 7, frameRate: 1, repeat: -1 },
};
const REACH = 118;
const AIM_MS = 620;
const AIR_MS = 420;
const REST_MS = 1250;
const PEAK = 58;
const BLAST = 31;
const LEASH = 210;

type State = 'rest' | 'aim' | 'air';

/** Encolhe, marca o chão e salta em cima de onde o jogador estava. */
export class Marreta extends Foe {
  readonly radius = 15;
  protected readonly colors = IRON_COLORS;
  private readonly mark: Phaser.GameObjects.Graphics;
  private state: State = 'rest';
  private from: Point;
  private to: Point;
  private lift = 0;

  constructor(scene: Phaser.Scene, home: Point, world: FoeWorld) {
    super(scene, mineArt('marreta'), mineEnemies.marreta, home, world, FRAMES);
    this.mark = scene.add.graphics().setDepth(2);
    this.from = this.to = home;
    this.timer = 500 + Math.random() * 800;
    this.animate('idle');
    this.place();
  }

  protected think(_deltaMs: number, dx: number, dy: number, distance: number): void {
    this.mark.clear();
    if (this.state === 'rest') {
      if (this.timer > 0) return;
      const target = this.pickLanding(dx, dy, distance);
      if (!target) return;
      this.to = target;
      this.state = 'aim';
      this.timer = AIM_MS;
      this.animate('crouch');
      return;
    }
    const inAir = this.state === 'air';
    const share = 1 - Math.max(0, this.timer) / (inAir ? AIR_MS : AIM_MS);
    drawMark(this.mark, this.to.x, this.to.y, BLAST, inAir ? 1 : share);
    if (inAir) {
      this.ground.x = this.from.x + (this.to.x - this.from.x) * share;
      this.ground.y = this.from.y + (this.to.y - this.from.y) * share;
      this.lift = Math.sin(share * Math.PI) * PEAK;
    }
    if (this.timer > 0) return;
    if (inAir) this.slam(dx, dy);
    else {
      this.from = { ...this.ground };
      this.state = 'air';
      this.timer = AIR_MS;
      this.animate('air');
    }
  }

  protected stagger(ms: number): void {
    // No ar, ela termina o pulo antes de sentir.
    if (this.state === 'air') return;
    this.mark.clear();
    this.rest(ms + 500);
    this.animate('idle');
  }

  protected override fell(): void {
    this.mark.destroy();
    this.lift = 0;
  }

  protected override place(): void {
    super.place();
    this.sprite.y -= Math.round(this.lift);
  }

  /** Pula na direção do jogador, ou de volta para casa se foi longe demais. */
  private pickLanding(dx: number, dy: number, distance: number): Point | undefined {
    const away = Math.hypot(this.ground.x - this.home.x, this.ground.y - this.home.y);
    const chasing = distance < this.enemy.sight && away < LEASH;
    if (!chasing && away < 20) return undefined;
    const goal = chasing
      ? { x: dx, y: dy }
      : { x: this.home.x - this.ground.x, y: this.home.y - this.ground.y };
    const far = Math.max(1, Math.hypot(goal.x, goal.y));
    const k = Math.min(1, REACH / far);
    return this.world.resolve({ x: this.ground.x + goal.x * k, y: this.ground.y + goal.y * k });
  }

  private slam(dx: number, dy: number): void {
    this.lift = 0;
    this.rest(REST_MS);
    this.animate('slam');
    this.scene.time.delayedCall(260, () => {
      if (this.alive && this.state === 'rest') this.animate('idle');
    });
    playSound('stomp');
    playSparks(this.scene, this.ground, ROCK_COLORS, 16, this.ground.y + 1);
    if (Math.hypot(dx, dy / SQUASH) < BLAST)
      this.wound(this.world.hero, { x: this.ground.x, y: this.ground.y - 12 }, 190);
  }

  private rest(ms: number): void {
    this.state = 'rest';
    this.timer = ms;
  }
}
