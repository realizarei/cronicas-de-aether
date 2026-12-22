import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { playSparks, SQUASH } from '../combat/combatEffects';
import { SOIL_COLORS } from './art';
import { RootFoe, type RootWorld } from './RootFoe';

const FRAMES = {
  mound: { start: 0, end: 1, frameRate: 7, repeat: -1 },
  warn: { start: 2, end: 3, frameRate: 9, repeat: -1 },
  burst: { start: 4, end: 5, frameRate: 9, repeat: 0 },
  open: { start: 6, end: 7, frameRate: 4, repeat: -1 },
};
const WARN_MS = 560;
const OPEN_MS = 1700;
const BURST_REACH = 26;
const LEASH = 210;
const DUST_EVERY = 90;

type State = 'lurk' | 'tunnel' | 'warn' | 'open';

/** Cava até os pés do jogador, avisa e brota. Só dá para acertar enquanto está para fora. */
export class Cravo extends RootFoe {
  readonly radius = 14;
  protected readonly colors = [0xffb8ea, 0xee6fc8, 0xb44aa8];
  private state: State = 'lurk';
  private dust = 0;

  constructor(scene: Phaser.Scene, home: Point, world: RootWorld) {
    super(scene, 'cravo', home, world, FRAMES);
    this.enter('lurk', 0);
    this.place();
  }

  override get alive(): boolean {
    return super.alive && this.state === 'open';
  }

  protected think(deltaMs: number, dx: number, dy: number, distance: number): void {
    const strayed = Math.hypot(this.ground.x - this.home.x, this.ground.y - this.home.y) > LEASH;
    switch (this.state) {
      case 'lurk':
        if (this.timer <= 0 && distance < this.enemy.sight) this.enter('tunnel', 0);
        break;
      case 'tunnel':
        if (distance > this.enemy.sight * 1.7 || strayed) this.goHome();
        else if (distance < 12) this.enter('warn', WARN_MS);
        else this.dig(dx / distance, dy / distance, deltaMs);
        break;
      case 'warn':
        if (this.timer <= 0) this.burst();
        break;
      case 'open':
        if (this.timer <= 0) this.sink();
        break;
    }
  }

  protected stagger(ms: number): void {
    this.timer = Math.max(this.timer, ms);
  }

  private enter(state: State, ms: number): void {
    this.state = state;
    this.timer = ms;
    this.animate(state === 'warn' ? 'warn' : 'mound');
  }

  private goHome(): void {
    Object.assign(this.ground, { x: this.home.x, y: this.home.y });
    this.enter('lurk', 1200);
  }

  private dig(x: number, y: number, deltaMs: number): void {
    const step = (this.enemy.speed * deltaMs) / 1000;
    Object.assign(
      this.ground,
      this.world.resolve({ x: this.ground.x + x * step, y: this.ground.y + y * step }),
    );
    this.dust -= deltaMs;
    if (this.dust > 0) return;
    this.dust = DUST_EVERY;
    playSparks(this.scene, this.ground, SOIL_COLORS, 2, this.ground.y - 1);
  }

  private burst(): void {
    this.enter('open', OPEN_MS);
    this.animate('burst');
    this.sprite.chain('roots-cravo-open');
    playSparks(this.scene, this.ground, SOIL_COLORS, 16, this.ground.y + 2);
    const { hero } = this.world;
    const gap = Math.hypot(
      hero.center.x - this.ground.x,
      (hero.center.y + 13 - this.ground.y) / SQUASH,
    );
    if (gap < BURST_REACH) this.wound(hero, { x: this.ground.x, y: this.ground.y - 12 }, 190);
  }

  private sink(): void {
    playSparks(this.scene, this.ground, SOIL_COLORS, 8, this.ground.y + 2);
    this.enter('lurk', 700);
  }
}
