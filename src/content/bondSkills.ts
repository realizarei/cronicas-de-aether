import type { Shot, Skill } from '../core/combat/types';
import type { ClassId } from './classes';

/**
 * A terceira habilidade, que acorda quando o guia é levado. As outras duas explodem e acabam.
 * Esta fica: enquanto dura, o jogador não luta sozinho.
 */

const HUNTER: Shot = { look: 'flecha', speed: 280, range: 230, radius: 6, homing: true };
const SKULL: Shot = { look: 'caveira', speed: 165, range: 220, radius: 8, homing: true };
const SPIRIT: Shot = { look: 'espirito', speed: 185, range: 230, radius: 7, homing: true };
const NOTE: Shot = { look: 'nota', speed: 170, range: 200, radius: 9, homing: true, pierce: true };

const [MANA, COOLDOWN] = [45, 22];

const skill = (name: string, description: string, ...effects: Skill['effects']): Skill => ({
  name,
  description,
  mana: MANA,
  cooldown: COOLDOWN,
  effects,
});

export const bondSkills: Record<ClassId, Skill> = {
  guerreiro: skill(
    'Ninguém Passa',
    'Os próximos cinco golpes batem no seu escudo, e você bate mais forte.',
    { kind: 'ward', blocks: 5, seconds: 9, color: 0xffc861 },
    { kind: 'power', factor: 1.4, haste: 1, seconds: 9, color: 0xffc861 },
  ),
  mago: skill('Tempestade sem Dono', 'Uma tempestade arcana fica onde o cursor aponta.', {
    kind: 'zone',
    look: 'arcana',
    at: 'cursor',
    seconds: 6,
    every: 0.75,
    damage: 0.8,
    pull: true,
  }),
  arqueiro: skill('Olho que Não Fecha', 'Flechas saem sozinhas atrás de quem está perto.', {
    kind: 'hunt',
    shot: HUNTER,
    seconds: 7,
    every: 0.32,
    damage: 0.62,
  }),
  assassino: skill('Sete Passos', 'Você some e aparece atrás de cada um, sete vezes.', {
    kind: 'chain',
    look: 'assassino',
    hits: 7,
    range: 190,
    damage: 1.55,
  }),
  paladino: skill(
    'Juramento',
    'Luz sagrada gira em volta de você e segura três golpes.',
    { kind: 'orbit', look: 'sagrado', count: 4, radius: 46, seconds: 8, damage: 0.7, every: 0.45 },
    { kind: 'ward', blocks: 3, seconds: 8, color: 0xffe9a0 },
  ),
  necromante: skill(
    'Os que Ficaram',
    'Caveiras giram em volta e caçam os vivos.',
    {
      kind: 'orbit',
      look: 'caveira',
      count: 4,
      radius: 40,
      seconds: 7,
      damage: 0.5,
      every: 0.45,
    },
    { kind: 'hunt', shot: SKULL, seconds: 7, every: 0.7, damage: 0.9 },
  ),
  berserker: skill('Sem Volta', 'O dobro da força, golpes mais rápidos e sangue que cura.', {
    kind: 'power',
    factor: 1.9,
    haste: 1.5,
    lifesteal: 0.08,
    seconds: 8,
    color: 0xc2333a,
  }),
  invocador: skill(
    'Não Estou Só',
    'Espíritos ficam do seu lado e atacam sem parar.',
    {
      kind: 'orbit',
      look: 'espirito',
      count: 5,
      radius: 38,
      seconds: 8,
      damage: 0.4,
      every: 0.5,
    },
    { kind: 'hunt', shot: SPIRIT, seconds: 8, every: 0.42, damage: 0.7 },
  ),
  clerigo: skill('Luz Acesa', 'Um chão de luz que cura você e queima quem entra.', {
    kind: 'zone',
    look: 'luz',
    at: 'self',
    seconds: 7,
    every: 0.9,
    damage: 0.8,
    heal: 0.05,
  }),
  druida: skill('Abraço da Mata', 'Raízes seguram e apertam tudo onde o cursor aponta.', {
    kind: 'zone',
    look: 'raizes',
    at: 'cursor',
    seconds: 6,
    every: 0.9,
    damage: 0.85,
    stun: 0.7,
  }),
  monge: skill(
    'Corpo de Pedra',
    'Quatro golpes batem em você e voltam para quem deu.',
    {
      kind: 'ward',
      blocks: 4,
      seconds: 9,
      color: 0xe3bb82,
      revenge: { look: 'punhos', damage: 1.7 },
    },
    { kind: 'power', factor: 1.25, haste: 1.35, seconds: 9, color: 0xe3bb82 },
  ),
  bardo: skill(
    'Refrão',
    'A música toca sozinha, e a sua mão acompanha.',
    {
      kind: 'hunt',
      shot: NOTE,
      seconds: 8,
      every: 0.48,
      damage: 0.42,
    },
    { kind: 'power', factor: 1.15, haste: 1.4, seconds: 8, color: 0xc79af6 },
  ),
  ladino: skill(
    'Troco',
    'Quem acertar você leva uma chuva de adagas de volta.',
    {
      kind: 'ward',
      blocks: 4,
      seconds: 9,
      color: 0x9d97b8,
      revenge: { look: 'sombras', damage: 2.1 },
    },
    { kind: 'orbit', look: 'adaga', count: 3, radius: 36, seconds: 9, damage: 0.5, every: 0.4 },
  ),
  'cavaleiro-magico': skill('Lâminas em Volta', 'Espadas de luz giram em volta e cortam tudo.', {
    kind: 'orbit',
    look: 'runa',
    count: 6,
    radius: 52,
    seconds: 8,
    damage: 0.75,
    every: 0.35,
  }),
};
