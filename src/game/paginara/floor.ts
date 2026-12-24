import { ERASER } from '@/content/eraser';
import { ERASER_ARENA } from '@/content/maps/paginara';
import type { Point } from '@/core/movement/ellipse';

const { floor, cell } = ERASER_ARENA;
export const COLUMNS = Math.floor((floor.right - floor.left) / cell);
export const ROWS = Math.floor((floor.bottom - floor.top) / cell);

export const cellAt = ({ x, y }: Point): number => {
  const column = Math.min(COLUMNS - 1, Math.max(0, Math.floor((x - floor.left) / cell)));
  const row = Math.min(ROWS - 1, Math.max(0, Math.floor((y - floor.top) / cell)));
  return row * COLUMNS + column;
};

export const cellCenter = (index: number): Point => ({
  x: floor.left + ((index % COLUMNS) + 0.5) * cell,
  y: floor.top + (Math.floor(index / COLUMNS) + 0.5) * cell,
});

/** O chão da sala: quais quadrados sumiram e quanto falta para voltarem sozinhos. */
export class ErasedFloor {
  private readonly gone = new Map<number, number>();

  get cells(): IterableIterator<number> {
    return this.gone.keys();
  }

  get size(): number {
    return this.gone.size;
  }

  isGone(point: Point): boolean {
    return this.gone.has(cellAt(point));
  }

  /** Apaga os quadrados cujo meio está no alcance, sem passar do limite da sala. */
  erase(point: Point, radius: number): void {
    const most = Math.floor(COLUMNS * ROWS * ERASER.floor.most);
    for (let index = 0; index < COLUMNS * ROWS; index++) {
      const { x, y } = cellCenter(index);
      if (Math.hypot(x - point.x, y - point.y) > radius + cell / 4) continue;
      if (!this.gone.has(index) && this.gone.size >= most) return;
      this.gone.set(index, ERASER.floor.backMs);
    }
  }

  /** Escreve de volta o que está perto. Devolve quantos quadrados voltaram. */
  mend(point: Point, reach: number): number {
    let count = 0;
    for (const index of [...this.gone.keys()]) {
      const { x, y } = cellCenter(index);
      if (Math.hypot(x - point.x, y - point.y) > reach) continue;
      this.gone.delete(index);
      count += 1;
    }
    return count;
  }

  isNear(point: Point, reach: number): boolean {
    return [...this.gone.keys()].some((index) => {
      const { x, y } = cellCenter(index);
      return Math.hypot(x - point.x, y - point.y) <= reach;
    });
  }

  update(deltaMs: number): void {
    for (const [index, left] of this.gone) {
      if (left <= deltaMs) this.gone.delete(index);
      else this.gone.set(index, left - deltaMs);
    }
  }

  /** O quadrado com chão mais perto de um ponto. */
  nearest(point: Point): Point {
    let best = point;
    let shortest = Number.POSITIVE_INFINITY;
    for (let index = 0; index < COLUMNS * ROWS; index++) {
      if (this.gone.has(index)) continue;
      const center = cellCenter(index);
      const distance = Math.hypot(center.x - point.x, center.y - point.y);
      if (distance >= shortest) continue;
      best = center;
      shortest = distance;
    }
    return best;
  }

  clear(): void {
    this.gone.clear();
  }
}
