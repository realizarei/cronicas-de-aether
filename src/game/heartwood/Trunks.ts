import type * as Phaser from 'phaser';
import { TRUNKS } from '@/content/maps/heartwood';
import { playSparks } from '../combat/combatEffects';
import { EMBERS, heartArt } from './stage';

const SUNK = 120;
const WARM = [0xffffff, 0xff9a7a];

interface Trunk {
  image: Phaser.GameObjects.Image;
  top: number;
  up: boolean;
  /** Tempo até o golpe, enquanto avisa. */
  warning: number;
}

/** Os três troncos em que se luta. Cada um pode tremer, afundar e voltar. */
export class Trunks {
  private readonly trunks: Trunk[];

  constructor(private readonly scene: Phaser.Scene) {
    this.trunks = TRUNKS.map(({ x, y, ry }, i) => {
      const top = y - ry - 6;
      const image = scene.add
        .image(x, top, heartArt(i === 1 ? 'trunk-middle' : 'trunk-side'))
        .setOrigin(0.5, 0)
        .setDepth(0.5);
      return { image, top, up: true, warning: 0 };
    });
  }

  isUp(index: number): boolean {
    return this.trunks[index]?.up ?? false;
  }

  /** Avermelha e treme cada vez mais, até o golpe. */
  warn(index: number, ms: number): void {
    const trunk = this.trunks[index];
    if (trunk) trunk.warning = ms;
  }

  update(deltaMs: number): void {
    for (const trunk of this.trunks) {
      if (trunk.warning <= 0) continue;
      trunk.warning -= deltaMs;
      const blink = Math.floor(trunk.warning / Math.max(60, trunk.warning / 7)) % 2;
      trunk.image.setTint(trunk.warning > 0 ? (WARM[blink] ?? 0xffffff) : 0xffffff);
      if (trunk.up)
        trunk.image.y = trunk.top + (trunk.warning > 0 ? Math.round(Math.random() * 2 - 1) : 0);
    }
  }

  sink(index: number, ms: number): void {
    const trunk = this.trunks[index];
    const plan = TRUNKS[index];
    if (!trunk || !plan) return;
    trunk.up = false;
    trunk.warning = 0;
    trunk.image.setTint(0x8a6aa0);
    for (const side of [-1, 0, 1])
      playSparks(this.scene, { x: plan.x + side * 60, y: plan.y }, EMBERS, 18, plan.y + 60);
    this.scene.tweens.add({
      targets: trunk.image,
      y: trunk.top + SUNK,
      duration: 420,
      ease: 'Quad.easeIn',
    });
    this.scene.tweens.add({
      targets: trunk.image,
      y: trunk.top,
      delay: ms,
      duration: 700,
      ease: 'Back.easeOut',
      onStart: () => trunk.image.clearTint(),
      onComplete: () => {
        trunk.up = true;
      },
    });
  }
}
