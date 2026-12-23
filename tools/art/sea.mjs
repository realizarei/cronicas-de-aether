// Desenha o recife e Maravéu em public/assets/sea. Uso: node tools/art/sea.mjs [pasta das prévias]
import { mkdirSync } from 'node:fs';
import { HYDRA_MAP } from '../../src/content/maps/hydra.ts';
import { DECKS, MARAVEU, MARAVEU_FLOOR, MARAVEU_PROPS } from '../../src/content/maps/maraveu.ts';
import { BARRIERS, REEF, REEF_FLOOR, REEF_PROPS, SLABS } from '../../src/content/maps/reef.ts';
import { VOYAGE } from '../../src/content/maps/voyage.ts';
import { SEA_CREATURES } from './sea/creatures.mjs';
import {
  paintCoralWall,
  paintDeck,
  paintHarbor,
  paintReef,
  paintSlab,
  paintWaterTile,
} from './sea/ground.mjs';
import { HYDRA_ART, paintGrotto } from './sea/hydra.mjs';
import { GOLD, PINK, RED, TEAL } from './sea/palette.mjs';
import { SEA_ART } from './sea/props.mjs';
import { paintDeep, VOYAGE_ART } from './sea/voyage.mjs';
import { composeMap, saveArt } from './world/compose.mjs';

const OUT = 'public/assets/sea';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const images = saveArt(OUT, SEA_ART, [
  ...REEF_FLOOR,
  ...REEF_PROPS,
  ...MARAVEU_FLOOR,
  ...MARAVEU_PROPS,
]);
const voyage = saveArt(OUT, { ...VOYAGE_ART, ...HYDRA_ART }, []);
paintGrotto(HYDRA_MAP).save(`${OUT}/grotto.png`);
paintDeep(VOYAGE.height - VOYAGE.surface).save(`${OUT}/deep.png`);
const creatures = saveArt(OUT, SEA_CREATURES, []);
const reef = paintReef(REEF, BARRIERS);
reef.save(`${OUT}/reef.png`);
const harbor = paintHarbor(MARAVEU);
harbor.save(`${OUT}/harbor.png`);
paintWaterTile().save(`${OUT}/water.png`);
const wall = paintCoralWall(REEF.width, REEF.bounds);
wall.save(`${OUT}/coral-wall.png`);

const extras = { ...images, wall };
const slabs = SLABS.map(({ x, y, rx, ry }, i) => {
  extras[`slab-${i}`] = paintSlab(rx, ry);
  extras[`slab-${i}`].save(`${OUT}/slab-${i}.png`);
  return { kind: `slab-${i}`, x, y: y + ry + 23 };
});
const PAINT = { port: GOLD, west: RED, east: TEAL, throne: PINK };
const decks = DECKS.map((deck) => {
  extras[`deck-${deck.name}`] = paintDeck(deck, PAINT[deck.name]);
  extras[`deck-${deck.name}`].save(`${OUT}/deck-${deck.name}.png`);
  return { kind: `deck-${deck.name}`, x: (deck.left + deck.right) / 2, y: deck.bottom + 46 };
});

if (preview) {
  for (const name of ['boat', 'pale', 'table', 'gull']) voyage[name].save(`${preview}/${name}.png`);
  composeMap(reef, REEF_FLOOR, extras);
  composeMap(reef, slabs, extras);
  composeMap(
    reef,
    [
      ...REEF_PROPS,
      ...BARRIERS.filter(({ kind }) => kind === 'coral').map(({ y }) => ({
        kind: 'wall',
        x: REEF.width / 2,
        y: y + 22,
      })),
    ],
    extras,
  ).save(`${preview}/recife.png`);
  composeMap(harbor, MARAVEU_FLOOR, extras);
  composeMap(harbor, decks, extras);
  composeMap(harbor, MARAVEU_PROPS, extras).save(`${preview}/maraveu.png`);
  creatures.siri.scaled(2, '#d9cfae').save(`${preview}/siri.png`);
  creatures.medusa.scaled(2, '#3fc4cf').save(`${preview}/medusa.png`);
  creatures.maresia.save(`${preview}/maresia.png`);
}
