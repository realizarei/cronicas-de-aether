/** A Forja Viva, chefe da Mina do Coração. */
export const FORGE_BOSS = {
  name: 'Forja Viva',
  title: 'A máquina que não sabe parar',
  health: 4200,
  xp: 260,
  speed: 40,
  /** Parte da vida em que o coração acorda os respiros. */
  furyAt: 0.5,
  furySpeed: 1.25,
  /** Dano a mais enquanto ela está tonta, de barriga aberta. */
  weakness: 1.6,
  damage: { quake: 30, ember: 17, drill: 36, bomb: 24 },
};
