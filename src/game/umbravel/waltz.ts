import { MORVAN } from '@/content/umbravel';

/** Um compasso de valsa: três tempos. */
export const BAR_MS = MORVAN.beatMs * 3;

/** Em que ponto do compasso estamos, em milissegundos. */
const phaseOf = (timeMs: number) => ((timeMs % BAR_MS) + BAR_MS) % BAR_MS;

/** Qual dos três tempos está tocando: 0, 1 ou 2. */
export const beatAt = (timeMs: number): number => Math.floor(phaseOf(timeMs) / MORVAN.beatMs);

/** No primeiro tempo a guarda dele abre. */
export function isOpenAt(timeMs: number): boolean {
  const phase = phaseOf(timeMs);
  return phase < MORVAN.open.after || phase > BAR_MS - MORVAN.open.before;
}

/** Quanto o anel já se fechou até a próxima abertura, de 0 a 1. */
export function closingAt(timeMs: number): number {
  const phase = phaseOf(timeMs);
  if (isOpenAt(timeMs)) return 1;
  return (phase - MORVAN.open.after) / (BAR_MS - MORVAN.open.before - MORVAN.open.after);
}

/** A espada feita da vida do herói: quanto mais vida, mais longe ela vai. */
export const swordReach = (health: number): number =>
  MORVAN.sword.least + (MORVAN.sword.most - MORVAN.sword.least) * Math.max(0, Math.min(1, health));
