import type * as Phaser from 'phaser';
import { GULA } from '@/content/gula';
import { BANQUET } from '@/content/maps/banquet';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { banquetArt, CRUMB_COLORS } from './art';

/** A varrida: aviso, velocidade e a largura dos dentes, em pixels. */
const RAKE = { warnMs: 950, speed: 430, reach: 24 };

const LANE_WARN_MS = 900;
const ROLL_SPEED = 330;
const DONUT_REACH = 20;
const DONUT_LIFT = 17;
const MARGIN = 60;

interface Rake {
  side: 1 | -1;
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

/** O garfo que varre a mesa e as rosquinhas que atravessam a mesa rolando. */
export class Cutlery {
  private rakes: Rake[] = [];
  private donuts: Donut[] = [];
  private readonly marks: Phaser.GameObjects.Graphics;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly hero: Target,
  ) {
    this.marks = scene.add.graphics().setDepth(2);
  }

  /** O garfo do tamanho da mesa atravessa tudo. Só pulando. */
  sweep(side: 1 | -1, delay = 0): void {
    const { top, bottom } = BANQUET.table;
    const image = this.scene.add
      .image(side > 0 ? -MARGIN : BANQUET.width + MARGIN, (top + bottom) / 2, banquetArt('rake'))
      .setFlipX(side < 0)
      .setDepth(4);
    this.rakes.push({ side, time: -delay, image, hasHit: false });
  }

  roll(y: number, side: 1 | -1): void {
    const x = side > 0 ? -MARGIN : BANQUET.width + MARGIN;
    const image = this.scene.add.image(x, y - DONUT_LIFT, banquetArt('donut')).setDepth(y);
    this.donuts.push({ y, side, time: 0, image, hasHit: false });
  }

  update(deltaMs: number): void {
    this.marks.clear();
    this.rakes = this.rakes.filter((rake) => this.rake(rake, deltaMs));
    this.donuts = this.donuts.filter((donut) => this.spin(donut, deltaMs));
  }

  clear(): void {
    this.marks.clear();
    for (const { image } of [...this.rakes, ...this.donuts]) image.destroy();
    this.rakes = [];
    this.donuts = [];
  }

  private rake(rake: Rake, deltaMs: number): boolean {
    const { side, image } = rake;
    const before = rake.time;
    rake.time += deltaMs;
    if (rake.time < 0) return true;
    const { top, bottom } = BANQUET.floor;
    if (rake.time < RAKE.warnMs) {
      const edge = side > 0 ? 0 : BANQUET.width;
      const share = rake.time / RAKE.warnMs;
      this.marks.fillStyle(0xff5a6a, 0.1 + Math.abs(Math.sin(rake.time / 90)) * 0.14);
      this.marks.fillRect(0, top - 14, BANQUET.width, bottom - top + 24);
      // Setas correndo para o lado em que o garfo vai.
      this.marks.lineStyle(4, 0xffe07a, 0.8);
      for (let i = 0; i < 9 * share; i++) {
        const x = edge + side * (40 + i * 108);
        for (const y of [286, 324, 362])
          this.marks
            .lineBetween(x, y - 9, x + side * 11, y)
            .lineBetween(x + side * 11, y, x, y + 9);
      }
      return true;
    }
    if (before < RAKE.warnMs) playSound('drill');
    image.x += (side * RAKE.speed * deltaMs) / 1000;
    const front = image.x + side * 30;
    for (const y of [262, 320, 378])
      if (Math.random() < 0.4) playSparks(this.scene, { x: front, y }, CRUMB_COLORS, 2, 5);
    const { center } = this.hero;
    if (!rake.hasHit && Math.abs(center.x - front) < RAKE.reach) {
      rake.hasHit = true;
      this.wound(GULA.damage.sweep, { x: center.x - side * 30, y: center.y }, 320);
    }
    const isGone = side > 0 ? image.x > BANQUET.width + MARGIN : image.x < -MARGIN;
    if (isGone) image.destroy();
    return !isGone;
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

  private wound(damage: number, from: Point, knockback = 200): void {
    if (this.hero.alive) this.hero.hurt({ damage, critical: false, from, knockback });
  }
}
