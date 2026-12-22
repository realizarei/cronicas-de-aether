import type { Attack, Shot, Skill } from '../core/combat/types';
import type { ClassId } from './classes';

export const ROLL_COOLDOWN = 900;

export interface ClassCombat {
  attack: Attack;
  skill: Skill;
}

const ARROW: Shot = { look: 'flecha', speed: 300, range: 230, radius: 5 };
const ARCANE: Shot = { look: 'arcano', speed: 190, range: 180, radius: 7 };
const SKULL: Shot = { look: 'caveira', speed: 125, range: 190, radius: 8, homing: true };
const SPIRIT: Shot = { look: 'espirito', speed: 150, range: 190, radius: 6, homing: true };
const HOLY: Shot = { look: 'sagrado', speed: 210, range: 165, radius: 7 };
const LEAF: Shot = { look: 'folha', speed: 230, range: 170, radius: 6 };
const NOTE: Shot = { look: 'nota', speed: 145, range: 160, radius: 8, pierce: true };
const RUNE_BLADE: Shot = { look: 'runa', speed: 240, range: 170, radius: 11, pierce: true };

/** Como cada classe luta. Os golpes de perto usam o desenho assets/combat/slash-<classe>.png. */
export const classCombat: Record<ClassId, ClassCombat> = {
  guerreiro: {
    attack: {
      kind: 'melee',
      reach: 38,
      arc: 140,
      cooldown: 420,
      damage: 1,
      scaling: 'Força',
      knockback: 110,
    },
    skill: {
      name: 'Giro de lâmina',
      description: 'Gira a espada e corta tudo em volta.',
      mana: 25,
      cooldown: 5,
      effects: [{ kind: 'burst', look: 'giro', at: 'self', damage: 1.1, hits: 2, knockback: 90 }],
    },
  },
  mago: {
    attack: {
      kind: 'shot',
      shot: ARCANE,
      cooldown: 460,
      damage: 0.95,
      scaling: 'Inteligência',
      knockback: 60,
    },
    skill: {
      name: 'Nova arcana',
      description: 'Explode magia onde o cursor aponta.',
      mana: 30,
      cooldown: 5,
      effects: [{ kind: 'burst', look: 'arcana', at: 'cursor', damage: 2.2, knockback: 120 }],
    },
  },
  arqueiro: {
    attack: {
      kind: 'shot',
      shot: ARROW,
      cooldown: 430,
      damage: 0.9,
      scaling: 'Precisão',
      knockback: 70,
    },
    skill: {
      name: 'Chuva de flechas',
      description: 'O céu escurece onde o cursor aponta.',
      mana: 25,
      cooldown: 5,
      effects: [{ kind: 'burst', look: 'flechas', at: 'cursor', damage: 0.6, hits: 4 }],
    },
  },
  assassino: {
    attack: {
      kind: 'melee',
      reach: 30,
      arc: 100,
      cooldown: 250,
      damage: 0.62,
      scaling: 'Agilidade',
      knockback: 50,
    },
    skill: {
      name: 'Dança das sombras',
      description: 'Cortes que saem de todas as sombras.',
      mana: 25,
      cooldown: 5,
      effects: [{ kind: 'burst', look: 'sombras', at: 'self', damage: 0.55, hits: 5 }],
    },
  },
  paladino: {
    attack: {
      kind: 'melee',
      reach: 36,
      arc: 120,
      cooldown: 620,
      damage: 1.6,
      scaling: 'Força',
      knockback: 190,
    },
    skill: {
      name: 'Luz curativa',
      description: 'Cura você e queima quem está perto.',
      mana: 30,
      cooldown: 8,
      effects: [
        { kind: 'heal', share: 0.35 },
        { kind: 'burst', look: 'luz', at: 'self', damage: 1.2, knockback: 100 },
      ],
    },
  },
  necromante: {
    attack: {
      kind: 'shot',
      shot: SKULL,
      cooldown: 620,
      damage: 1.28,
      scaling: 'Inteligência',
      knockback: 50,
    },
    skill: {
      name: 'Drenar almas',
      description: 'Puxa os inimigos e rouba a vida deles.',
      mana: 30,
      cooldown: 7,
      effects: [
        {
          kind: 'burst',
          look: 'almas',
          at: 'self',
          damage: 0.6,
          hits: 3,
          pull: true,
          knockback: 90,
        },
        { kind: 'heal', share: 0.2 },
      ],
    },
  },
  berserker: {
    attack: {
      kind: 'melee',
      reach: 43,
      arc: 190,
      cooldown: 700,
      damage: 1.6,
      scaling: 'Força',
      knockback: 170,
    },
    skill: {
      name: 'Fúria',
      description: 'Solta toda a raiva de uma vez.',
      mana: 30,
      cooldown: 7,
      effects: [{ kind: 'burst', look: 'furia', at: 'self', damage: 2.8, knockback: 200 }],
    },
  },
  invocador: {
    attack: {
      kind: 'shot',
      shot: SPIRIT,
      cooldown: 480,
      damage: 0.98,
      scaling: 'Inteligência',
      knockback: 40,
    },
    skill: {
      name: 'Enxame de espíritos',
      description: 'Espíritos caçam os inimigos sozinhos.',
      mana: 30,
      cooldown: 6,
      effects: [{ kind: 'volley', shot: SPIRIT, count: 12, spread: 360, damage: 0.75 }],
    },
  },
  clerigo: {
    attack: {
      kind: 'shot',
      shot: HOLY,
      cooldown: 480,
      damage: 1.15,
      scaling: 'Inteligência',
      knockback: 70,
    },
    skill: {
      name: 'Prece restauradora',
      description: 'Uma prece que fecha quase toda ferida.',
      mana: 30,
      cooldown: 9,
      effects: [
        { kind: 'heal', share: 0.5 },
        { kind: 'burst', look: 'luz', at: 'self', damage: 0.8, knockback: 140 },
      ],
    },
  },
  druida: {
    attack: {
      kind: 'shot',
      shot: LEAF,
      cooldown: 400,
      damage: 0.98,
      scaling: 'Inteligência',
      knockback: 50,
    },
    skill: {
      name: 'Fúria das raízes',
      description: 'Raízes prendem os inimigos no lugar.',
      mana: 30,
      cooldown: 7,
      effects: [
        { kind: 'burst', look: 'raizes', at: 'cursor', damage: 1.5, stun: 2 },
        { kind: 'heal', share: 0.12 },
      ],
    },
  },
  monge: {
    attack: {
      kind: 'melee',
      reach: 44,
      arc: 70,
      cooldown: 300,
      damage: 0.72,
      scaling: 'Agilidade',
      knockback: 90,
    },
    skill: {
      name: 'Palma sísmica',
      description: 'Um golpe no chão que joga todos longe.',
      mana: 25,
      cooldown: 6,
      effects: [
        { kind: 'burst', look: 'terremoto', at: 'self', damage: 1.8, knockback: 260, stun: 1 },
      ],
    },
  },
  bardo: {
    attack: {
      kind: 'shot',
      shot: NOTE,
      cooldown: 500,
      damage: 0.8,
      scaling: 'Sorte',
      knockback: 60,
    },
    skill: {
      name: 'Canção cortante',
      description: 'Notas voam para todos os lados.',
      mana: 25,
      cooldown: 5,
      effects: [{ kind: 'volley', shot: NOTE, count: 14, spread: 360, damage: 1.3 }],
    },
  },
  ladino: {
    attack: {
      kind: 'melee',
      reach: 33,
      arc: 120,
      cooldown: 320,
      damage: 0.8,
      scaling: 'Sorte',
      knockback: 70,
    },
    skill: {
      name: 'Golpe sujo',
      description: 'Areia nos olhos deixa todos tontos.',
      mana: 25,
      cooldown: 6,
      effects: [{ kind: 'burst', look: 'poeira', at: 'self', damage: 1.6, stun: 2.5 }],
    },
  },
  'cavaleiro-magico': {
    attack: {
      kind: 'melee',
      reach: 36,
      arc: 130,
      cooldown: 440,
      damage: 1,
      scaling: 'Inteligência',
      knockback: 100,
    },
    skill: {
      name: 'Lâmina arcana',
      description: 'Lâminas de luz atravessam o caminho.',
      mana: 25,
      cooldown: 5,
      effects: [{ kind: 'volley', shot: RUNE_BLADE, count: 5, spread: 70, damage: 1.3 }],
    },
  },
};
