/** Ajustes do capítulo 15, Umbravel. */
export const MORVAN = {
  name: 'Morvan',
  title: 'O regente que ainda espera',
  health: 13500,
  xp: 2000,
  /** Duração de cada tempo da valsa, e a janela em que o golpe entra. */
  beatMs: 560,
  open: { before: 90, after: 620 },
  /** Golpes fora do compasso até ele revidar. */
  patience: 3,
  guarded: 0.12,
  swordAt: 0.7,
  colorsAt: 0.52,
  iconsAt: 0.4,
  darkAt: 0.24,
  walk: 48,
  damage: { lunge: 0.28, step: 0.24, masks: 0.12, sword: 0.26, dancers: 0.14 },
  /** Alcance da espada feita da vida do herói: com pouca e com muita. */
  sword: { least: 60, most: 150 },
};

export const MASK_FOE = { health: 520, damage: 46, xp: 90, speed: 74 };

export const FALL = {
  /** Velocidade do escuro, e quanto ele espera por quem ficou longe. */
  speed: 82,
  lead: 270,
  hurt: 0.16,
  holdMs: 32_000,
  /** Quanto tempo a tecla continua na tela depois que ela solta. */
  afterMs: 5000,
};
