// Desenha a luta da árvore-mãe em public/assets/heartwood. Uso: node tools/art/heartwood.mjs [prévia]
import { mkdirSync } from 'node:fs';
import { CHOIR_TRUNKS, HEART_SPOTS, HEARTWOOD, TRUNKS } from '../../src/content/maps/heartwood.ts';
import { drawBranch, drawHeart, drawTree, EMBER, paintCrowns } from './heartwood/tree.mjs';
import { Canvas } from './png.mjs';
import { paintAbyss, paintTop, paintTrunk } from './raizalta/ground.mjs';
import { MOSS } from './raizalta/palette.mjs';
import { composeMap, saveArt } from './world/compose.mjs';

const OUT = 'public/assets/heartwood';
const [preview] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

/** O abismo debaixo da cidade, aceso pela brasa da Estrela. */
const DUSK = ['#ffb36b', '#e8705a', '#a9466a', '#6f3269', '#46275c', '#2e1f4c', '#1f183c'];

/** Um tronco solto, com o tampo no alto do desenho. */
function looseTrunk({ rx, ry }, seed) {
  const width = rx * 2 + 12;
  const canvas = new Canvas(width, ry * 2 + 200);
  const at = { x: width / 2, y: ry + 6, rx, ry };
  paintTrunk(canvas, at, DUSK);
  paintTop(canvas, { ...at, x: width / 2 }, seed);
  return canvas;
}

const ground = new Canvas(HEARTWOOD.width, HEARTWOOD.height);
paintAbyss(ground, DUSK);
ground.save(`${OUT}/ground.png`);

/** Moldura de copas no alto, por cima da testa da árvore. */
const crown = (ramp) => () => {
  const canvas = new Canvas(HEARTWOOD.width, 210);
  paintCrowns(canvas, ramp, {
    count: 120,
    size: 26,
    at: (edge, jitter) => 14 + jitter + edge ** 2 * 90,
  });
  return canvas;
};
/** Mata que esconde o pé dela. */
const thicket = () => {
  const canvas = new Canvas(HEARTWOOD.width, 110);
  paintCrowns(canvas, DUSK.slice(3), {
    count: 70,
    size: 22,
    at: (_edge, jitter) => 50 + jitter * 0.5,
  });
  return canvas;
};

const art = {
  'crown-rage': crown([EMBER[2], EMBER[3], EMBER[4], EMBER[5], '#2a1433']),
  'crown-calm': crown([MOSS[1], MOSS[2], MOSS[3], MOSS[4], '#1d4054']),
  thicket,
  'trunk-side': () => looseTrunk(TRUNKS[0]),
  'trunk-middle': () => looseTrunk(TRUNKS[1]),
  'trunk-choir': () => looseTrunk(CHOIR_TRUNKS[0]),
  branch: drawBranch,
  heart: drawHeart(true),
  'heart-asleep': drawHeart(false),
  ...Object.fromEntries(
    ['asleep', 'drowsy', 'awake', 'rage', 'sad'].map((mood) => [`tree-${mood}`, drawTree(mood)]),
  ),
};
const images = saveArt(OUT, art, []);
if (preview) {
  const tree = { kind: 'tree-rage', x: HEARTWOOD.foot.x, y: HEARTWOOD.foot.y };
  composeMap(ground, [tree], images);
  composeMap(ground, [{ kind: 'crown-rage', x: HEARTWOOD.width / 2, y: 210 }], images);
  composeMap(ground, [{ kind: 'thicket', x: HEARTWOOD.width / 2, y: 460 }], images);
  const trunks = TRUNKS.map(({ x, y, ry }, i) => ({
    kind: i === 1 ? 'trunk-middle' : 'trunk-side',
    x,
    y: y - ry - 6 + ry * 2 + 200,
  }));
  composeMap(ground, trunks, images);
  composeMap(
    ground,
    HEART_SPOTS.map((spot) => ({ kind: 'heart', ...spot })),
    images,
  );
  composeMap(ground, [{ kind: 'branch', x: 330, y: 480 }], images)
    .scaled(2)
    .save(preview);
}
