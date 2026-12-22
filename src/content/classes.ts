import type { CharacterOption } from '../core/character/types';

/** Cada id tem um visual em tools/art/characters/classes.mjs. */
export const classes = [
  {
    id: 'guerreiro',
    name: 'Guerreiro',
    description: 'Na frente de todos, de peito aberto.',
    attribute: 'Força',
    bonus: 4,
  },
  {
    id: 'mago',
    name: 'Mago',
    description: 'Dobra o mundo com palavras.',
    attribute: 'Inteligência',
    bonus: 4,
  },
  {
    id: 'arqueiro',
    name: 'Arqueiro',
    description: 'De longe, e nunca duas vezes.',
    attribute: 'Precisão',
    bonus: 4,
  },
  {
    id: 'assassino',
    name: 'Assassino',
    description: 'Quando você percebe, já acabou.',
    attribute: 'Agilidade',
    bonus: 4,
  },
  {
    id: 'paladino',
    name: 'Paladino',
    description: 'Um juramento vestido de aço.',
    attribute: 'Defesa',
    bonus: 4,
  },
  {
    id: 'necromante',
    name: 'Necromante',
    description: 'Os mortos ainda têm trabalho a fazer.',
    attribute: 'Inteligência',
    bonus: 4,
  },
  {
    id: 'berserker',
    name: 'Berserker',
    description: 'A dor só deixa tudo mais claro.',
    attribute: 'Força',
    bonus: 4,
  },
  {
    id: 'invocador',
    name: 'Invocador',
    description: 'Nunca luta sozinho.',
    attribute: 'Inteligência',
    bonus: 4,
  },
  {
    id: 'clerigo',
    name: 'Clérigo',
    description: 'Sua fé fecha feridas.',
    attribute: 'Vitalidade',
    bonus: 4,
  },
  {
    id: 'druida',
    name: 'Druida',
    description: 'A mata responde quando chama.',
    attribute: 'Vitalidade',
    bonus: 4,
  },
  {
    id: 'monge',
    name: 'Monge',
    description: 'O corpo é a única arma que precisa.',
    attribute: 'Agilidade',
    bonus: 4,
  },
  {
    id: 'bardo',
    name: 'Bardo',
    description: 'Toda batalha merece uma canção.',
    attribute: 'Sorte',
    bonus: 4,
  },
  {
    id: 'ladino',
    name: 'Ladino',
    description: 'Se estava trancado, não está mais.',
    attribute: 'Sorte',
    bonus: 4,
  },
  {
    id: 'cavaleiro-magico',
    name: 'Cavaleiro Mágico',
    description: 'Metade lâmina, metade feitiço.',
    attribute: 'Inteligência',
    bonus: 4,
  },
] as const satisfies readonly CharacterOption[];

export type ClassId = (typeof classes)[number]['id'];
