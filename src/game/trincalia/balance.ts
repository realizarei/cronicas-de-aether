import { GENERALS } from '@/content/trincalia';

export interface Pair {
  lira: number;
  dorso: number;
}
export type General = keyof Pair;

export const other = (who: General): General => (who === 'lira' ? 'dorso' : 'lira');
/** Quem está pior agora. */
export const weakest = ({ lira, dorso }: Pair): General => (lira <= dorso ? 'lira' : 'dorso');

/** A virada: um dos dois ficou bem mais fraco, ou já apanhou bastante. */
export function isTurning(pair: Pair, max = GENERALS.health): boolean {
  const least = Math.min(pair.lira, pair.dorso) / max;
  return least <= GENERALS.turnAt || Math.abs(pair.lira - pair.dorso) / max > 0.3;
}

/** Os dois chegaram perto do fim juntos. */
export const isSpent = (pair: Pair, max = GENERALS.health): boolean =>
  Math.max(pair.lira, pair.dorso) / max <= GENERALS.armiesAt;

/** Quanto sobra depois de um golpe. Enquanto dá para salvar, só o outro general derruba. */
export function wounded(
  pair: Pair,
  who: General,
  damage: number,
  { floor = 0 }: { floor?: number } = {},
): Pair {
  return { ...pair, [who]: Math.max(floor, Math.min(pair[who], pair[who] - damage)) };
}
