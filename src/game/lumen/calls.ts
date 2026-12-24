import { callers } from '@/content/dialogues/chapterSeventeen';
import { SERAPH } from '@/content/lumen';

export interface Call {
  name: string;
  text: string;
  waitMs: number;
  /** Quem viu o herói voltar chama mais alto. */
  isLoud: boolean;
}

/** Estes chamam sempre: são os que a história nomeia. */
const ALWAYS = ['ysolde', 'nuri', 'nacar', 'hora'];

/**
 * Quem chama o herói de volta, na ordem: quem viu ele cumprir a promessa, depois os outros, e por
 * fim quem ainda espera. Quem se perdeu não chama.
 */
export function callsFor(
  {
    promised,
    kept,
    gone,
  }: { promised: readonly string[]; kept: readonly string[]; gone: readonly string[] },
  /** Quantos chamam, no mínimo. */
  least: number,
): Call[] {
  const rank = (id: string) => (kept.includes(id) ? 0 : promised.includes(id) ? 2 : 1);
  const { keptMs, waitingMs, otherMs } = SERAPH.call;
  const able = callers
    .filter(({ id }) => !gone.includes(id))
    .map((caller, order) => ({ ...caller, order, rank: rank(caller.id) }));
  // Quem espera também chama: ninguém fica de fora por causa de quem não prometeu nada.
  const isSure = ({ id, rank }: (typeof able)[number]) => rank !== 1 || ALWAYS.includes(id);
  const sure = able.filter(isSure);
  const others = able.filter((caller) => !isSure(caller));
  return [...sure, ...others.slice(0, Math.max(0, least - sure.length))]
    .sort((a, b) => a.rank - b.rank || a.order - b.order)
    .map(({ name, text, rank }) => ({
      name,
      text,
      waitMs: [keptMs, otherMs, waitingMs][rank] ?? otherMs,
      isLoud: rank === 0,
    }));
}
