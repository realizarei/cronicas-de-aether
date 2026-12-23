/** O terceiro golpe seguido é o que dói. Parar demais recomeça a conta. */
export const COMBO = { length: 3, forgetMs: 620, damage: 1.75, knockback: 2 };

/** Posição do próximo golpe na sequência, de 1 a 3, sabendo o anterior e quanto tempo passou. */
export const nextBlow = (last: number, sinceMs: number): number =>
  sinceMs > COMBO.forgetMs || last >= COMBO.length ? 1 : last + 1;

/** Rolar no último instante, e não antes, abre uma brecha para devolver em dobro. */
export const RIPOSTE = { windowMs: 170, readyMs: 2200, damage: 2 };
