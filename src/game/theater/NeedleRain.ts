import type * as Phaser from 'phaser';
import { PUPPETEER } from '@/content/puppeteer';
import { keepInside, type Point } from '@/core/movement/ellipse';
import { playSparks, SQUASH } from '../combat/combatEffects';
import { WOOD_COLORS } from '../roots/art';
import { type Show, STAGE, THREAD, THREAD_DARK } from './show';

const WARN_MS = 820;
const STUCK_MS = 260;
const REACH = 17;
const SKY = 240;

interface Drop extends Point {
  /** Tempo até cair. Negativo depois de cravada. */
  left: number;
  hit: boolean;
}

/** Agulhas grandes que despencam onde a sombra avisou. */
export class NeedleRain {
  private drops: Drop[] = [];
  private readonly floor: Phaser.GameObjects.Graphics;
  private readonly air: Phaser.GameObjects.Graphics;

  constructor(private readonly show: Show) {
    this.floor = show.scene.add.graphics().setDepth(2);
    this.air = show.scene.add.graphics().setDepth(5000);
  }

  /** Uma cai em cima do jogador e as outras em volta, uma depois da outra. */
  pour(count: number): void {
    const { hero } = this.show;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const away = i === 0 ? 0 : 34 + Math.random() * 80;
      const spot = keepInside(
        { x: hero.x + Math.cos(angle) * away, y: hero.y + Math.sin(angle) * away * SQUASH },
        STAGE,
      );
      this.drops.push({ x: spot.x, y: spot.y, left: WARN_MS + i * 70, hit: false });
    }
  }

  update(deltaMs: number): void {
    const { hero, target, scene } = this.show;
    this.floor.clear();
    this.air.clear();
    for (const drop of this.drops) {
      const before = drop.left;
      drop.left -= deltaMs;
      const { x, y, left } = drop;
      if (left > 0) {
        const near = 1 - Math.min(1, left / WARN_MS);
        this.floor
          .fillStyle(THREAD_DARK, 0.18 + near * 0.3)
          .fillEllipse(x, y, REACH * 2, REACH * 2 * SQUASH)
          .lineStyle(1, THREAD, 0.4 + near * 0.6)
          .strokeEllipse(
            x,
            y,
            REACH * 2 * (1.7 - near * 0.7),
            REACH * 2 * SQUASH * (1.7 - near * 0.7),
          );
      } else if (before > 0) {
        playSparks(scene, { x, y }, WOOD_COLORS, 7, y + 2);
        const inside = Math.hypot(hero.x - x, (hero.y - y) / SQUASH) < REACH;
        if (inside)
          target.hurt({
            damage: PUPPETEER.damage.rain,
            critical: false,
            from: { x, y: y - 12 },
            knockback: 90,
          });
      }
      // Só aparece no fim da queda.
      const height = left > 170 ? null : Math.max(0, (left / 170) * SKY);
      if (height === null) continue;
      const tip = y - height;
      this.air
        .lineStyle(3, 0x3b3358, 1)
        .lineBetween(x, tip - 34, x, tip)
        .lineStyle(1, 0xffffff, 1)
        .lineBetween(x, tip - 34, x, tip - 1)
        .lineStyle(1, THREAD, 0.8)
        .lineBetween(x, tip - 34, x, tip - 34 - SKY);
    }
    this.drops = this.drops.filter(({ left }) => left > -STUCK_MS);
  }

  destroy(): void {
    this.floor.destroy();
    this.air.destroy();
  }
}
