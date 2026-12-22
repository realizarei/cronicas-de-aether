import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { playSparks, SQUASH } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { drawMark } from '../mine/art';
import { azharArt, STONE_COLORS } from './art';

const AIM_MS = 1150;
const FALL_MS = 190;
const REST_MS = 760;
const RADIUS = 50;
const DAMAGE = 34;
const HEIGHT = 330;

interface Slap {
  at: Point;
  time: number;
  image: Phaser.GameObjects.Image;
  landed: boolean;
}

/** A outra mão de Azhar, tentando espantar o que dói. */
export class Hands {
  private slaps: Slap[] = [];
  private next = 1600;
  private readonly marks: Phaser.GameObjects.Graphics;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly hero: Target,
  ) {
    this.marks = scene.add.graphics().setDepth(2);
  }

  /** `every` nulo deixa a mão quieta, mas termina o que já começou. */
  update(deltaMs: number, every: number | null): void {
    this.marks.clear();
    if (every === null) this.next = 900;
    else {
      this.next -= deltaMs;
      if (this.next <= 0) {
        this.next = every;
        this.raise();
      }
    }
    this.slaps = this.slaps.filter((slap) => this.move(slap, deltaMs));
  }

  clear(): void {
    this.marks.clear();
    for (const { image } of this.slaps) image.destroy();
    this.slaps = [];
  }

  private raise(): void {
    const { x, y } = this.hero.center;
    const at = { x, y: y + 13 };
    const image = this.scene.add
      .image(at.x, at.y - HEIGHT, azharArt('hand'))
      .setOrigin(0.5, 0.72)
      .setDepth(at.y + 60)
      .setAlpha(0);
    this.slaps.push({ at, time: 0, image, landed: false });
    playSound('warn');
  }

  private move(slap: Slap, deltaMs: number): boolean {
    slap.time += deltaMs;
    const { at, time, image } = slap;
    if (time < AIM_MS) {
      const k = time / AIM_MS;
      drawMark(this.marks, at.x, at.y, RADIUS, k);
      image.setAlpha(Math.min(0.9, k * 1.5)).setY(at.y - HEIGHT + k * 90);
      return true;
    }
    const fall = Math.min(1, (time - AIM_MS) / FALL_MS);
    image.setAlpha(1).setY(at.y - (HEIGHT - 90) * (1 - fall * fall));
    if (fall === 1 && !slap.landed) {
      slap.landed = true;
      this.land(at);
    }
    if (time < AIM_MS + FALL_MS + REST_MS) return true;
    this.scene.tweens.add({
      targets: image,
      y: at.y - HEIGHT,
      alpha: 0,
      duration: 480,
      ease: 'Sine.easeIn',
      onComplete: () => image.destroy(),
    });
    return false;
  }

  private land(at: Point): void {
    playSound('stomp');
    this.scene.cameras.main.shake(260, 0.009);
    playSparks(this.scene, { x: at.x, y: at.y }, STONE_COLORS, 34, at.y + 62);
    const { x, y } = this.hero.center;
    if (!this.hero.alive || Math.hypot(x - at.x, (y + 13 - at.y) / SQUASH) > RADIUS) return;
    this.hero.hurt({ damage: DAMAGE, critical: false, from: at, knockback: 240 });
  }
}
