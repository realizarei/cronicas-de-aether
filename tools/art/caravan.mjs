// Desenha o Caravançará e a tartaruga em public/assets/caravan. Uso: node tools/art/caravan.mjs [pasta das prévias]
import { mkdirSync } from 'node:fs';
import { CARAVAN, CARAVAN_PROPS, LEGS } from '../../src/content/maps/caravan.ts';
import { paintSandTile, paintShell, TILE } from './caravan/ground.mjs';
import { CARAVAN_ART, HEAD_FRAME } from './caravan/props.mjs';
import { Canvas } from './png.mjs';
import { composeMap, saveArt } from './world/compose.mjs';

const OUT = 'public/assets/caravan';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const images = saveArt(OUT, CARAVAN_ART, CARAVAN_PROPS);
const sand = paintSandTile();
sand.save(`${OUT}/sand.png`);
const shell = paintShell(CARAVAN);
shell.save(`${OUT}/shell.png`);

if (preview) {
  const { width, height, neck } = CARAVAN;
  const map = new Canvas(width, height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      sand.data.copy(
        map.data,
        (y * width + x) * 4,
        ((y % TILE) * TILE + (x % TILE)) * 4,
        ((y % TILE) * TILE + (x % TILE)) * 4 + 4,
      );
  const face = new Canvas(HEAD_FRAME.width, HEAD_FRAME.height);
  for (let y = 0; y < face.height; y++)
    images.head.data.copy(
      face.data,
      y * face.width * 4,
      y * images.head.width * 4,
      (y * images.head.width + face.width) * 4,
    );
  const mirrored = new Canvas(images.leg.width, images.leg.height);
  for (let y = 0; y < mirrored.height; y++)
    for (let x = 0; x < mirrored.width; x++)
      images.leg.data.copy(
        mirrored.data,
        (y * mirrored.width + x) * 4,
        (y * mirrored.width + mirrored.width - 1 - x) * 4,
        (y * mirrored.width + mirrored.width - x) * 4,
      );
  const all = { ...images, face, shell, mirrored };
  composeMap(
    map,
    LEGS.map(({ x, y, flip }) => ({ kind: flip ? 'mirrored' : 'leg', x, y: y + 75 })),
    all,
  );
  composeMap(map, [{ kind: 'face', x: neck.x, y: neck.y + face.height - 26 }], all);
  composeMap(map, [{ kind: 'shell', x: width / 2, y: height }], all);
  composeMap(map, CARAVAN_PROPS, images).save(`${preview}/caravan.png`);
  images.azhar.save(`${preview}/azhar.png`);
  images.head.save(`${preview}/cabeca.png`);
}
