/** Número fixo de 0 a 1 para um par de inteiros. */
export function hash2(x, y, seed = 0) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

/** Mosaico irregular: de qual pedaço é o ponto, e quanto falta até a emenda. */
export function mosaic(x, y, size, seed = 0) {
  const [cx, cy] = [Math.floor(x / size), Math.floor(y / size)];
  let near = { far: 1e9, id: 0, x: 0, y: 0 };
  let second = 1e9;
  for (let j = cy - 1; j <= cy + 1; j++)
    for (let i = cx - 1; i <= cx + 1; i++) {
      const px = (i + 0.15 + hash2(i, j, seed) * 0.7) * size;
      const py = (j + 0.15 + hash2(i, j, seed + 9) * 0.7) * size;
      const far = Math.hypot(x - px, y - py);
      if (far < near.far) {
        second = near.far;
        near = { far, id: hash2(i, j, seed + 21), x: px, y: py };
      } else if (far < second) second = far;
    }
  return { ...near, edge: second - near.far };
}
