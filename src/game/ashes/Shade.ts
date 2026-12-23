import type * as Phaser from 'phaser';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { ashArt } from './Blaze';

export const SHADE = {
  frame: { frameWidth: 52, frameHeight: 58 },
  health: 330,
  damage: 34,
  speed: 62,
  sight: 210,
  reach: 30,
  xp: 24,
};
const DARK = [0x4a4268, 0x2c2644, 0x0a0716];
type State = 'wait' | 'chase' | 'windup' | 'hit' | 'melt';

/** Gente feita de sombra, que veio junto com ele. */
export class Shade implements Target {
  readonly radius = 13;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly at: { x: number; y: number };
  private health = SHADE.health;
  private state: State = 'wait';
  private timer = 0;
  private time = Math.random() * 900;
  private push = { x: 0, y: 0 };

  constructor(
    private readonly scene: Phaser.Scene,
    home: Point,
    private readonly hero: Target,
    private readonly resolve: (point: Point) => Point,
    private readonly onDeath: (shade: Shade) => void,
    /** Quem ele cerca enquanto o herói não chega. */
    private readonly prey?: Point,
  ) {
    this.at = { ...home };
    this.sprite = scene.add.sprite(home.x, home.y, ashArt('shade'), 0).setOrigin(0.5, 0.94);
  }

  get center(): Point {
    return { x: this.at.x, y: this.at.y - 20 };
  }

  get alive(): boolean {
    return this.state !== 'melt';
  }

  hurt({ damage, critical, from, knockback }: Hit): void {
    if (!this.alive) return;
    this.health -= damage;
    const { x, y } = this.center;
    floatText(
      this.scene,
      { x, y: y - 24 },
      `${damage}`,
      critical ? '#ffd34d' : '#ffffff',
      critical,
    );
    playSparks(this.scene, { x, y }, DARK, critical ? 14 : 8, this.at.y + 2);
    flash(this.sprite, 0xffffff, 60);
    const far = Math.max(1, Math.hypot(x - from.x, y - from.y));
    this.push = { x: ((x - from.x) / far) * knockback, y: ((y - from.y) / far) * knockback };
    if (this.state === 'wait') this.state = 'chase';
    if (this.health <= 0) this.melt();
  }

  melt(): void {
    if (!this.alive) return;
    this.state = 'melt';
    this.timer = 460;
    playSound('sink');
    playSparks(this.scene, this.center, DARK, 26, this.at.y + 4);
    this.onDeath(this);
  }

  /** Falso quando já sumiu. */
  update(deltaMs: number): boolean {
    this.time += deltaMs;
    this.timer -= deltaMs;
    const seconds = deltaMs / 1000;
    this.at.x += this.push.x * seconds * 3;
    this.at.y += this.push.y * seconds * 3;
    const drag = Math.max(0, 1 - seconds * 8);
    this.push = { x: this.push.x * drag, y: this.push.y * drag };
    if (this.state === 'melt') {
      this.sprite.setFrame(this.timer > 230 ? 6 : 7).setAlpha(Math.max(0, this.timer / 460));
      if (this.timer > 0) return true;
      this.sprite.destroy();
      return false;
    }
    this.think(deltaMs);
    const spot = this.resolve(this.at);
    this.at.x = spot.x;
    this.at.y = spot.y;
    const frame = { windup: 4, hit: 5 }[this.state as string] ?? Math.floor(this.time / 150) % 4;
    this.sprite
      .setPosition(Math.round(this.at.x), Math.round(this.at.y))
      .setDepth(this.at.y)
      .setFrame(frame)
      .setFlipX(this.hero.center.x < this.at.x);
    return true;
  }

  private think(deltaMs: number): void {
    const { x, y } = this.hero.center;
    const [dx, dy] = [x - this.at.x, y + 13 - this.at.y];
    const far = Math.max(1, Math.hypot(dx, dy));
    if (this.state === 'wait') {
      if (far < SHADE.sight) this.state = 'chase';
      else if (this.prey) {
        // Roda em volta de quem está cercado.
        const a = this.time / 1500 + this.at.x;
        this.at.x += Math.cos(a) * deltaMs * 0.012;
        this.at.y += Math.sin(a) * deltaMs * 0.008;
      }
    } else if (this.state === 'chase') {
      if (far < SHADE.reach && this.timer <= 0) {
        this.state = 'windup';
        this.timer = 460;
        return;
      }
      if (far < SHADE.reach * 0.7) return;
      const step = (SHADE.speed * deltaMs) / 1000;
      this.at.x += (dx / far) * step;
      this.at.y += (dy / far) * step;
    } else if (this.state === 'windup' && this.timer <= 0) {
      this.state = 'hit';
      this.timer = 220;
      playSound('slash');
      if (far < SHADE.reach + 14)
        this.hero.hurt({
          damage: SHADE.damage,
          critical: false,
          from: this.center,
          knockback: 150,
        });
    } else if (this.state === 'hit' && this.timer <= 0) {
      this.state = 'chase';
      this.timer = 900;
    }
  }
}
