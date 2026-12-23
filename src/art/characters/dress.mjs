import { CLASS_ART, TRAVELER } from './classes.mjs';
import { ATTACK_FRAMES, drawCharacter, FRAMES } from './draw.mjs';
import { SIZE } from './figure.mjs';
import { RACE_ART } from './races.mjs';

const DIRECTIONS = 8;

/** Troca a cor da roupa em toda peça que seguia a cor da classe. */
function recolor(outfit, ramp) {
  if (!ramp) return outfit;
  const usual = outfit.cloth[1];
  const swap = (piece) => (Array.isArray(piece) && piece[1] === usual ? ramp : piece);
  const next = Object.fromEntries(Object.entries(outfit).map(([key, piece]) => [key, swap(piece)]));
  // Quem vive de armadura mostra a cor na capa e no penacho.
  if (outfit.cape) next.cape = ramp;
  if (outfit.plume && outfit.plate) next.plume = ramp[1];
  return next;
}

/** Junta raça, classe e escolhas do jogador no que o desenhista entende. */
export function dress({ race, job, skin, hair, eyes, style, detail, outfit, hat }) {
  const body = { ...RACE_ART[race], skin, hair, style, eye: eyes };
  body.beard = detail === 'beard';
  body.freckles = detail === 'freckles';
  body.scar = detail === 'scar';
  if (detail === 'glasses') body.glasses = '#e8c66a';
  if (detail === 'marks') body.marks = hair[0];
  const clothes = recolor(job ? CLASS_ART[job] : TRAVELER, outfit);
  return { body, outfit: hat ? clothes : { ...clothes, hat: undefined, mask: false } };
}

/** Pinta um quadro numa imagem RGBA de largura `width`. */
function paint(data, width, pixels, left, top) {
  for (const [index, { color }] of pixels) {
    const at = ((top + Math.floor(index / SIZE)) * width + left + (index % SIZE)) * 4;
    const value = Number.parseInt(color.slice(1), 16);
    data[at] = value >> 16;
    data[at + 1] = (value >> 8) & 255;
    data[at + 2] = value & 255;
    data[at + 3] = 255;
  }
}

/** Um quadro só, olhando para `direction` (0 é de frente). */
export function drawPose(who, direction, frame, action) {
  const { body, outfit } = dress(who);
  const data = new Uint8ClampedArray(SIZE * SIZE * 4);
  paint(data, SIZE, drawCharacter(body, outfit, (direction * Math.PI) / 4, frame, action), 0, 0);
  return { data, width: SIZE, height: SIZE };
}

/** A folha inteira: uma linha por direção; parado, andando e, com classe, atacando. */
export function drawSheet(who) {
  const { body, outfit } = dress(who);
  const columns = FRAMES * 2 + (who.job ? ATTACK_FRAMES : 0);
  const width = SIZE * columns;
  const data = new Uint8ClampedArray(width * SIZE * DIRECTIONS * 4);
  for (let direction = 0; direction < DIRECTIONS; direction++)
    for (let column = 0; column < columns; column++) {
      const action = ['idle', 'move', 'attack'][Math.floor(column / FRAMES)];
      const yaw = (direction * Math.PI) / 4;
      const pixels = drawCharacter(body, outfit, yaw, column % FRAMES, action);
      paint(data, width, pixels, column * SIZE, direction * SIZE);
    }
  return { data, width, height: SIZE * DIRECTIONS };
}

/** Quanto esta raça é mais baixa que as outras, em pixels do desenho. */
export const dropOf = ({ race }) => RACE_ART[race]?.drop ?? 0;
