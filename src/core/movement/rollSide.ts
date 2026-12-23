import type { Point } from './ellipse';

/** Para que lado o jogador foi, do ponto de vista de quem encara o adversário. */
export type Side = 'back' | 'front' | 'left' | 'right';

const SIDES: readonly Side[] = ['back', 'front', 'left', 'right'];

/** Passo de uma unidade para cada lado. `away` aponta do adversário para o jogador. */
export function sideStep(side: Side, { x, y }: Point): Point {
  return {
    back: { x, y },
    front: { x: -x, y: -y },
    left: { x: -y, y: x },
    right: { x: y, y: -x },
  }[side];
}

/** O lado que mais parece com aquela direção. É o contrário de `sideStep`. */
export function rollSide(direction: Point, away: Point): Side {
  const toward = (side: Side) => {
    const { x, y } = sideStep(side, away);
    return direction.x * x + direction.y * y;
  };
  return SIDES.reduce((best, side) => (toward(side) > toward(best) ? side : best));
}
