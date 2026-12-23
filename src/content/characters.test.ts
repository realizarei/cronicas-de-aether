import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ambarraNpcs } from './npcs/ambarra';
import { auroraNpcs, duda } from './npcs/aurora';
import { cantigaNpcs } from './npcs/cantiga';
import { caravanNpcs } from './npcs/caravan';
import { coralNpcs, nacar } from './npcs/coralVillage';
import { guards } from './npcs/guards';
import { maraveuNpcs } from './npcs/maraveu';
import { mineDorna, vesper } from './npcs/mine';
import { barnabe, oasisNpcs, smallGula } from './npcs/oasis';
import { raizaltaNpcs } from './npcs/raizalta';

describe('visual dos personagens', () => {
  it('existe para cada morador', () => {
    const names = [
      ...[
        ...auroraNpcs,
        duda,
        ...raizaltaNpcs,
        ...guards,
        ...cantigaNpcs,
        ...ambarraNpcs,
        mineDorna,
        vesper,
        barnabe,
        smallGula,
        ...caravanNpcs,
        ...maraveuNpcs,
        ...coralNpcs,
        nacar,
        ...oasisNpcs,
      ].map(({ id }) => `npc-${id}`),
    ];
    const missing = names.filter((name) => !existsSync(`public/assets/characters/${name}.png`));
    expect(missing).toEqual([]);
  });
});
