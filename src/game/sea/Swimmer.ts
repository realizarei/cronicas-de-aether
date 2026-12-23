import type * as Phaser from 'phaser';
import { hasSeaBreath, progressStore } from '@/shared/stores/progressStore';
import { Tide } from './Tide';

const FRAME = 56;
/** Quanto do corpo some na água funda. */
const SUNK = 21;
const DIP = 10;
const RING_MS = 620;

/** Mostra quem nada afundado até o peito, com anéis em volta, quando ele está na água. */
export class Swimmer {
  private rest = 0;
  private wasIn = false;
  private wasWalking = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly hero: Phaser.GameObjects.Sprite,
  ) {}

  /** `depth` vai de 0, no seco, a 1, na água cheia. */
  update(deltaMs: number, level: number): void {
    // Com o fôlego da Hidra se anda pelo fundo, com a água por cima.
    const isWalking = level > 0.4 && hasSeaBreath(progressStore.getState());
    if (isWalking !== this.wasWalking) {
      this.wasWalking = isWalking;
      if (isWalking) this.hero.setTint(0x9fdcf0);
      else this.hero.clearTint();
    }
    const depth = isWalking ? 0 : level;
    const sunk = Math.round(SUNK * depth);
    if (!sunk) {
      if (this.wasIn) this.hero.setCrop().setOrigin(0.5, 1);
      this.wasIn = false;
      return;
    }
    this.wasIn = true;
    const bob = Math.round(Math.sin(this.scene.time.now / 300) * depth);
    this.hero.setCrop(0, 0, FRAME, FRAME - sunk).setOrigin(0.5, 1 - (DIP * depth + bob) / FRAME);
    this.rest -= deltaMs;
    if (this.rest > 0 || depth < 0.4) return;
    this.rest = RING_MS;
    const ring = this.scene.add
      .ellipse(this.hero.x, this.hero.y - 6, 22, 9)
      .setStrokeStyle(1, 0xffffff, 0.9)
      .setDepth(Tide.DEPTH + 0.1);
    this.scene.tweens.add({
      targets: ring,
      scale: 1.9,
      alpha: 0,
      duration: 900,
      onComplete: () => ring.destroy(),
    });
  }
}
