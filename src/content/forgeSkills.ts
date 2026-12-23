import type { Shot, Skill } from '../core/combat/types';
import type { ClassId } from './classes';

/**
 * A quarta habilidade, forjada em Brasaforte com o fogo velho. É a mais cara e a mais lenta de
 * voltar: um golpe para o momento certo.
 */
const ARROW: Shot = { look: 'estrela', speed: 300, range: 280, radius: 11, pierce: true };
const SKULL: Shot = { look: 'caveira', speed: 190, range: 240, radius: 9, homing: true };
const SPIRIT: Shot = { look: 'espirito', speed: 210, range: 240, radius: 8, homing: true };
const NOTE: Shot = { look: 'nota', speed: 190, range: 230, radius: 10, pierce: true };
const DAGGER: Shot = { look: 'adaga', speed: 320, range: 230, radius: 7, homing: true };
const [EMBER, GOLD, ICE] = [0xff8a3c, 0xffd66a, 0x9fd0ea];

const skill = (name: string, description: string, ...effects: Skill['effects']): Skill => ({
  name,
  description,
  mana: 55,
  cooldown: 28,
  effects,
});

export const forgeSkills: Record<ClassId, Skill> = {
  guerreiro: skill(
    'Bigorna do Mundo',
    'O chão vira bigorna, e você, martelo.',
    {
      kind: 'burst',
      look: 'terremoto',
      at: 'self',
      damage: 1.9,
      hits: 2,
      knockback: 160,
      stun: 1.5,
    },
    { kind: 'power', factor: 1.5, haste: 1.15, seconds: 8, color: EMBER },
  ),
  mago: skill(
    'Sol na Palma',
    'Um sol pequeno queima onde o cursor aponta.',
    { kind: 'burst', look: 'meteoros', at: 'cursor', damage: 1.2, hits: 3 },
    { kind: 'zone', look: 'meteoros', at: 'cursor', seconds: 5, every: 0.9, damage: 0.9 },
  ),
  arqueiro: skill(
    'Salva de Brasas',
    'Doze flechas de luz, para todos os lados.',
    { kind: 'volley', shot: ARROW, count: 12, spread: 360, damage: 1.7 },
    { kind: 'power', factor: 1.2, haste: 1.5, seconds: 8, color: GOLD },
  ),
  assassino: skill(
    'Mil Cortes Quentes',
    'Você passa por todos eles antes de alguém piscar.',
    { kind: 'chain', look: 'assassino', hits: 9, range: 210, damage: 1.1 },
    { kind: 'power', factor: 1.3, haste: 1.3, lifesteal: 0.08, seconds: 7, color: EMBER },
  ),
  paladino: skill(
    'Muralha de Sol',
    'Um martelo de luz cai, e a luz fica em volta de você.',
    { kind: 'burst', look: 'martelo', at: 'cursor', damage: 4.2, knockback: 140, stun: 1.5 },
    { kind: 'ward', blocks: 4, seconds: 12, color: GOLD },
  ),
  necromante: skill(
    'Forno das Almas',
    'As almas saem quentes, e com fome.',
    { kind: 'volley', shot: SKULL, count: 10, spread: 360, damage: 1.1 },
    { kind: 'hunt', shot: SKULL, seconds: 7, every: 0.6, damage: 0.6 },
  ),
  berserker: skill(
    'Sangue em Brasa',
    'Dói em você também. Só que menos.',
    { kind: 'burst', look: 'sangue', at: 'self', damage: 1.3, hits: 4, knockback: 60 },
    { kind: 'power', factor: 1.7, haste: 1.25, lifesteal: 0.1, seconds: 8, color: 0xe2384e },
  ),
  invocador: skill(
    'Enxame de Fagulhas',
    'Espíritos de fogo caçam sozinhos.',
    { kind: 'volley', shot: SPIRIT, count: 14, spread: 360, damage: 0.9 },
    { kind: 'hunt', shot: SPIRIT, seconds: 8, every: 0.38, damage: 0.4 },
  ),
  clerigo: skill(
    'Lareira',
    'Uma luz quente, que fecha as feridas e queima quem se aproxima.',
    { kind: 'heal', share: 0.35 },
    { kind: 'zone', look: 'luz', at: 'self', seconds: 6, every: 0.8, damage: 0.95 },
  ),
  druida: skill(
    'Raiz de Vulcão',
    'Até no fogo nasce alguma coisa.',
    { kind: 'burst', look: 'raizes', at: 'cursor', damage: 2.2, stun: 2.5 },
    { kind: 'zone', look: 'raizes', at: 'cursor', seconds: 5, every: 1, damage: 0.85 },
  ),
  monge: skill(
    'Punho da Montanha',
    'Um segundo de silêncio. Depois, a montanha.',
    { kind: 'burst', look: 'punhos', at: 'self', damage: 0.75, hits: 8 },
    {
      kind: 'ward',
      blocks: 3,
      seconds: 9,
      color: EMBER,
      revenge: { look: 'terremoto', damage: 1.9 },
    },
  ),
  bardo: skill(
    'Marcha dos Martelos',
    'A cidade inteira bate no mesmo ritmo.',
    { kind: 'volley', shot: NOTE, count: 12, spread: 360, damage: 1.25 },
    { kind: 'power', factor: 1.45, haste: 1.35, seconds: 9, color: GOLD },
  ),
  ladino: skill(
    'Bolso Cheio de Facas',
    'De onde saiu tanta faca? Não pergunte.',
    { kind: 'volley', shot: DAGGER, count: 16, spread: 360, damage: 0.95 },
    { kind: 'hunt', shot: DAGGER, seconds: 6, every: 0.3, damage: 0.38 },
  ),
  'cavaleiro-magico': skill(
    'Têmpera',
    'Do fogo direto para o gelo: é assim que se faz uma lâmina.',
    { kind: 'burst', look: 'gelo', at: 'self', damage: 3.6, knockback: 60, stun: 2 },
    { kind: 'power', factor: 1.5, haste: 1.25, seconds: 8, color: ICE },
  ),
};
