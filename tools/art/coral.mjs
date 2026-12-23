// Desenha a Vila de Coral em public/assets/sea. Uso: node tools/art/coral.mjs [pasta das prévias]
import { mkdirSync } from 'node:fs';
import {
  CORAL_FLOOR,
  CORAL_PROPS,
  CORAL_VILLAGE,
  KNOTS,
  TERRACES,
} from '../../src/content/maps/coralVillage.ts';
import { CORAL_ART, CORAL_SHEETS, paintTerrace } from './sea/coral.mjs';
import { paintVillage } from './sea/ground.mjs';
import { SEA_ART } from './sea/props.mjs';
import { composeMap, saveArt } from './world/compose.mjs';

const OUT = 'public/assets/sea';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const art = Object.fromEntries(
  CORAL_FLOOR.map(({ kind }) => [kind, SEA_ART[kind]]).concat(Object.entries(CORAL_ART)),
);
const images = saveArt(OUT, art, [...CORAL_FLOOR, ...CORAL_PROPS]);
const sheets = saveArt(OUT, CORAL_SHEETS, []);
const { spawn, house, exitY } = CORAL_VILLAGE;
const ground = paintVillage(CORAL_VILLAGE, [
  { x: spawn.x, y: exitY - 40 },
  { x: 500, y: 300 },
  { x: 540, y: 560 },
  { x: 510, y: 690 },
  { x: house.x, y: house.y },
]);
ground.save(`${OUT}/village.png`);
const terraces = TERRACES.map(({ x, y, rx, ry }, i) => {
  images[`terrace-${i}`] = paintTerrace(rx, ry);
  images[`terrace-${i}`].save(`${OUT}/terrace-${i}.png`);
  return { kind: `terrace-${i}`, x, y: y + ry + 25 };
});

if (preview) {
  composeMap(ground, CORAL_FLOOR, images);
  composeMap(ground, terraces, images);
  composeMap(
    ground,
    [
      ...CORAL_PROPS,
      ...KNOTS.map((knot) => ({ ...knot, kind: 'knot-1' })),
      { ...house, kind: 'house-shut' },
      { ...CORAL_VILLAGE.sprout, kind: 'sprout' },
    ],
    images,
  ).save(`${preview}/coral.png`);
  images['house-bloom'].scaled(2, '#d9cfae').save(`${preview}/bloom.png`);
  sheets.urchin.scaled(3, '#d9cfae').save(`${preview}/urchin.png`);
  sheets.anemone.scaled(3, '#d9cfae').save(`${preview}/anemone.png`);
  images.buoy.scaled(3, '#d9cfae').save(`${preview}/buoy.png`);
}
