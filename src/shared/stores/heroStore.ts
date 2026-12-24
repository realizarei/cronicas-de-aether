import { createStore } from 'zustand/vanilla';

export interface HeroState {
  /** Falso até o jogador nascer na vila. */
  ready: boolean;
  health: number;
  maxHealth: number;
  mana: number;
  maxMana: number;
  level: number;
  xp: number;
  xpToNext: number;
  /** Quanto falta da recarga da habilidade, de 0 a 1. */
  skillCooldown: number;
  /** O mesmo, para a habilidade da Estrela. */
  starCooldown: number;
  /** E para a que o guia deixou. */
  bondCooldown: number;
  /** E para a de Brasaforte. */
  forgeCooldown: number;
  /** Ainda dá para voltar dois segundos nesta luta. */
  canRewind: boolean;
  /** Parte que falta para chamar o reflexo de novo, de 0 a 1. */
  mirrorCooldown: number;
  /** Ainda há uma palavra para escrever nesta luta. */
  canWord: boolean;
  /** Parte que falta para o golpe supremo, de 0 a 1. */
  supremeCooldown: number;
}

/** Vida, mana e nível. Escrita pelo jogo e lida pela interface. */
export const heroStore = createStore<HeroState>()(() => ({
  ready: false,
  health: 1,
  maxHealth: 1,
  mana: 0,
  maxMana: 1,
  level: 1,
  xp: 0,
  xpToNext: 1,
  skillCooldown: 0,
  starCooldown: 0,
  bondCooldown: 0,
  forgeCooldown: 0,
  canRewind: false,
  mirrorCooldown: 0,
  canWord: false,
  supremeCooldown: 0,
}));
