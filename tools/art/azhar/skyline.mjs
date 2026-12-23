import { Layer } from '../layer.mjs';
import { finish, pick } from '../roots/props.mjs';

const WALL = ['#ffe3b0', '#e2ac80', '#b27468', '#7a4a5a'];
const DOME = ['#8ff0dc', '#35b0b0', '#1f6f86'];

/** Âmbarra vista lá de baixo, sobre as costas do gigante. As casas ficam de fora: elas caem. */
function skyline() {
  const layer = new Layer(132, 58);
  layer.polygon(
    [
      [1, 1],
      [131, 1],
      [131, 57],
      [1, 57],
    ],
    (_x, y) => pick(['#3f2650', '#623258', '#93405a', '#c95a56'], y / 14),
  );
  layer.ellipse(66, 62, 72, 20, (x, y, u, v) =>
    pick(['#d9a27c', '#925652', '#6d3f4a', '#4c2c42'], 1.6 + u + v + ((x * 7 + y * 3) % 5) * 0.12),
  );
  // O palácio, que não cai.
  for (const [x, w, h] of [
    [54, 24, 17],
    [50, 6, 24],
    [76, 6, 24],
  ])
    layer.polygon(
      [
        [x, 45 - h],
        [x + w, 45 - h],
        [x + w, 45],
        [x, 45],
      ],
      (px) => pick(WALL, ((px - x) / w) * 3),
    );
  layer.ellipse(66, 28, 9, 8, (_x, _y, u) => pick(DOME, 1 + u * 1.4));
  for (const x of [53, 79]) layer.ellipse(x, 20, 3, 4, (_x, _y, u) => pick(DOME, 1 + u));
  return finish(layer);
}

const house = (wide, tall, hasDome) => () => {
  const layer = new Layer(wide + 4, tall + 10);
  layer.polygon(
    [
      [2, 8],
      [2 + wide, 8],
      [2 + wide, tall + 8],
      [2, tall + 8],
    ],
    (x) => pick(WALL, ((x - 2) / wide) * 3),
  );
  if (hasDome)
    layer.ellipse(2 + wide / 2, 8, wide * 0.4, 5, (_x, _y, u) => pick(DOME, 1 + u * 1.4));
  const door = Math.round(2 + wide / 2);
  for (let y = 0; y < 4; y++)
    layer.set(door, tall + 7 - y, '#ffd05a').set(door + 1, tall + 7 - y, '#e8903c');
  return finish(layer);
};

export const SKYLINE_ART = {
  skyline,
  'mini-a': house(11, 11, true),
  'mini-b': house(9, 16, false),
  'mini-c': house(13, 9, false),
};
