import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { SQUASH } from '../combat/combatEffects';
import type { Fight } from './fight';

const SPEED = 135;
/** Metade da faixa que machuca. Um rolamento atravessa com folga. */
const HALF_BAND = 7;
const BANDS = [
  { gap: 0, width: 3, color: 0xf0ffc4 },
  { gap: -4, width: 5, color: 0x79d36a },
  { gap: -8, width: 3, color: 0x2c7455 },
];

interface Wave extends Point {
  radius: number;
  reach: number;
  hit: boolean;
}

/** Ondas de choque que se abrem pelo chão. */
export class Waves {
  private waves: Wave[] = [];
  private readonly drawing: Phaser.GameObjects.Graphics;

  constructor(
    private readonly fight: Fight,
    private readonly damage: number,
  ) {
    this.drawing = fight.scene.add.graphics().setDepth(2);
  }

  add({ x, y }: Point, reach: number, radius = 24): void {
    this.waves.push({ x, y, radius, reach, hit: false });
  }

  update(deltaMs: number): void {
    const { hero, target } = this.fight;
    this.drawing.clear();
    for (const wave of this.waves) {
      wave.radius += (SPEED * deltaMs) / 1000;
      const { x, y, radius, reach } = wave;
      const distance = Math.hypot(hero.x - x, (hero.y - y) / SQUASH);
      if (!wave.hit && Math.abs(distance - radius) < HALF_BAND) {
        wave.hit = true;
        target.hurt({ damage: this.damage, critical: false, from: { x, y }, knockback: 130 });
      }
      const alpha = Math.min(1, (reach - radius) / 40);
      for (const { gap, width, color } of BANDS) {
        const size = Math.max(1, radius + gap) * 2;
        this.drawing.lineStyle(width, color, alpha).strokeEllipse(x, y, size, size * SQUASH, 64);
      }
    }
    this.waves = this.waves.filter(({ radius, reach }) => radius < reach);
  }

  destroy(): void {
    this.drawing.destroy();
  }
}
