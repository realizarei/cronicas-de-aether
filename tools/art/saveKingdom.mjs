import { mkdirSync } from 'node:fs';

/** Grava os desenhos de um reino. Os argumentos da linha de comando são a pasta de prévias e um nome só. */
export function saveKingdom(kingdom, images) {
  const [preview, only] = process.argv.slice(2);
  const out = `public/assets/${kingdom}`;
  mkdirSync(out, { recursive: true });
  for (const [name, draw] of Object.entries(images)) {
    if (only && only !== name) continue;
    const image = draw();
    image.save(`${out}/${name}.png`);
    if (preview && preview !== '-') image.save(`${preview}/${kingdom}-${name}.png`);
  }
}
