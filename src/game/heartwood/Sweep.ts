import type * as Phaser from 'phaser';
import { MOTHER } from '@/content/heartwood';
import { playSound } from '@/shared/audio/playSound';
import { playSparks } from '../combat/combatEffects';
import { BARK, type Grove, onFloor } from './stage';

const WARN_MS = 950;
const CROSS_MS = 1150;
const HALF = 10;
const [DARK, BODY, LIGHT] = [0x19172e, 0x566069, 0xa9ab98];

/** Uma raiz varre o tronco de ponta a ponta. Dá para pular ou rolar por cima. */
export class Sweep {
  private readonly art: Phaser.GameObjects.Graphics;
  private time = 0;
  private hasHit = false;
  isGone = false;

  constructor(
    private readonly grove: Grove,
    private readonly trunk: number,
    private readonly side: 1 | -1,
  ) {
    this.art = grove.scene.add.graphics();
    playSound('warn');
  }

  update(deltaMs: number): void {
    if (this.isGone) return;
    this.time += deltaMs;
    const { x, y, rx, ry } = onFloor(this.trunk);
    this.art.clear();
    if (this.time < WARN_MS) {
      // A borda por onde ela vem treme e acende.
      const share = this.time / WARN_MS;
      const from = x - this.side * rx;
      this.art.setDepth(2).fillStyle(0xffb84d, 0.12 + share * 0.3);
      for (let i = 0; i < 4; i++) {
        const ahead = from + this.side * (14 + i * 22);
        const tall = this.tallAt(ahead, x, rx, ry);
        const blink = Math.floor(this.time / 130) % 4 === i ? 1 : 0.35;
        this.art
          .fillStyle(0xffb84d, 0.4 * blink * share)
          .fillTriangle(ahead, y - tall * 0.5, ahead, y + tall * 0.5, ahead + this.side * 12, y);
      }
      return;
    }
    const share = (this.time - WARN_MS) / CROSS_MS;
    if (share >= 1) {
      this.destroy();
      return;
    }
    const at = x + this.side * rx * (share * 2 - 1);
    this.draw(at, y, this.tallAt(at, x, rx, ry));
    this.strike(at);
  }

  private tallAt(at: number, x: number, rx: number, ry: number): number {
    return ry * Math.sqrt(Math.max(0, 1 - ((at - x) / rx) ** 2)) + 4;
  }

  /** Uma corcova de raiz atravessada, com a ponta de cada lado enterrada. */
  private draw(at: number, y: number, tall: number): void {
    const { scene } = this.grove;
    this.art.setDepth(y);
    const wave = (k: number) => Math.sin(k * 5 + this.time / 70) * 4;
    for (const [grow, color, up] of [
      [4, DARK, 0],
      [1.5, BODY, 1],
      [-3.5, LIGHT, 4],
    ] as const) {
      this.art.fillStyle(color, 1);
      for (let k = -1; k <= 1; k += 0.08) {
        const arch = Math.cos((k * Math.PI) / 2);
        this.art.fillCircle(
          at + wave(k),
          y + k * tall - arch * 13 - up,
          Math.max(1, 6 + arch * 3 + grow),
        );
      }
    }
    if (Math.random() < 0.4)
      playSparks(scene, { x: at, y: y + (Math.random() * 2 - 1) * tall }, BARK, 3, y + 1);
  }

  private strike(at: number): void {
    const { hero, target, heroTrunk, isVaulting } = this.grove;
    if (this.hasHit || isVaulting() || heroTrunk() !== this.trunk) return;
    if (Math.abs(hero.x - at) > HALF + 4) return;
    // Quem pula ou rola passa: `hurt` devolve isso sozinho, e a raiz continua.
    target.hurt({
      damage: MOTHER.damage.sweep,
      critical: false,
      from: { x: at - this.side * 12, y: hero.y - 13 },
      knockback: 190,
    });
    this.hasHit = Math.abs(hero.x - at) < 4;
  }

  destroy(): void {
    this.isGone = true;
    this.art.destroy();
  }
}
