import type * as Phaser from 'phaser';
import { MASK_FOE } from '@/content/umbravel';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { headingTo } from '../effects/warnings';
import { HealthBar } from '../entities/HealthBar';
import { MASK_COLORS, umbravelArt } from './art';

/** Máscara com pernas: só anda quando o herói vira as costas para ela. */
export class Crawler implements Target {
  readonly radius = 13;
  private readonly at: { x: number; y: number };
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly bar: HealthBar;
  private health: number = MASK_FOE.health;
  private time = Math.random() * 900;
  private leap = 0;
  private rest = 0;
  private heading: Point = { x: 0, y: 1 };

  constructor(
    private readonly scene: Phaser.Scene,
    at: Point,
    private readonly hero: Target,
    private readonly facing: () => Point,
    private readonly keep: (point: Point) => Point,
    private readonly onDeath: () => void,
  ) {
    this.at = { ...at };
    this.sprite = scene.add.sprite(at.x, at.y, umbravelArt('crawler'), 0).setOrigin(0.5, 0.95);
    this.bar = new HealthBar(scene);
  }

  get center(): Point {
    return { x: this.at.x, y: this.at.y - 18 };
  }

  get alive(): boolean {
    return this.health > 0;
  }

  hurt({ damage, critical }: Hit): void {
    if (!this.alive || !damage) return;
    this.health -= damage;
    floatText(
      this.scene,
      { x: this.at.x, y: this.at.y - 44 },
      `${damage}`,
      critical ? '#ffd34d' : '#ffffff',
      critical,
    );
    playSparks(this.scene, this.center, MASK_COLORS, 8, this.at.y + 2);
    flash(this.sprite);
    if (this.alive) return;
    playSound('shatter');
    playSparks(this.scene, this.center, MASK_COLORS, 26, this.at.y + 2);
    this.remove();
    this.onDeath();
  }

  remove(): void {
    this.health = 0;
    this.sprite.destroy();
    this.bar.destroy();
  }

  update(deltaMs: number): void {
    if (!this.alive) return;
    this.time += deltaMs;
    this.rest -= deltaMs;
    const foot = { x: this.hero.center.x, y: this.hero.center.y + 13 };
    const far = Math.hypot(foot.x - this.at.x, foot.y - this.at.y);
    if (this.leap > 0) {
      this.jump(deltaMs, far);
      // O bote pode ter sido o fim dela.
      if (!this.alive) return;
    } else {
      const away = headingTo(foot, this.at);
      const look = this.facing();
      const isSeen = away.x * look.x + away.y * look.y > 0.25;
      if (isSeen || this.rest > 0) this.sprite.setFrame(0);
      else if (far < 52) {
        this.leap = 420;
        this.heading = headingTo(this.at, foot);
        playSound('scream');
      } else {
        const { x, y } = headingTo(this.at, foot);
        const step = (MASK_FOE.speed * deltaMs) / 1000;
        Object.assign(this.at, this.keep({ x: this.at.x + x * step, y: this.at.y + y * step }));
        this.sprite.setFrame(1 + (Math.floor(this.time / 110) % 2)).setFlipX(x < 0);
      }
    }
    const [x, y] = [Math.round(this.at.x), Math.round(this.at.y)];
    this.sprite.setPosition(x, y).setDepth(y);
    this.bar.show(x, y - 48, this.health / MASK_FOE.health, y + 1);
  }

  private jump(deltaMs: number, far: number): void {
    const before = this.leap;
    this.leap -= deltaMs;
    this.sprite.setFrame(3);
    // Um instante parada de boca aberta, e só então o bote.
    if (this.leap > 220) return;
    const step = (260 * deltaMs) / 1000;
    Object.assign(
      this.at,
      this.keep({ x: this.at.x + this.heading.x * step, y: this.at.y + this.heading.y * step }),
    );
    if (far < 22 && before > 0) {
      this.hero.hurt({ damage: MASK_FOE.damage, critical: false, from: this.at, knockback: 150 });
      this.leap = 0;
    }
    if (this.leap <= 0) this.rest = 1100;
  }
}
