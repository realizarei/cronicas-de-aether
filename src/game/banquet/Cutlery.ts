import type * as Phaser from 'phaser';
import { GULA } from '@/content/gula';
import { BANQUET } from '@/content/maps/banquet';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { playSparks, SQUASH } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { drawMark } from '../mine/art';
import { banquetArt, CRUMB_COLORS } from './art';

const AIM_MS = 780;
const FALL_MS = 130;
const STUCK_MS = 620;
const FORK_RADIUS = 24;
const FALL = 200;

const LANE_WARN_MS = 900;
const ROLL_SPEED = 330;
const DONUT_REACH = 20;
const DONUT_LIFT = 17;
const MARGIN = 60;

interface Fork {
  at: Point;
  time: number;
  image: Phaser.GameObjects.Image;
  hasHit: boolean;
}

interface Donut {
  y: number;
  side: 1 | -1;
  time: number;
  image: Phaser.GameObjects.Image;
  hasHit: boolean;
}

/** Garfos que caem do alto e rosquinhas que atravessam a mesa rolando. */
export class Cutlery {
  private forks: Fork[] = [];
  private donuts: Donut[] = [];
  private readonly marks: Phaser.GameObjects.Graphics;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly hero: Target,
  ) {
    this.marks = scene.add.graphics().setDepth(2);
  }

  stab(at: Point): void {
    const image = this.scene.add
      .image(at.x, at.y - FALL, banquetArt('fork'))
      .setOrigin(0.5, 1)
      .setDepth(at.y + 1)
      .setVisible(false);
    this.forks.push({ at, time: 0, image, hasHit: false });
  }

  roll(y: number, side: 1 | -1): void {
    const x = side > 0 ? -MARGIN : BANQUET.width + MARGIN;
    const image = this.scene.add.image(x, y - DONUT_LIFT, banquetArt('donut')).setDepth(y);
    this.donuts.push({ y, side, time: 0, image, hasHit: false });
  }

  update(deltaMs: number): void {
    this.marks.clear();
    this.forks = this.forks.filter((fork) => this.drop(fork, deltaMs));
    this.donuts = this.donuts.filter((donut) => this.spin(donut, deltaMs));
  }

  clear(): void {
    this.marks.clear();
    for (const { image } of [...this.forks, ...this.donuts]) image.destroy();
    this.forks = [];
    this.donuts = [];
  }

  private drop(fork: Fork, deltaMs: number): boolean {
    const { at, image } = fork;
    const before = fork.time;
    fork.time += deltaMs;
    if (fork.time < AIM_MS) {
      drawMark(this.marks, at.x, at.y, FORK_RADIUS, fork.time / AIM_MS);
      return true;
    }
    const fall = Math.min(1, (fork.time - AIM_MS) / FALL_MS);
    image.setVisible(true).setY(at.y + 6 - (1 - fall) * FALL);
    if (fall === 1 && before < AIM_MS + FALL_MS) {
      playSound('stomp');
      this.scene.cameras.main.shake(130, 0.005);
      playSparks(this.scene, { x: at.x, y: at.y - 4 }, CRUMB_COLORS, 16, at.y + 2);
      const { center } = this.hero;
      if (Math.hypot(center.x - at.x, (center.y + 13 - at.y) / SQUASH) < FORK_RADIUS)
        this.wound(GULA.damage.fork, at);
    }
    if (fork.time < AIM_MS + FALL_MS + STUCK_MS) return true;
    this.scene.tweens.add({
      targets: image,
      y: at.y - FALL,
      alpha: 0,
      duration: 260,
      onComplete: () => image.destroy(),
    });
    return false;
  }

  private spin(donut: Donut, deltaMs: number): boolean {
    const { y, side, image } = donut;
    donut.time += deltaMs;
    if (donut.time < LANE_WARN_MS) {
      const share = donut.time / LANE_WARN_MS;
      const blink = 0.12 + Math.abs(Math.sin(donut.time / 90)) * 0.14;
      const from = side > 0 ? 0 : BANQUET.width;
      this.marks
        .fillStyle(0xff9bab, blink)
        .fillRect(0, y - 18, BANQUET.width, 36)
        .lineStyle(3, 0xffe07a, 0.9)
        .lineBetween(from, y, from + side * BANQUET.width * share, y);
      return true;
    }
    const x = image.x + side * ROLL_SPEED * (deltaMs / 1000);
    image.setX(x).setAngle(image.angle + side * deltaMs * 0.55);
    if (Math.random() < 0.3) playSparks(this.scene, { x, y }, CRUMB_COLORS, 1, y - 1);
    const { center } = this.hero;
    const near = Math.abs(center.x - x) < DONUT_REACH && Math.abs(center.y + 13 - y) < DONUT_REACH;
    if (near && !donut.hasHit) {
      donut.hasHit = true;
      this.wound(GULA.damage.donut, { x: x - side * 20, y });
    }
    const isGone = side > 0 ? x > BANQUET.width + MARGIN : x < -MARGIN;
    if (isGone) image.destroy();
    return !isGone;
  }

  private wound(damage: number, from: Point): void {
    if (this.hero.alive) this.hero.hurt({ damage, critical: false, from, knockback: 200 });
  }
}
