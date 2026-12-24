import { altoraioNpcs, beirinha } from './npcs/altoraio';
import { ambarraNpcs } from './npcs/ambarra';
import { auroraNpcs, duda } from './npcs/aurora';
import { brasaNpcs } from './npcs/brasaforte';
import { cantigaNpcs } from './npcs/cantiga';
import { caravanNpcs } from './npcs/caravan';
import { coralNpcs, nacar } from './npcs/coralVillage';
import { cristalysNpcs, teo } from './npcs/cristalys';
import { maelisGirl } from './npcs/dream';
import { guards } from './npcs/guards';
import { horavaNpcs, mimica } from './npcs/horava';
import { maraveuNpcs } from './npcs/maraveu';
import { mineDorna, vesper } from './npcs/mine';
import { barnabe, oasisNpcs, smallGula } from './npcs/oasis';
import { paginaraNpcs } from './npcs/paginara';
import { raizaltaNpcs } from './npcs/raizalta';
import { vitraliaNpcs } from './npcs/vitralia';

/** Nome de quem fala → folha do morador, para o retrato da caixa de fala. */
export const portraitSheets: Readonly<Record<string, string>> = Object.fromEntries(
  [
    ...auroraNpcs,
    duda,
    maelisGirl,
    ...raizaltaNpcs,
    ...guards,
    ...cantigaNpcs,
    ...ambarraNpcs,
    mineDorna,
    vesper,
    ...brasaNpcs,
    ...altoraioNpcs,
    ...cristalysNpcs,
    teo,
    ...horavaNpcs,
    mimica,
    beirinha,
    barnabe,
    smallGula,
    ...oasisNpcs,
    ...caravanNpcs,
    ...maraveuNpcs,
    ...coralNpcs,
    nacar,
    ...paginaraNpcs,
    ...vitraliaNpcs,
  ].map(({ id, name }) => [name, `npc-${id}`]),
);
