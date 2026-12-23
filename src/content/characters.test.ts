import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { classes } from './classes';
import { ambarraNpcs } from './npcs/ambarra';
import { auroraNpcs } from './npcs/aurora';
import { cantigaNpcs } from './npcs/cantiga';
import { caravanNpcs } from './npcs/caravan';
import { coralNpcs, nacar } from './npcs/coralVillage';
import { guards } from './npcs/guards';
import { maraveuNpcs } from './npcs/maraveu';
import { mineDorna, vesper } from './npcs/mine';
import { barnabe, oasisNpcs, smallGula } from './npcs/oasis';
import { raizaltaNpcs } from './npcs/raizalta';
import { races } from './races';

describe('visual dos personagens', () => {
  it('existe para cada raça , combinação com classe e morador', () => {
    const names = races.flatMap(({ id }) => [id, ...classes.map((job) => `${id}-${job.id}`)]);
    names.push(
      ...[
        ...auroraNpcs,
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
    );
    const missing = names.filter((name) => !existsSync(`public/assets/characters/${name}.png`));
    expect(missing).toEqual([]);
  });
});
