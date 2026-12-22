import type { CharacterOption } from '../core/character/types';

/** Cada id tem um visual em tools/art/characters/races.mjs. */
export const races = [
  {
    id: 'humano',
    name: 'Humano',
    description: 'Sem dom nenhum, e teimoso demais para notar.',
    attribute: 'Sorte',
    bonus: 3,
  },
  {
    id: 'elfo',
    name: 'Elfo',
    description: 'Ouve a flecha antes de soltá-la.',
    attribute: 'Precisão',
    bonus: 4,
  },
  {
    id: 'anao',
    name: 'Anão',
    description: 'Nasceu da pedra e bate como ela.',
    attribute: 'Vitalidade',
    bonus: 4,
  },
  {
    id: 'orc',
    name: 'Orc',
    description: 'Resolve primeiro, pergunta depois.',
    attribute: 'Força',
    bonus: 5,
  },
  {
    id: 'demonio',
    name: 'Demônio',
    description: 'Carrega no sangue um fogo que não se apaga.',
    attribute: 'Inteligência',
    bonus: 4,
  },
  {
    id: 'vampiro',
    name: 'Vampiro',
    description: 'A noite sempre lhe deveu um favor.',
    attribute: 'Agilidade',
    bonus: 4,
  },
  {
    id: 'draconiano',
    name: 'Draconiano',
    description: 'Escamas antigas, orgulho mais antigo ainda.',
    attribute: 'Defesa',
    bonus: 4,
  },
  {
    id: 'morto-vivo',
    name: 'Morto-vivo',
    description: 'Já morreu uma vez. Não gostou.',
    attribute: 'Vitalidade',
    bonus: 3,
  },
  {
    id: 'espirito',
    name: 'Espírito',
    description: 'Quase luz, quase lembrança.',
    attribute: 'Inteligência',
    bonus: 5,
  },
  {
    id: 'bestial',
    name: 'Bestial',
    description: 'Fareja o perigo e corre na direção dele.',
    attribute: 'Agilidade',
    bonus: 5,
  },
  {
    id: 'anjo',
    name: 'Anjo',
    description: 'Caiu do céu, mas caiu em pé.',
    attribute: 'Vitalidade',
    bonus: 5,
  },
] as const satisfies readonly CharacterOption[];

export type RaceId = (typeof races)[number]['id'];
