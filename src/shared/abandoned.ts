import type { Look } from '@/core/character/look';

const KEY = 'aether-abandoned';

/** O personagem que ficou com a Estrela. Num jogo novo, ele sai das árvores. */
export interface Abandoned {
  name: string;
  race: string;
  job: string;
  look: Look | null;
}

export function abandon(who: Abandoned): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(who));
  } catch {
    // Sem armazenamento, ele só não volta.
  }
}

export function readAbandoned(): Abandoned | null {
  try {
    const who = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Abandoned> | null;
    if (!who || typeof who.name !== 'string' || !who.name || who.name.length > 40) return null;
    if (typeof who.race !== 'string' || typeof who.job !== 'string') return null;
    return { name: who.name, race: who.race, job: who.job, look: who.look ?? null };
  } catch {
    return null;
  }
}
