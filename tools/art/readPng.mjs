import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { Canvas } from './png.mjs';

const paeth = (a, b, c) => {
  const p = a + b - c;
  const [pa, pb, pc] = [Math.abs(p - a), Math.abs(p - b), Math.abs(p - c)];
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
};

/** Lê um PNG RGBA de 8 bits, que é o que os desenhos do jogo usam. */
export function readPng(path) {
  const file = readFileSync(path);
  const [width, height] = [file.readUInt32BE(16), file.readUInt32BE(20)];
  if (file[24] !== 8 || file[25] !== 6) throw new Error(`${path} não é RGBA de 8 bits`);
  const parts = [];
  for (let at = 8; at < file.length; ) {
    const long = file.readUInt32BE(at);
    if (file.toString('ascii', at + 4, at + 8) === 'IDAT')
      parts.push(file.subarray(at + 8, at + 8 + long));
    at += long + 12;
  }
  const raw = inflateSync(Buffer.concat(parts));
  const canvas = new Canvas(width, height);
  const line = width * 4;
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (line + 1)];
    for (let i = 0; i < line; i++) {
      const left = i >= 4 ? canvas.data[y * line + i - 4] : 0;
      const up = y ? canvas.data[(y - 1) * line + i] : 0;
      const corner = y && i >= 4 ? canvas.data[(y - 1) * line + i - 4] : 0;
      const add = [0, left, up, (left + up) >> 1, paeth(left, up, corner)][filter];
      canvas.data[y * line + i] = (raw[y * (line + 1) + 1 + i] + add) & 255;
    }
  }
  return canvas;
}
