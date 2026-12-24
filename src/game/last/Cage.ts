import type * as Phaser from 'phaser';
import { DEVOURER } from '@/content/devourer';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow, addPulse, GOLD } from '../effects/light';
import { lastArt, STAR_COLORS } from './art';

/** Uma luz presa dentro dele. */
export class Cage implements Target {
  readonly radius = 18;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly glow: Phaser.GameObjects.Image;
  private hits = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    readonly at: Point,
    readonly who: string,
    private readonly onFree: (cage: Cage) => void,
    /** Uma de cada vez: as outras ainda não se mexem. */
    private readonly isNext: () => boolean,
  ) {
    this.sprite = scene.add
      .sprite(at.x, at.y, lastArt('cage'), 0)
      .setOrigin(0.5, 0.95)
      .setDepth(at.y);
    this.glow = addGlow(scene, at.x, at.y - 26, {
      radius: 56,
      alpha: 0.65,
      depth: at.y + 1,
      color: GOLD,
    });
  }

  get center(): Point {
    return { x: this.at.x, y: this.at.y - 24 };
  }

  get alive(): boolean {
    return this.hits < DEVOURER.belly.hits && this.isNext();
  }

  get isOpen(): boolean {
    return this.hits >= DEVOURER.belly.hits;
  }

  hurt({ damage }: Hit): void {
    if (!this.alive || !damage) return;
    this.hits += 1;
    flash(this.sprite, 0xffffff, 50);
    playSparks(this.scene, this.center, STAR_COLORS, 8, this.at.y + 2);
    if (!this.isOpen) {
      floatText(
        this.scene,
        { x: this.at.x, y: this.at.y - 62 },
        `${this.hits}/${DEVOURER.belly.hits}`,
        '#ffe9a0',
      );
      this.sprite.setFrame(Math.min(2, Math.floor(this.hits / 3)));
      return;
    }
    playSound('shatter');
    addPulse(this.scene, this.at.x, this.at.y - 24, {
      radius: 120,
      depth: this.at.y + 60,
      color: GOLD,
    });
    playSparks(this.scene, this.center, STAR_COLORS, 40, this.at.y + 60);
    this.sprite.destroy();
    this.glow.destroy();
    this.onFree(this);
  }

  remove(): void {
    this.hits = DEVOURER.belly.hits;
    this.sprite.destroy();
    this.glow.destroy();
  }
}
