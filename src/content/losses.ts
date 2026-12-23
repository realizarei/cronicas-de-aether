/**
 * O que a tecla "Só mais um pouco" leva embora. Nada é avisado na hora: `uses` é quantas vezes
 * o jogador apertou quando aquilo some.
 */
export const LOSSES = [
  { id: 'flores', uses: 1 },
  { id: 'gosto', uses: 2 },
  { id: 'sombra', uses: 4 },
  { id: 'nome', uses: 6 },
] as const;
export type LossId = (typeof LOSSES)[number]['id'];

export const hasLost = (id: LossId, cravings: number): boolean =>
  cravings >= (LOSSES.find((loss) => loss.id === id)?.uses ?? Number.POSITIVE_INFINITY);

export const CRAVING = {
  /** Só aparece com a vida no fim. */
  below: 0.3,
  /** Vida que volta, da máxima. */
  heal: 0.85,
  seconds: 10,
  power: 2,
};
