/** Cola as coisas sobre o chão, de trás para a frente, para conferir o mapa inteiro. */
export function composeMap(ground, things, images) {
  for (const { kind, x, y } of things.toSorted((a, b) => a.y - b.y)) {
    const image = images[kind];
    for (let row = 0; row < image.height; row++) {
      for (let column = 0; column < image.width; column++) {
        const from = (row * image.width + column) * 4;
        const left = x - Math.floor(image.width / 2) + column;
        const top = y - image.height + row;
        const outside = left < 0 || top < 0 || left >= ground.width || top >= ground.height;
        if (outside || !image.data[from + 3]) continue;
        image.data.copy(ground.data, (top * ground.width + left) * 4, from, from + 4);
      }
    }
  }
  return ground;
}

/** Desenha e salva cada peça, conferindo se nenhuma do mapa ficou sem desenho. */
export function saveArt(folder, art, things) {
  const missing = things.find(({ kind }) => !art[kind]);
  if (missing) throw new Error(`Falta o desenho de "${missing.kind}"`);
  const images = {};
  for (const [name, draw] of Object.entries(art)) {
    images[name] = draw();
    images[name].save(`${folder}/${name}.png`);
  }
  return images;
}
