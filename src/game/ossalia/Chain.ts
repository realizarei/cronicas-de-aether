import type * as Phaser from 'phaser';
import { REAPER } from '@/content/ossalia';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { BONE_COLORS, ossaliaArt } from './art';

/** Uma das correntes que prendem o herói do outro lado. */
export class Chain implements Target {
  readonly radius = 16;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly glow: Phaser.GameObjects.Image;
  private hits = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly at: Point,
  ) {
    this.sprite = scene.add
      .sprite(at.x, at.y, ossaliaArt('chain'), 0)
      .setOrigin(0.5, 0.95)
      .setDepth(at.y);
    this.glow = addGlow(scene, at.x, at.y - 16, {
      radius: 40,
      alpha: 0.6,
      depth: at.y + 1,
      color: 0x74d8cc,
    });
  }

  get center(): Point {
    return { x: this.at.x, y: this.at.y - 16 };
  }

  get alive(): boolean {
    return this.hits < REAPER.under.hits;
  }

  hurt({ damage }: Hit): void {
    if (!this.alive || !damage) return;
    this.hits += 1;
    flash(this.sprite);
    floatText(this.scene, this.center, `${this.hits}/${REAPER.under.hits}`, '#b8f4e8');
    playSound('clink');
    if (this.alive) {
      this.sprite.setFrame(this.hits);
      return;
    }
    playSound('shatter');
    playSparks(this.scene, this.center, BONE_COLORS, 26, this.at.y + 20);
    this.remove();
  }

  remove(): void {
    this.hits = REAPER.under.hits;
    this.sprite.destroy();
    this.glow.destroy();
  }
}
