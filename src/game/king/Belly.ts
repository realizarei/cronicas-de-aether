import type * as Phaser from 'phaser';
import { KING } from '@/content/king';
import { BELLY } from '@/content/maps/throne';
import type { Hit, Shot } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { flash, playSparks, SQUASH } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { type Act, type Fight, GOO_COLORS, KING_ART, showDamage } from './fight';

const DROP: Shot = { look: 'gosma', speed: 72, range: 240, radius: 6 };
/** Poucas gotas por roda: de perto, os vãos ainda deixam passar uma pessoa. */
const RING = 8;
const BEAT_WARNING = 380;
const ACID_WARNING = 950;
const ACID_RADIUS = 27;
const HEART: Point = { x: BELLY.x + BELLY.heart.x, y: BELLY.heart.y };

interface Acid extends Point {
  age: number;
  image: Phaser.GameObjects.Ellipse;
  fill: Phaser.GameObjects.Ellipse;
}

/** Segundo ato: dentro do Rei, contra o coração que prende a Estrela. */
export class Belly implements Act, Target {
  readonly radius = 24;
  private readonly heart: Phaser.GameObjects.Sprite;
  private readonly glow: Phaser.GameObjects.Image;
  private acids: Acid[] = [];
  private beat = 1500;
  private drip = 2600;
  private beats = 0;
  private broken = false;

  constructor(
    private readonly fight: Fight,
    private readonly onBreak: () => void,
  ) {
    const { scene } = fight;
    this.heart = scene.add
      .sprite(HEART.x, HEART.y, KING_ART.heart)
      .setOrigin(0.5, 0.92)
      .setDepth(HEART.y);
    const key = `${KING_ART.heart}-beat`;
    if (!scene.anims.exists(key))
      scene.anims.create({
        key,
        frames: scene.anims.generateFrameNumbers(KING_ART.heart, { start: 0, end: 3 }),
        frameRate: 7,
        repeat: -1,
      });
    this.heart.play(key);
    this.glow = addGlow(scene, HEART.x, HEART.y - 26, {
      radius: 90,
      alpha: 0.45,
      depth: HEART.y + 1,
    });
  }

  get center(): Point {
    return { x: HEART.x, y: HEART.y - 24 };
  }

  get alive(): boolean {
    return !this.broken;
  }

  targets(): readonly Target[] {
    return [this];
  }

  update(deltaMs: number): void {
    this.beat -= deltaMs;
    this.drip -= deltaMs;
    // O brilho cresce logo antes de cada batida.
    const warning = Math.max(0, 1 - this.beat / BEAT_WARNING);
    this.glow.setAlpha(0.45 + warning * 0.55);
    if (this.beat <= 0) this.pulse();
    if (this.drip <= 0) {
      this.drip = 1500;
      this.addAcid(this.fight.hero);
      const angle = Math.random() * Math.PI * 2;
      this.addAcid({ x: HEART.x + Math.cos(angle) * 120, y: HEART.y + Math.sin(angle) * 70 });
    }
    this.updateAcids(deltaMs);
    this.pushHeroOut();
  }

  hurt(hit: Hit): void {
    if (this.broken) return;
    showDamage(this.fight, hit, HEART.x, HEART.y - 56, HEART.y + 2);
    flash(this.heart, 0xffffff, 60);
    if (!this.fight.wound(hit.damage, KING.burstAt)) return;
    this.broken = true;
    this.heart.stop();
    this.onBreak();
  }

  /** Cada batida solta uma roda de gosma. A seguinte passa nos vãos da anterior. */
  private pulse(): void {
    this.beat = 1450;
    this.beats += 1;
    const { shots, target, scene } = this.fight;
    const from = { x: HEART.x, y: HEART.y - 14 };
    for (let i = 0; i < RING; i++) {
      const angle = ((i + (this.beats % 2) / 2) / RING) * Math.PI * 2;
      shots.fire(
        DROP,
        from,
        angle,
        () => [target],
        (hero, origin) =>
          hero.hurt({ damage: KING.damage.glob, critical: false, from: origin, knockback: 90 }),
      );
    }
    scene.cameras.main.shake(90, 0.003);
  }

  private addAcid({ x, y }: Point): void {
    const size = ACID_RADIUS * 2;
    const { scene } = this.fight;
    const image = scene.add
      .ellipse(x, y, size, size * SQUASH)
      .setStrokeStyle(2, 0xf6ff9a)
      .setDepth(1);
    const fill = scene.add
      .ellipse(x, y, size, size * SQUASH, 0xd9f04a, 0.45)
      .setDepth(1)
      .setScale(0);
    this.acids.push({ x, y, age: 0, image, fill });
  }

  private updateAcids(deltaMs: number): void {
    const { hero, target, scene } = this.fight;
    this.acids = this.acids.filter((acid) => {
      acid.age += deltaMs;
      acid.fill.setScale(Math.min(1, acid.age / ACID_WARNING));
      if (acid.age < ACID_WARNING) return true;
      const { x, y } = acid;
      playSparks(scene, { x, y }, [0xf6ff9a, 0xd9f04a, ...GOO_COLORS], 18, y + ACID_RADIUS);
      if (Math.hypot(hero.x - x, (hero.y - y) / SQUASH) < ACID_RADIUS)
        target.hurt({ damage: KING.damage.acid, critical: false, from: { x, y }, knockback: 120 });
      acid.image.destroy();
      acid.fill.destroy();
      return false;
    });
  }

  private pushHeroOut(): void {
    const { hero } = this.fight;
    const dx = hero.x - HEART.x;
    const dy = (hero.y - HEART.y + 4) / 0.5;
    const distance = Math.hypot(dx, dy);
    if (distance >= 25 || distance === 0) return;
    hero.x = HEART.x + (dx / distance) * 25;
    hero.y = HEART.y - 4 + (dy / distance) * 12.5;
  }

  destroy(): void {
    for (const { image, fill } of this.acids) {
      image.destroy();
      fill.destroy();
    }
    this.acids = [];
    this.heart.destroy();
    this.glow.destroy();
  }
}
