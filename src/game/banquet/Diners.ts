import type * as Phaser from 'phaser';
import { GUESTS } from '@/content/maps/banquet';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { addGlow } from '../effects/light';
import { banquetArt } from './art';

interface Diner {
  image: Phaser.GameObjects.Image;
  seat: Point;
  isChild: boolean;
  isGone: boolean;
}

/** Quem está à mesa. Gula engole um por um para se curar, e todos voltam no fim. */
export class Diners {
  private readonly list: Diner[];
  private flying: { diner: Diner; glow: Phaser.GameObjects.Image } | undefined;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly front: number,
    isEating: boolean,
  ) {
    this.list = GUESTS.map(({ kind, x, y }, i) => {
      const image = scene.add.image(x, y, banquetArt(kind)).setOrigin(0.5, 1).setDepth(front);
      const diner = { image, seat: { x, y }, isChild: kind === 'guest-kid', isGone: false };
      if (isEating) this.chew(diner, i);
      return diner;
    });
  }

  /** Alguém sai da cadeira, puxado pela barriga aberta. A criança, nunca. */
  take(near: Point): boolean {
    if (this.flying) return false;
    const left = this.list.filter(({ isGone, isChild }) => !isGone && !isChild);
    const [diner] = left.sort((a, b) => Math.abs(a.seat.x - near.x) - Math.abs(b.seat.x - near.x));
    if (!diner) return false;
    this.scene.tweens.killTweensOf(diner.image);
    const { x, y } = diner.image;
    const glow = addGlow(this.scene, x, y - 40, {
      radius: 60,
      alpha: 0.35,
      depth: this.front + 1,
      color: 0x6ef3e0,
    });
    this.flying = { diner, glow };
    playSound('shimmer');
    return true;
  }

  /** `share` vai de 0, na cadeira, a 1, na boca. */
  fly(share: number, mouth: Point): void {
    if (!this.flying) return;
    const { diner, glow } = this.flying;
    const { image, seat } = diner;
    const k = share * share;
    image
      .setPosition(
        seat.x + (mouth.x - seat.x) * k + Math.sin(share * 40) * 2,
        seat.y + (mouth.y + 40 - seat.y) * k - Math.sin(share * Math.PI) * 46,
      )
      .setScale(1 - k * 0.55)
      .setAngle(Math.sin(share * 22) * 14);
    glow.setPosition(image.x, image.y - 34);
  }

  swallow(): void {
    if (!this.flying) return;
    const { diner, glow } = this.flying;
    diner.isGone = true;
    diner.image.setVisible(false);
    glow.destroy();
    this.flying = undefined;
  }

  /** Cuspido de volta para a cadeira. */
  spit(): void {
    if (!this.flying) return;
    const { diner, glow } = this.flying;
    glow.destroy();
    this.flying = undefined;
    this.sit(diner, 420);
  }

  returnAll(): void {
    this.spit();
    this.list.forEach((diner, i) => {
      if (!diner.isGone) return;
      diner.isGone = false;
      diner.image
        .setVisible(true)
        .setAlpha(0)
        .setPosition(diner.seat.x, diner.seat.y - 60);
      this.sit(diner, 700 + i * 120);
    });
  }

  /** Param de mastigar. */
  calm(): void {
    for (const { image, seat } of this.list) {
      this.scene.tweens.killTweensOf(image);
      image.setPosition(seat.x, seat.y).setScale(1).setAngle(0).setAlpha(1);
    }
  }

  private sit(diner: Diner, duration: number): void {
    const { x, y } = diner.seat;
    this.scene.tweens.add({
      targets: diner.image,
      x,
      y,
      scale: 1,
      angle: 0,
      alpha: 1,
      duration,
      ease: 'Bounce.easeOut',
      onComplete: () => this.chew(diner, 1),
    });
  }

  private chew({ image, seat }: Diner, i: number): void {
    this.scene.tweens.add({
      targets: image,
      y: seat.y + 3,
      duration: 330 + i * 24,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }
}
