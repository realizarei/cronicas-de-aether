/** Tempo entre uma batida e a seguinte. */
export const BEAT_MS = 3400;
export const WARN_MS = 800;
export const BURST_MS = 700;

export type VentPhase = 'rest' | 'warn' | 'burst';

const beatOf = (time: number) => Math.floor(time / BEAT_MS);

/** Quanto a luz está acesa, de 0 a 1. A batida é dupla: tum-tum. */
export function pulseAt(time: number): number {
  const since = time % BEAT_MS;
  const bump = (start: number, power: number) =>
    since < start ? 0 : power * Math.exp(-(since - start) / 260);
  return Math.min(1, bump(0, 0.75) + bump(280, 1));
}

/** Em que pé está um respiro. Cada um só vale nas batidas do seu turno. */
export function ventPhase(time: number, turn: 0 | 1): VentPhase {
  const since = time % BEAT_MS;
  const beat = beatOf(time);
  if (since < BURST_MS && beat > 0 && beat % 2 === turn) return 'burst';
  if (since > BEAT_MS - WARN_MS && (beat + 1) % 2 === turn) return 'warn';
  return 'rest';
}

/** Se uma batida começou entre os dois instantes. */
export const beatBetween = (before: number, now: number) => beatOf(now) > beatOf(before);
