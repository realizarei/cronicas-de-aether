import type { Attribute } from '../character/types';

/** Projétil. `look` é o desenho em assets/combat/shot-*.png. */
export interface Shot {
  look: string;
  /** Pixels por segundo. */
  speed: number;
  range: number;
  radius: number;
  /** Atravessa inimigos em vez de parar no primeiro. */
  pierce?: boolean;
  /** Curva na direção do inimigo mais próximo. */
  homing?: boolean;
}

interface AttackBase {
  /** Tempo entre ataques, em milissegundos. */
  cooldown: number;
  /** Multiplicador do poder. */
  damage: number;
  /** Atributo que aumenta o poder desta classe. */
  scaling: Attribute;
  /** Empurrão, em pixels por segundo. */
  knockback: number;
}

/** Golpe em arco. A abertura é em graus. */
export interface MeleeAttack extends AttackBase {
  kind: 'melee';
  reach: number;
  arc: number;
}

export interface ShotAttack extends AttackBase {
  kind: 'shot';
  shot: Shot;
}

export type Attack = MeleeAttack | ShotAttack;

/** Efeitos que continuam depois de lançados. */
export type LastingEffect =
  /** Projéteis girando em volta do jogador. `every` é o descanso de cada alvo, em segundos. */
  | {
      kind: 'orbit';
      look: string;
      count: number;
      radius: number;
      seconds: number;
      damage: number;
      every: number;
    }
  /** Tiros que saem sozinhos atrás do mais próximo. */
  | { kind: 'hunt'; shot: Shot; seconds: number; every: number; damage: number }
  /** Uma explosão que se repete no mesmo lugar. */
  | {
      kind: 'zone';
      look: string;
      at: 'self' | 'cursor';
      seconds: number;
      every: number;
      damage: number;
      stun?: number;
      pull?: boolean;
      /** Parte da vida que devolve a cada vez, com o jogador dentro. */
      heal?: number;
    }
  /** Segura golpes. `revenge` devolve cada um. */
  | {
      kind: 'ward';
      blocks: number;
      seconds: number;
      color: number;
      revenge?: { look: string; damage: number };
    }
  /** Multiplica a força e a velocidade dos ataques. */
  | {
      kind: 'power';
      factor: number;
      haste: number;
      lifesteal?: number;
      seconds: number;
      color: number;
    }
  /** Salta de inimigo em inimigo. `look` é o rastro em assets/combat/slash-*.png. */
  | { kind: 'chain'; look: string; hits: number; range: number; damage: number };

export type SkillEffect =
  | LastingEffect
  | {
      /** Explosão em área. `look` é o desenho em assets/combat/burst-*.png. */
      kind: 'burst';
      look: string;
      at: 'self' | 'cursor';
      damage: number;
      /** Quantas vezes acerta enquanto dura. */
      hits?: number;
      knockback?: number;
      /** Segundos sem conseguir agir. */
      stun?: number;
      /** Puxa em vez de empurrar. */
      pull?: boolean;
    }
  /** Vários projéteis de uma vez, abertos em leque. */
  | { kind: 'volley'; shot: Shot; count: number; spread: number; damage: number }
  /** Recupera uma parte da vida máxima. */
  | { kind: 'heal'; share: number };

/** Uma habilidade: a da classe, a da Estrela ou a que fica. */
export interface Skill {
  name: string;
  description: string;
  mana: number;
  /** Recarga em segundos. */
  cooldown: number;
  effects: readonly SkillEffect[];
}

export interface Hit {
  damage: number;
  critical: boolean;
  /** De onde veio, para saber para que lado empurrar. */
  from: { x: number; y: number };
  knockback: number;
  stun?: number;
}
