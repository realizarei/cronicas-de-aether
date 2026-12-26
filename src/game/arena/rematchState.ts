import type { RuleId } from '@/content/arena';

/** A regra da revanche que está acontecendo. Fica à parte para o combate ler sem conhecer o reino. */
export const rematchState: { rule: RuleId | undefined } = { rule: undefined };
