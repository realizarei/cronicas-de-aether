import type * as Phaser from 'phaser';
import { SKYFALL } from '@/content/maps/altoraio';
import { TEMPEST } from '@/content/tempest';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { skyArt } from './art';

const DUST = [0xece4e0, 0xc0b4c0, 0x8f86a2];
const EVERY = { rock: 1250, firm: 4300 };
const STEP_REACH = 40;

interface Piece {
  image: Phaser.GameObjects.Image;
  glow?: Phaser.GameObjects.Image;
  isFirm: boolean;
  radius: number;
  speed: number;
  drift: number;
  spin: number;
}

/** Pedaços de ilha caindo mais devagar que o jogador: para ele, sobem. Os de capim aguentam um pé. */
export class Wreckage {
  private pieces: Piece[] = [];
  private rockIn = 900;
  private firmIn = 1500;

  constructor(private readonly scene: Phaser.Scene) {}

  update(deltaMs: number, hero: Target): void {
    this.rockIn -= deltaMs;
    this.firmIn -= deltaMs;
    if (this.rockIn <= 0) {
      this.rockIn = EVERY.rock * (0.7 + Math.random() * 0.6);
      this.spawn(false);
    }
    if (this.firmIn <= 0) {
      this.firmIn = EVERY.firm;
      this.spawn(true);
    }
    this.pieces = this.pieces.filter((piece) => this.move(piece, deltaMs, hero));
  }

  /** Vários de uma vez, na direção do jogador. */
  shower(count: number, around: number): void {
    for (let i = 0; i < count; i++)
      this.scene.time.delayedCall(i * 130, () =>
        this.spawn(false, around + (Math.random() - 0.5) * 300),
      );
  }

  /** O destroço em que dá para pisar agora. */
  footing({ x, y }: Point): Point | undefined {
    const piece = this.pieces.find(
      ({ image, isFirm }) => isFirm && Math.hypot(image.x - x, image.y - 16 - y) < STEP_REACH,
    );
    return piece?.image;
  }

  clear(): void {
    for (const { image, glow } of this.pieces) {
      image.destroy();
      glow?.destroy();
    }
    this.pieces = [];
  }

  private spawn(isFirm: boolean, x = 90 + Math.random() * (SKYFALL.width - 180)): void {
    const isBig = !isFirm && Math.random() > 0.6;
    const y = SKYFALL.height + 50;
    const image = this.scene.add.image(x, y, skyArt(isFirm ? 'firm' : isBig ? 'rock-big' : 'rock'));
    const piece: Piece = {
      image,
      isFirm,
      radius: isBig ? 24 : 17,
      speed: isFirm ? 78 : 170 + Math.random() * 110,
      drift: (Math.random() - 0.5) * 24,
      spin: isFirm ? 0 : (Math.random() - 0.5) * 200,
    };
    if (isFirm)
      piece.glow = addGlow(this.scene, x, y, {
        radius: 50,
        alpha: 0.7,
        depth: 2,
        color: 0x9ff0a0,
      });
    this.pieces.push(piece);
  }

  private move(piece: Piece, deltaMs: number, hero: Target): boolean {
    const { image, glow, isFirm, radius, speed, drift, spin } = piece;
    const seconds = deltaMs / 1000;
    image.x += drift * seconds;
    image.y -= speed * seconds;
    image.angle += spin * seconds;
    image.setDepth(isFirm ? image.y - 40 : image.y + 8);
    glow?.setPosition(image.x, image.y - 8);
    const { x, y } = hero.center;
    const isHit = !isFirm && Math.hypot(x - image.x, y - image.y) < radius + 5;
    if (isHit) {
      hero.hurt({
        damage: TEMPEST.damage.rock,
        critical: false,
        from: { x: image.x, y: image.y },
        knockback: 170,
      });
      playSound('stomp');
      playSparks(this.scene, image, DUST, 16, image.y + 20);
    }
    if (!isHit && image.y > -60) return true;
    image.destroy();
    glow?.destroy();
    return false;
  }
}
