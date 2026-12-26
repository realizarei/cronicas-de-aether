/** O peso de uma luta de chefe. */
export interface BossWeight {
  /** O nível em que a história costuma chegar aqui. */
  level: number;
  /** Quanto o golpe dele pesa a mais que o número escrito na luta. */
  might: number;
  /** Quanto do golpe do herói entra. */
  give: number;
  /** O golpe já é uma parte da vida do herói, e não precisa crescer com ela. */
  isShare?: boolean;
  /** O nível para o qual o dano foi escrito, quando os golpes vieram de outra luta. */
  writtenFor?: number;
}

/** Os chefes, na ordem da história, pela cena onde cada um luta. */
export const BOSS_WEIGHTS: Readonly<Record<string, BossWeight>> = {
  King: { level: 3, might: 1, give: 1 },
  Theater: { level: 7, might: 1.05, give: 1 },
  Heartwood: { level: 11, might: 1.1, give: 1 },
  Forge: { level: 14, might: 1.1, give: 1 },
  Azhar: { level: 16, might: 1.1, give: 1 },
  Banquet: { level: 17, might: 1.1, give: 1 },
  Hydra: { level: 18, might: 1.05, give: 1 },
  Crater: { level: 23, might: 1.1, give: 1 },
  Skyfall: { level: 25, might: 1.15, give: 1 },
  Mimic: { level: 28, might: 1.25, give: 1 },
  Midnight: { level: 30, might: 1.25, give: 1 },
  Prison: { level: 31, might: 1.25, give: 0.95 },
  Mirror: { level: 33, might: 1.25, give: 0.95 },
  Nightmare: { level: 35, might: 1.35, give: 0.95 },
  Eraser: { level: 36, might: 1, give: 0.9, isShare: true },
  Reliquary: { level: 38, might: 1.05, give: 0.9, isShare: true },
  Reaper: { level: 40, might: 1.1, give: 0.9, isShare: true },
  Generals: { level: 42, might: 1.1, give: 0.9, isShare: true },
  Ballroom: { level: 45, might: 1.25, give: 0.75, isShare: true },
  Seraph: { level: 49, might: 1.25, give: 0.7, isShare: true },
  Shadow: { level: 52, might: 1.35, give: 0.65, isShare: true },
  ArenaFinal: { level: 38, might: 1.35, give: 0.9, writtenFor: 33 },
  // Os golpes são os do Reflexo.
  Traveler: { level: 54, might: 1.3, give: 0.65, writtenFor: 33 },
};
