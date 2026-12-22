import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { createShotSprite, playSparks, SQUASH } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { drawMark, EMBER_LIGHT, FIRE_COLORS, mineArt } from './art';

const FLIGHT_MS = 780;
const PEAK = 62;
const BLAST = 25;
const BURN = 15;
const FLAME_FPS = 12;

interface Flying {
  sprite: Phaser.GameObjects.Sprite;
  from: Point;
  to: Point;
  time: number;
  damage: number;
  burnMs: number;
}

interface Flame {
  sprite: Phaser.GameObjects.Sprite;
  glow: Phaser.GameObjects.Image;
  at: Point;
  left: number;
  damage: number;
  hasHit: boolean;
}

/** Fogo da mina: colunas que saem do chão e brasas jogadas pelo alto. */
export class Fires {
  private flying: Flying[] = [];
  private flames: Flame[] = [];
  private readonly marks: Phaser.GameObjects.Graphics;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly hero: Target,
  ) {
    this.marks = scene.add.graphics().setDepth(3);
    const key = mineArt('flame');
    if (!scene.anims.exists(key))
      scene.anims.create({
        key,
        frames: scene.anims.generateFrameNumbers(key, { start: 0, end: 3 }),
        frameRate: FLAME_FPS,
        repeat: -1,
      });
  }

  /** Acende uma coluna de fogo. Cada uma queima o jogador uma vez só. */
  light(at: Point, ms: number, damage: number): void {
    const sprite = this.scene.add
      .sprite(at.x, at.y + 5, mineArt('flame'))
      .setOrigin(0.5, 1)
      .setDepth(at.y + 1)
      .setScale(1, 0.2)
      .play(mineArt('flame'));
    this.scene.tweens.add({ targets: sprite, scaleY: 1, duration: 110, ease: 'Back.easeOut' });
    const glow = addGlow(this.scene, at.x, at.y - 18, {
      radius: 46,
      alpha: 0.6,
      depth: at.y + 2,
      color: EMBER_LIGHT,
    });
    this.flames.push({ sprite, glow, at, left: ms, damage, hasHit: false });
  }

  /** Joga uma brasa em arco. Onde ela cai, o chão pega fogo por um tempo. */
  toss(from: Point, to: Point, damage: number, burnMs = 1500): void {
    const sprite = createShotSprite(this.scene, 'brasa', from, 0).setScale(1.3);
    this.flying.push({ sprite, from, to, time: 0, damage, burnMs });
  }

  update(deltaMs: number): void {
    this.marks.clear();
    this.flying = this.flying.filter((ember) => this.fly(ember, deltaMs));
    this.flames = this.flames.filter((flame) => this.burn(flame, deltaMs));
  }

  clear(): void {
    this.marks.clear();
    for (const { sprite } of this.flying) sprite.destroy();
    for (const flame of this.flames) this.quench(flame);
    this.flying = [];
    this.flames = [];
  }

  private reach({ x, y }: Point): number {
    const { center } = this.hero;
    return Math.hypot(center.x - x, (center.y + 13 - y) / SQUASH);
  }

  private wound(damage: number, from: Point): void {
    this.hero.hurt({ damage, critical: false, from, knockback: 130 });
  }

  private fly(ember: Flying, deltaMs: number): boolean {
    ember.time += deltaMs;
    const k = Math.min(1, ember.time / FLIGHT_MS);
    const { from, to, sprite, damage, burnMs } = ember;
    drawMark(this.marks, to.x, to.y, BLAST, k);
    const ground = from.y + (to.y - from.y) * k;
    sprite
      .setPosition(from.x + (to.x - from.x) * k, ground - Math.sin(k * Math.PI) * PEAK - 6)
      .setDepth(ground + 20);
    if (k < 1) return true;
    sprite.destroy();
    playSound('pop');
    playSparks(this.scene, { x: to.x, y: to.y - 6 }, FIRE_COLORS, 14, to.y + 2);
    if (this.hero.alive && this.reach(to) < BLAST) this.wound(damage, to);
    if (burnMs) this.light(to, burnMs, Math.round(damage * 0.7));
    return false;
  }

  private burn(flame: Flame, deltaMs: number): boolean {
    flame.left -= deltaMs;
    if (!flame.hasHit && this.hero.alive && this.reach(flame.at) < BURN) {
      flame.hasHit = true;
      this.wound(flame.damage, flame.at);
    }
    if (flame.left > 0) return true;
    this.quench(flame);
    return false;
  }

  private quench({ sprite, glow }: Flame): void {
    this.scene.tweens.add({
      targets: [sprite, glow],
      alpha: 0,
      scaleX: 0.5,
      duration: 160,
      onComplete: () => {
        sprite.destroy();
        glow.destroy();
      },
    });
  }
}
