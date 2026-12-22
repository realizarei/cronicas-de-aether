/** Ordem das linhas das spritesheets: de frente e depois em passos de 45 graus. */
export const DIRECTIONS = [
  'down',
  'down-right',
  'right',
  'up-right',
  'up',
  'up-left',
  'left',
  'down-left',
] as const;

export type Direction = (typeof DIRECTIONS)[number];

/** Direção para um vetor de entrada, ou null quando ele é nulo. */
export function directionFromVector(x: number, y: number): Direction | null {
  if (x === 0 && y === 0) return null;
  const step = Math.round(Math.atan2(x, y) / (Math.PI / 4));
  return DIRECTIONS[(step + DIRECTIONS.length) % DIRECTIONS.length] ?? null;
}

/** Limita o vetor a comprimento 1, para a diagonal não ser mais rápida. */
export function clampToUnit(x: number, y: number): { x: number; y: number } {
  const length = Math.hypot(x, y);
  return length > 1 ? { x: x / length, y: y / length } : { x, y };
}
