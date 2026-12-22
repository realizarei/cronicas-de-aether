import type { Shot, Skill } from '../core/combat/types';
import type { ClassId } from './classes';

const STAR_ARROW: Shot = { look: 'estrela', speed: 260, range: 250, radius: 11, pierce: true };
const DAGGER: Shot = { look: 'adaga', speed: 280, range: 150, radius: 6, pierce: true };

/** Segunda habilidade de cada classe, na tecla R. Vem com o pedaço da Estrela que o Rei Gosma engoliu. */
export const starSkills: Record<ClassId, Skill> = {
  guerreiro: {
    name: 'Chuva de espadas',
    description: 'Lâminas gigantes caem onde o cursor aponta.',
    mana: 35,
    cooldown: 11,
    effects: [{ kind: 'burst', look: 'espadas', at: 'cursor', damage: 1.3, hits: 3 }],
  },
  mago: {
    name: 'Meteoros',
    description: 'Pedras em chamas caem do céu.',
    mana: 40,
    cooldown: 11,
    effects: [{ kind: 'burst', look: 'meteoros', at: 'cursor', damage: 0.95, hits: 5 }],
  },
  arqueiro: {
    name: 'Flechas da Estrela',
    description: 'Cinco flechas de luz que atravessam tudo.',
    mana: 35,
    cooldown: 10,
    effects: [{ kind: 'volley', shot: STAR_ARROW, count: 5, spread: 44, damage: 2.2 }],
  },
  assassino: {
    name: 'Corte do vazio',
    description: 'Rasga o próprio ar onde o cursor aponta.',
    mana: 35,
    cooldown: 10,
    effects: [{ kind: 'burst', look: 'vazio', at: 'cursor', damage: 0.95, hits: 5 }],
  },
  paladino: {
    name: 'Martelo da aurora',
    description: 'Um martelo de luz esmaga e atordoa.',
    mana: 40,
    cooldown: 12,
    effects: [
      { kind: 'burst', look: 'martelo', at: 'cursor', damage: 3.4, knockback: 120, stun: 2 },
    ],
  },
  necromante: {
    name: 'Mãos do além',
    description: 'Mãos saem do chão e seguram todos.',
    mana: 40,
    cooldown: 12,
    effects: [{ kind: 'burst', look: 'maos', at: 'cursor', damage: 1.1, hits: 3, stun: 2 }],
  },
  berserker: {
    name: 'Sede de sangue',
    description: 'Um redemoinho que corta e cura você.',
    mana: 35,
    cooldown: 12,
    effects: [
      { kind: 'burst', look: 'sangue', at: 'self', damage: 0.9, hits: 4 },
      { kind: 'heal', share: 0.25 },
    ],
  },
  invocador: {
    name: 'Buraco negro',
    description: 'Puxa tudo para dentro dele.',
    mana: 40,
    cooldown: 12,
    effects: [
      {
        kind: 'burst',
        look: 'buraco',
        at: 'cursor',
        damage: 0.8,
        hits: 5,
        knockback: 150,
        pull: true,
      },
    ],
  },
  clerigo: {
    name: 'Raio divino',
    description: 'O céu responde onde o cursor aponta.',
    mana: 40,
    cooldown: 10,
    effects: [{ kind: 'burst', look: 'raio', at: 'cursor', damage: 1.2, hits: 3, stun: 1 }],
  },
  druida: {
    name: 'Furacão de folhas',
    description: 'O vento da mata arrasta quem está perto.',
    mana: 35,
    cooldown: 11,
    effects: [
      {
        kind: 'burst',
        look: 'furacao',
        at: 'self',
        damage: 0.85,
        hits: 5,
        knockback: 60,
        pull: true,
      },
    ],
  },
  monge: {
    name: 'Mil punhos',
    description: 'Tantos socos que ninguém consegue contar.',
    mana: 35,
    cooldown: 10,
    effects: [{ kind: 'burst', look: 'punhos', at: 'cursor', damage: 0.62, hits: 8 }],
  },
  bardo: {
    name: 'Acorde final',
    description: 'Quatro ondas de som, uma atrás da outra.',
    mana: 35,
    cooldown: 11,
    effects: [{ kind: 'burst', look: 'acorde', at: 'self', damage: 1.1, hits: 4, knockback: 70 }],
  },
  ladino: {
    name: 'Leque de adagas',
    description: 'Vinte adagas, uma para cada lado.',
    mana: 35,
    cooldown: 10,
    effects: [{ kind: 'volley', shot: DAGGER, count: 20, spread: 360, damage: 1.5 }],
  },
  'cavaleiro-magico': {
    name: 'Era do gelo',
    description: 'Cristais brotam do chão e congelam todos.',
    mana: 40,
    cooldown: 12,
    effects: [{ kind: 'burst', look: 'gelo', at: 'self', damage: 2.6, knockback: 60, stun: 2.5 }],
  },
};
