import type * as Phaser from 'phaser';
import { MOTHER } from '@/content/heartwood';
import { HEARTWOOD } from '@/content/maps/heartwood';
import type { Hit, Shot } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { flash, floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { HealthBar } from '../entities/HealthBar';
import { EMBERS, type Grove, heartArt } from './stage';

const SEED: Shot = { look: 'brasa', speed: 120, range: 190, radius: 5 };
const SHOOT_EVERY = 2700;
const SIGHT = 135;
const DROP_EVERY = 420;

/** Flor da sede: enquanto vive, devolve vida à árvore. */
export class Thirst implements Target {
  readonly radius = 17;
  private health = MOTHER.thirst.health;
  private readonly image: Phaser.GameObjects.Image;
  private readonly glow: Phaser.GameObjects.Image;
  private readonly bar: HealthBar;
  private shootIn = 1400 + Math.random() * 900;
  private dropIn = 0;

  constructor(
    private readonly grove: Grove,
    private readonly spot: Point,
  ) {
    const { scene } = grove;
    this.image = scene.add
      .image(spot.x, spot.y, heartArt('thirst'))
      .setOrigin(0.5, 1)
      .setDepth(spot.y)
      .setScale(0);
    this.glow = addGlow(scene, spot.x, spot.y - 38, {
      radius: 40,
      alpha: 0.6,
      depth: spot.y + 1,
      color: 0xff7a3c,
    });
    this.bar = new HealthBar(scene);
    scene.tweens.add({ targets: this.image, scale: 1, duration: 700, ease: 'Back.easeOut' });
  }

  get center(): Point {
    return { x: this.spot.x, y: this.spot.y - 28 };
  }

  get alive(): boolean {
    return this.health > 0;
  }

  update(deltaMs: number): void {
    if (!this.alive) return;
    this.shootIn -= deltaMs;
    this.dropIn -= deltaMs;
    if (this.dropIn <= 0) {
      this.dropIn = DROP_EVERY;
      this.sendDrop();
    }
    const { hero, target, shots } = this.grove;
    const { x, y } = this.center;
    if (this.shootIn > 0 || Math.hypot(hero.x - x, hero.y - y) > SIGHT) return;
    this.shootIn = SHOOT_EVERY;
    const aim = Math.atan2(target.center.y - y, target.center.x - x);
    for (const turn of [-0.32, 0, 0.32])
      shots.fire(
        SEED,
        { x, y },
        aim + turn,
        () => [target],
        (who, from) =>
          who.hurt({ damage: MOTHER.damage.seed, critical: false, from, knockback: 80 }),
      );
  }

  hurt({ damage, critical }: Hit): void {
    if (!this.alive) return;
    this.health -= damage;
    const { scene } = this.grove;
    const { x, y } = this.center;
    floatText(scene, { x, y: y - 24 }, `${damage}`, critical ? '#ffd34d' : '#ffffff', critical);
    playSparks(scene, { x, y }, EMBERS, critical ? 14 : 8, this.spot.y + 2);
    flash(this.image);
    this.bar.show(x, y - 38, this.health / MOTHER.thirst.health, this.spot.y + 2);
    if (this.alive) return;
    playSparks(scene, { x, y }, EMBERS, 34, this.spot.y + 40);
    this.destroy();
  }

  /** Uma gota de luz sobe da flor até a boca da árvore. */
  private sendDrop(): void {
    const { scene } = this.grove;
    const { x, y } = this.center;
    const drop = addGlow(scene, x, y, { radius: 14, alpha: 0.9, depth: 1, color: 0xffb84d });
    scene.tweens.add({
      targets: drop,
      x: HEARTWOOD.face.x,
      y: HEARTWOOD.face.y + 80,
      duration: 900,
      ease: 'Sine.easeIn',
      onComplete: () => drop.destroy(),
    });
  }

  destroy(): void {
    this.health = 0;
    this.image.destroy();
    this.glow.destroy();
    this.bar.destroy();
  }
}
