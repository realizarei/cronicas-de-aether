// Desenha o reino de Âmbarra em public/assets/ambarra. Uso: node tools/art/ambarra.mjs [pasta das prévias]
import { mkdirSync } from 'node:fs';
import { AMBARRA, AMBARRA_PROPS, CANOPIES, MIRRORS } from '../../src/content/maps/ambarra.ts';
import { DUNE_PROPS, DUNES, ROCKS, SHELTERS } from '../../src/content/maps/dunes.ts';
import { BUILDINGS } from './ambarra/buildings.mjs';
import {
  blank,
  castShadows,
  furnishCity,
  paintCity,
  paintRocks,
  paintSand,
} from './ambarra/ground.mjs';
import { RED, TURQUOISE, VIOLET } from './ambarra/palette.mjs';
import { CREATURES, PROPS } from './ambarra/props.mjs';
import { RUINS } from './ambarra/ruins.mjs';
import { composeMap, saveArt } from './world/compose.mjs';

const OUT = 'public/assets/ambarra';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const images = saveArt(OUT, { ...BUILDINGS, ...RUINS, ...PROPS, ...CREATURES }, [
  ...DUNE_PROPS,
  ...AMBARRA_PROPS,
  ...CANOPIES,
]);
/** Meia largura da base e comprimento da sombra de cada coisa. */
const SHADOWS = {
  palace: [160, 60],
  temple: [66, 60],
  'house-dome': [40, 44],
  'house-tall': [34, 62],
  'house-flat': [48, 36],
  statue: [32, 34],
  pillar: [22, 50],
  column: [12, 44],
  'column-broken': [12, 20],
  cactus: [8, 26],
  palm: [5, 48],
  'stall-spice': [36, 20],
  'stall-fruit': [36, 20],
  'stall-rug': [36, 20],
  'stall-lamp': [36, 20],
  cistern: [48, 12],
  jars: [20, 12],
  brazier: [8, 18],
};

const shelters = SHELTERS.map((spot) => ({ kind: 'pillar', ...spot }));
const dunes = blank(DUNES);
paintSand(dunes);
paintRocks(dunes, ROCKS);
castShadows(dunes, [...DUNE_PROPS, ...shelters], SHADOWS);
dunes.save(`${OUT}/dunes.png`);

const city = blank(AMBARRA);
paintCity(city, {
  plaza: AMBARRA.plaza,
  court: { left: 62, right: 306, top: 392, bottom: 672 },
  streets: [
    {
      half: 44,
      points: [
        [500, 1080],
        [500, 560],
      ],
    },
    {
      half: 36,
      points: [
        [500, 470],
        [500, 280],
      ],
    },
    {
      half: 28,
      points: [
        [380, 530],
        [300, 530],
      ],
    },
    {
      half: 28,
      points: [
        [620, 530],
        [860, 520],
      ],
    },
    {
      half: 26,
      points: [
        [548, 690],
        [820, 660],
        [840, 520],
        [760, 380],
      ],
    },
    {
      half: 24,
      points: [
        [460, 760],
        [330, 740],
        [60, 850],
      ],
    },
  ],
});
furnishCity(city, {
  gate: AMBARRA.spawn.x,
  rugs: [
    [452, 296, 96, 44, VIOLET],
    [736, 440, 92, 40, RED],
    [148, 404, 60, 34, RED],
    [348, 640, 58, 34, TURQUOISE],
    [660, 340, 64, 36, TURQUOISE],
    [250, 880, 74, 40, RED],
    [640, 936, 62, 38, VIOLET],
    [744, 780, 58, 38, TURQUOISE],
    [306, 930, 66, 34, VIOLET],
  ],
});
castShadows(city, AMBARRA_PROPS, SHADOWS);
city.save(`${OUT}/city.png`);

if (preview) {
  composeMap(
    dunes,
    [
      ...DUNE_PROPS,
      ...shelters,
      { kind: 'city-gate', ...DUNES.gate },
      { kind: 'wind-seed', ...DUNES.seed },
    ],
    images,
  ).save(`${preview}/dunes.png`);
  composeMap(
    city,
    [
      ...AMBARRA_PROPS,
      ...MIRRORS.map(({ x, y, tilt }) => ({
        kind: tilt === '/' ? 'mirror-up' : 'mirror-down',
        x,
        y: y + 24,
      })),
    ],
    images,
  );
  composeMap(city, CANOPIES, images).save(`${preview}/city.png`);
}
