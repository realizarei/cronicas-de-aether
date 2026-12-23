/** Golpe pesado: segurar carrega, soltar bate. */
export const HEAVY = {
  /** Tempo segurando até a carga cheia. */
  chargeMs: 900,
  cooldownMs: 1400,
  /** Quanto do dano comum sai num toque e com a carga cheia. */
  damage: [1.1, 2.9],
  knockback: [1.4, 2.6],
  /** De perto, o corpo avança junto. */
  lunge: [26, 74],
  /** Enquanto carrega, anda devagar. */
  slowdown: 0.42,
} as const;

/** Segundo nível do golpe pesado: quem segura além da carga cheia solta uma trilha de clarões. */
export const SUN_BLOW = {
  /** Quanto segurar a mais, depois da carga cheia. */
  extraMs: 850,
  bursts: 5,
  first: 34,
  step: 36,
  everyMs: 65,
  radius: 36,
  /** Soma com o golpe pesado. Cada inimigo só leva um clarão. */
  damage: 3.2,
  knockback: 3.4,
} as const;

/** Quanto falta para o segundo nível, de 0 a 1, pelo tempo segurando. */
export const sunCharge = (heldMs: number): number =>
  Math.max(0, Math.min(1, (heldMs - HEAVY.chargeMs) / SUN_BLOW.extraMs));

/** Pulo: no ar nada acerta, e atacar no ar vira pancada no chão. */
export const JUMP = {
  ms: 540,
  height: 34,
  speed: 1.3,
  cooldownMs: 320,
  slamMs: 110,
  slamReach: 50,
  slamDamage: 1.9,
  slamKnockback: 190,
} as const;

/** Planar: segurar o pulo prende uma pipa no alto do salto. */
export const GLIDE = { ms: 1500, speed: 1.75, height: 30 } as const;

/** Força de um golpe pesado pela carga, de 0 a 1. */
export const heavyAt = (range: readonly [number, number], charge: number): number =>
  range[0] + (range[1] - range[0]) * Math.max(0, Math.min(1, charge));

/** Altura do pulo, de 0 a 1 no tempo dele. */
export const jumpHeight = (t: number): number => 4 * t * (1 - t) * JUMP.height;
