import { RELICARIO } from '@/content/vitralia';
import type { Point } from '@/core/movement/ellipse';
import { SQUASH } from '../combat/combatEffects';

const { radius, crackMs, openMs, most } = RELICARIO.holes;

interface Hole extends Point {
  age: number;
}

/** O chão de vidro fino: golpe pesado abre buracos, para os dois lados. */
export class GlassFloor {
  private holes: Hole[] = [];

  /** Devolve falso se ali já estava rachado. */
  crack({ x, y }: Point): boolean {
    if (this.holes.some((hole) => Math.hypot(hole.x - x, hole.y - y) < radius)) return false;
    this.holes.push({ x, y, age: 0 });
    if (this.holes.length > most) this.holes.shift();
    return true;
  }

  /** Devolve quantos buracos se abriram agora. */
  update(deltaMs: number): Point[] {
    const opened: Point[] = [];
    for (const hole of this.holes) {
      const was = hole.age;
      hole.age += deltaMs;
      if (was < crackMs && hole.age >= crackMs) opened.push(hole);
    }
    this.holes = this.holes.filter(({ age }) => age < crackMs + openMs);
    return opened;
  }

  openAt({ x, y }: Point): Point | undefined {
    return this.holes.find(
      (hole) => hole.age >= crackMs && Math.hypot(x - hole.x, (y - hole.y) / SQUASH) < radius,
    );
  }

  /** O vidro volta a fechar. */
  seal(point: Point): void {
    const hole = this.openAt(point);
    this.holes = this.holes.filter((item) => item !== hole);
  }

  clear(): void {
    this.holes = [];
  }

  draw(graphics: Phaser.GameObjects.Graphics): void {
    graphics.clear();
    for (const { x, y, age } of this.holes) {
      const isOpen = age >= crackMs;
      if (isOpen)
        graphics
          .fillStyle(0x0d1d1d, 0.95)
          .fillEllipse(x, y, radius * 2, radius * 2 * SQUASH)
          .lineStyle(2, 0xe3f6f0, 0.9)
          .strokeEllipse(x, y, radius * 2, radius * 2 * SQUASH);
      const reach = isOpen ? radius + 8 : radius * (0.3 + (0.9 * age) / crackMs);
      graphics.lineStyle(1, 0xe3f6f0, 0.9);
      for (let i = 0; i < 7; i++) {
        const angle = i * 0.9 + x;
        const from = isOpen ? radius : 0;
        graphics.lineBetween(
          x + Math.cos(angle) * from,
          y + Math.sin(angle) * from * SQUASH,
          x + Math.cos(angle + 0.2) * reach,
          y + Math.sin(angle + 0.2) * reach * SQUASH,
        );
      }
    }
  }
}
