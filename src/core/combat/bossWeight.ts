/** Quanto o herói cresce por nível, sem contar raça, classe e bênção. */
const POWER = { base: 19, level: 2 };
const HEALTH = { base: 145, level: 6 };
/** Passar do nível ajuda, mas não resolve a luta sozinho. */
const LEFT = 0.8;

/** Quanto do golpe do herói entra num chefe. Só diminui para quem chegou forte demais. */
export function blowShare(level: number, expected: number, give = 1): number {
  const power = (at: number) => POWER.base + POWER.level * at;
  return give * Math.min(1, power(expected) / power(level)) ** LEFT;
}

/** Quanto pesa o golpe do chefe. Quem escreveu o dano em número acompanha a vida de quem passou do nível. */
export function bossMight(level: number, expected: number, might = 1, isShare = false): number {
  if (isShare) return might;
  const health = (at: number) => HEALTH.base + HEALTH.level * at;
  return might * Math.max(1, health(level) / health(expected));
}
