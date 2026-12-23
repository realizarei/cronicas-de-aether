/** Um ciclo inteiro: cheia, vazando, seca e enchendo. */
export const TIDE = { fullMs: 9000, turnMs: 2600, dryMs: 9000 };
const CYCLE = TIDE.fullMs + TIDE.dryMs + TIDE.turnMs * 2;
/** Acima disto se nada; abaixo, se anda. */
export const SWIM_LEVEL = 0.5;

export type TidePhase = 'full' | 'falling' | 'dry' | 'rising';

export interface TideState {
  phase: TidePhase;
  /** De 0, seca, a 1, cheia. */
  level: number;
  /** Quanto falta para a maré começar a virar, de 1 a 0. */
  left: number;
}

const ease = (k: number) => k * k * (3 - 2 * k);

/** A maré em cada instante. Começa cheia. */
export function tideAt(time: number): TideState {
  const now = ((time % CYCLE) + CYCLE) % CYCLE;
  const { fullMs, turnMs, dryMs } = TIDE;
  if (now < fullMs) return { phase: 'full', level: 1, left: 1 - now / fullMs };
  const ebb = now - fullMs;
  if (ebb < turnMs) return { phase: 'falling', level: 1 - ease(ebb / turnMs), left: 0 };
  const dry = ebb - turnMs;
  if (dry < dryMs) return { phase: 'dry', level: 0, left: 1 - dry / dryMs };
  return { phase: 'rising', level: ease((dry - dryMs) / turnMs), left: 0 };
}

export const isSwimming = (level: number) => level > SWIM_LEVEL;
