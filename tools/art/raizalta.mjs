// Desenha a capital de Raizalta em public/assets/raizalta. Uso: node tools/art/raizalta.mjs [prévia]
import { mkdirSync } from 'node:fs';
import {
  RAIZALTA,
  RAIZALTA_BRIDGES,
  RAIZALTA_PADS,
  RAIZALTA_PLATFORMS,
  RAIZALTA_PROPS,
  RAIZALTA_WAY_DOWN,
} from '../../src/content/maps/raizalta.ts';
import { WOODLOT, WOODLOT_PROPS } from '../../src/content/maps/woodlot.ts';
import { drawCanopyCity } from './raizalta/ground.mjs';
import { RAIZALTA_ART } from './raizalta/props.mjs';
import { composeMap, saveArt } from './world/compose.mjs';

const OUT = 'public/assets/raizalta';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

// Meia largura da sombra de cada coisa no tampo dos troncos.
const SHADOWS = {
  throne: 28,
  shrine: 54,
  sap: 38,
  stall: 36,
  lantern: 6,
  'house-red': 42,
  'house-gold': 42,
  'house-violet': 42,
  'house-bark': 40,
  fern: 9,
  'mushroom-small': 6,
};

const images = saveArt(OUT, RAIZALTA_ART, RAIZALTA_PROPS);
const ground = drawCanopyCity({
  plan: RAIZALTA,
  platforms: RAIZALTA_PLATFORMS,
  bridges: RAIZALTA_BRIDGES,
  shadows: RAIZALTA_PROPS.flatMap(({ kind, x, y }) =>
    SHADOWS[kind] ? [{ x, y: y - 2, half: SHADOWS[kind] }] : [],
  ),
});
ground.save(`${OUT}/ground.png`);
// O lugar da lenha: um tampo só, velho, sem ninguém.
drawCanopyCity({
  plan: WOODLOT,
  platforms: [WOODLOT.floor],
  bridges: [],
  shadows: WOODLOT_PROPS.map(({ x, y }) => ({ x, y: y - 2, half: 15 })),
}).save(`${OUT}/woodlot.png`);
if (preview) {
  const pads = [...RAIZALTA_PADS, RAIZALTA_WAY_DOWN].map(({ x, y }) => ({
    kind: 'pad',
    x,
    y: y + 12,
  }));
  composeMap(ground, [...pads, ...RAIZALTA_PROPS], images).save(preview);
}
