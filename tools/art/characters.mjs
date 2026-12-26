// Desenha os moradores, os bonecos dos altares e as armas. Uso: node tools/art/characters.mjs [prévia]
// O herói é desenhado dentro do jogo, por src/art/characters/dress.mjs.
import { mkdirSync, writeFileSync } from 'node:fs';
import { CLASS_ART, TRAVELER } from '../../src/art/characters/classes.mjs';
import { drawCharacter, drawWeapon, FRAMES } from '../../src/art/characters/draw.mjs';
import { SIZE } from '../../src/art/characters/figure.mjs';
import { RACE_ART } from '../../src/art/characters/races.mjs';
import { classes } from '../../src/content/classes.ts';
import { altoraioNpcs, beirinha } from '../../src/content/npcs/altoraio.ts';
import { ambarraNpcs } from '../../src/content/npcs/ambarra.ts';
import { arenaNpcs } from '../../src/content/npcs/arena.ts';
import { auroraNpcs, duda } from '../../src/content/npcs/aurora.ts';
import { brasaNpcs } from '../../src/content/npcs/brasaforte.ts';
import { cantigaNpcs } from '../../src/content/npcs/cantiga.ts';
import { caravanNpcs } from '../../src/content/npcs/caravan.ts';
import { coralNpcs, nacar } from '../../src/content/npcs/coralVillage.ts';
import { cristalysNpcs, teo } from '../../src/content/npcs/cristalys.ts';
import { maelisGirl } from '../../src/content/npcs/dream.ts';
import { guards } from '../../src/content/npcs/guards.ts';
import { horavaNpcs, mimica } from '../../src/content/npcs/horava.ts';
import { lumenNpcs } from '../../src/content/npcs/lumen.ts';
import { maraveuNpcs } from '../../src/content/npcs/maraveu.ts';
import { scarredVesper, vesper } from '../../src/content/npcs/mine.ts';
import { barnabe, oasisNpcs, smallGula } from '../../src/content/npcs/oasis.ts';
import { ocaNpcs } from '../../src/content/npcs/oca.ts';
import { ossaliaNpcs } from '../../src/content/npcs/ossalia.ts';
import { paginaraNpcs } from '../../src/content/npcs/paginara.ts';
import { raizaltaNpcs } from '../../src/content/npcs/raizalta.ts';
import { trincaliaNpcs } from '../../src/content/npcs/trincalia.ts';
import { umbravelNpcs } from '../../src/content/npcs/umbravel.ts';
import { vitraliaNpcs } from '../../src/content/npcs/vitralia.ts';
import { races } from '../../src/content/races.ts';
import { NPC_ART } from './characters/npcs.mjs';
import { Canvas } from './png.mjs';

const OUT = 'public/assets/characters';
const DIRECTIONS = 8;
const [previewPath] = process.argv.slice(2);

function look(table, id) {
  const art = table[id];
  if (!art) throw new Error(`Falta o visual de "${id}"`);
  return art;
}

function paste(canvas, pixels, left, top) {
  for (const [index, { color }] of pixels)
    canvas.set(left + (index % SIZE), top + Math.floor(index / SIZE), color);
}

/** Colunas: 8 quadros parado e 8 andando. */
function saveSheet(name, race, outfit) {
  const columns = FRAMES * 2;
  const sheet = new Canvas(SIZE * columns, SIZE * DIRECTIONS);
  for (let direction = 0; direction < DIRECTIONS; direction++) {
    const yaw = (direction * Math.PI) / 4;
    for (let column = 0; column < columns; column++) {
      const action = ['idle', 'move'][Math.floor(column / FRAMES)];
      const pixels = drawCharacter(race, outfit, yaw, column % FRAMES, action);
      paste(sheet, pixels, column * SIZE, direction * SIZE);
    }
  }
  sheet.save(`${OUT}/${name}.png`);
}

mkdirSync(OUT, { recursive: true });

// Bonecos dos altares: uma linha por raça; a coluna 0 é sem classe e as outras seguem a lista de classes.
const outfits = [TRAVELER, ...classes.map(({ id }) => look(CLASS_ART, id))];
const statues = new Canvas(SIZE * outfits.length, SIZE * races.length);
races.forEach(({ id }, row) => {
  outfits.forEach((outfit, column) => {
    paste(
      statues,
      drawCharacter(look(RACE_ART, id), outfit, 0, 0, 'idle'),
      column * SIZE,
      row * SIZE,
    );
  });
});
statues.save(`${OUT}/statues.png`);

// Armas soltas, na ordem da lista de classes.
const weapons = new Canvas(SIZE * classes.length, SIZE);
classes.forEach(({ id }, column) => {
  paste(weapons, drawWeapon(look(CLASS_ART, id).weapon), column * SIZE, 0);
});
weapons.save(`${OUT}/weapons.png`);

for (const { id } of [
  ...auroraNpcs,
  duda,
  maelisGirl,
  ...raizaltaNpcs,
  ...guards,
  ...cantigaNpcs,
  ...ambarraNpcs,
  vesper,
  scarredVesper,
  barnabe,
  smallGula,
  ...caravanNpcs,
  ...maraveuNpcs.filter(({ id }) => id !== 'naya'),
  ...coralNpcs,
  nacar,
  ...brasaNpcs,
  ...altoraioNpcs,
  ...cristalysNpcs,
  teo,
  ...horavaNpcs,
  mimica,
  beirinha,
  ...oasisNpcs,
  ...paginaraNpcs,
  ...vitraliaNpcs,
  ...ossaliaNpcs,
  ...trincaliaNpcs,
  ...umbravelNpcs,
  ...ocaNpcs,
  ...lumenNpcs,
  ...arenaNpcs,
]) {
  const { body, outfit } = look(NPC_ART, id);
  saveSheet(`npc-${id}`, body, outfit);
}

if (previewPath) statues.scaled(3, '#3a3270').save(previewPath);

// O retrato da caixa de fala precisa saber quem é mais baixo, para centralizar o rosto.
const drops = Object.entries(NPC_ART).flatMap(([id, { body }]) =>
  body.drop ? [[id, body.drop]] : [],
);
writeFileSync(
  'src/content/portraitDrops.json',
  `${JSON.stringify(Object.fromEntries(drops), null, 2)}\n`,
);
