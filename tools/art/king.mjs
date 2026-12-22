// Desenha o Rei Gosma, a clareira e a barriga dele em public/assets/king. Uso: node tools/art/king.mjs [prévia]
import { mkdirSync } from 'node:fs';
import { THRONE, THRONE_PATHS, THRONE_PROPS, THRONE_TREES } from '../../src/content/maps/throne.ts';
import { FOREST_PROP_ART } from './forest/props.mjs';
import { drawBelly, drawHeart, drawStarPiece } from './king/belly.mjs';
import { drawCrown, drawKing, drawLittleKing } from './king/body.mjs';
import { dither, fractalNoise } from './noise.mjs';
import { composeMap } from './world/compose.mjs';
import { drawGround } from './world/ground.mjs';
import { FOREST_TREES } from './world/nature.mjs';
import { FOREST_GRASS } from './world/palette.mjs';

const OUT = 'public/assets/king';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

drawKing().save(`${OUT}/king.png`);
drawCrown(48, 32).save(`${OUT}/crown.png`);
drawCrown(20, 14).save(`${OUT}/crown-small.png`);
drawLittleKing().save(`${OUT}/little-king.png`);
drawBelly().save(`${OUT}/belly.png`);
drawHeart().save(`${OUT}/heart.png`);
drawStarPiece().save(`${OUT}/star-piece.png`);

const things = [...THRONE_PROPS, ...THRONE_TREES];
const ground = drawGround({
  plan: THRONE,
  paths: THRONE_PATHS,
  things,
  grass: FOREST_GRASS,
  petals: ['#d8c9ff', '#a6f4ee'],
});
// Poças de gosma: um anel em volta da clareira e respingos soltos.
const { arena } = THRONE;
for (let y = 0; y < THRONE.height; y++) {
  for (let x = 0; x < THRONE.width; x++) {
    const r = Math.hypot((x - arena.x) / arena.rx, (y - arena.y) / arena.ry);
    const noise = fractalNoise(x / 26 + 50, y / 17 + 50);
    const thick = noise - (r > 0.86 && r < 1.06 && y > 190 ? 0.47 : r < 1 ? 0.7 : 1);
    if (thick < 0) continue;
    const color =
      thick < 0.016
        ? '#2c7455'
        : thick < 0.03
          ? '#b4ee7a'
          : fractalNoise(x / 5, y / 3) > 0.74
            ? '#f0ffc4'
            : thick + dither(x, y) * 0.05 > 0.1
              ? '#79d36a'
              : '#5cbc63';
    ground.set(x, y, color);
  }
}
ground.save(`${OUT}/ground.png`);
if (preview) {
  const art = { ...FOREST_TREES, ...FOREST_PROP_ART };
  const images = Object.fromEntries(things.map(({ kind }) => [kind, art[kind]()]));
  composeMap(ground, things, images).scaled(2).save(preview);
}
