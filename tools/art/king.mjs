// Desenha o Rei Gosma, a clareira e a barriga dele em public/assets/king. Uso: node tools/art/king.mjs [prévia]
import { mkdirSync } from 'node:fs';
import { THRONE, THRONE_PATHS, THRONE_PROPS, THRONE_TREES } from '../../src/content/maps/throne.ts';
import { DEEP_PROPS, DEEP_SHADOWS, DEEP_TREES } from './forest/deep.mjs';
import { paintFloor } from './forest/floor.mjs';
import { drawBelly, drawHeart, drawStarPiece } from './king/belly.mjs';
import { drawCrown, drawKing, drawLittleKing } from './king/body.mjs';
import { fractalNoise } from './noise.mjs';
import { composeMap } from './world/compose.mjs';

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
const { arena, entrance } = THRONE;
/** Poças de gosma podre: um anel em volta da clareira e respingos soltos. */
function goo(x, y) {
  const r = Math.hypot((x - arena.x) / arena.rx, (y - arena.y) / arena.ry);
  const noise = fractalNoise(x / 26 + 50, y / 17 + 50);
  const thick = noise - (r > 0.86 && r < 1.06 && y > 190 ? 0.47 : r < 1 ? 0.7 : 1);
  if (thick < 0) return null;
  if (thick < 0.012) return '#0f2630';
  if (thick < 0.024) return '#8cc048';
  if (fractalNoise(x / 5, y / 3) > 0.77) return '#c8e868';
  return fractalNoise(x / 9, y / 6) > 0.5 ? '#35703c' : '#24523c';
}
const ground = paintFloor({
  plan: THRONE,
  paths: THRONE_PATHS,
  areas: [arena, entrance],
  things,
  shadows: DEEP_SHADOWS,
  over: goo,
});
ground.save(`${OUT}/ground.png`);
if (preview) {
  const art = { ...DEEP_TREES, ...DEEP_PROPS };
  const images = Object.fromEntries(things.map(({ kind }) => [kind, art[kind]()]));
  composeMap(ground, things, images).save(preview);
}
