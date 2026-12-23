import type { Point } from '../../core/movement/ellipse';

/**
 * O túnel da fuga: uma tripa comprida que desce, com a Forja Viva comendo tudo atrás.
 * Usado pelo jogo e por tools/art/mine.mjs.
 */
export const ESCAPE = {
  name: 'O Túnel',
  width: 480,
  height: 6400,
  /** Altura de cada pedaço do desenho do chão. */
  slice: 1280,
  spawn: { x: 240, y: 190 } as Point,
  /** Onde não há mais para onde correr. */
  end: { x: 240, y: 6230 } as Point,
  /** O botão que desliga a máquina, na parede do fundo. */
  button: { x: 318, y: 6212 } as Point,
};

/** Onde o túnel se divide. `wrong` é o lado cheio de entulho, e é o que Dorna grita. */
export interface Fork {
  from: number;
  to: number;
  wrong: 1 | -1;
}
export const FORKS: readonly Fork[] = [
  { from: 940, to: 1330, wrong: -1 },
  { from: 2480, to: 2940, wrong: 1 },
  { from: 4180, to: 4680, wrong: -1 },
  { from: 5160, to: 5560, wrong: 1 },
];

/** Fendas de lado a lado. Só pulando. */
export const CRACKS: readonly number[] = [
  640, 1620, 2120, 2230, 3200, 3620, 3740, 4880, 5000, 5800, 5900,
];
export const CRACK_DEEP = 26;

/** Onde o teto cai quando alguém passa. */
export const ROCKFALLS: readonly number[] = [
  420, 800, 1460, 1840, 1900, 2380, 3040, 3440, 3500, 3960, 4080, 4760, 5080, 5680, 5740, 6000,
];

/** Pontos de onde se recomeça ao ser alcançado. */
export const RESTS: readonly number[] = [190, 1420, 3000, 4720];

const forkAt = (y: number): Fork | undefined => FORKS.find(({ from, to }) => y > from && y < to);

/** Meio do túnel naquela altura. */
export const middleAt = (y: number): number =>
  ESCAPE.width / 2 + Math.sin(y / 330) * 52 + Math.sin(y / 127) * 16;

/** Meia largura do túnel. Abre onde se divide, e no salão do fundo. */
export function halfAt(y: number): number {
  const fork = forkAt(y);
  const open = fork ? Math.sin(((y - fork.from) / (fork.to - fork.from)) * Math.PI) ** 0.5 : 0;
  const hall = Math.max(0, Math.min(1, (y - 6060) / 90));
  return 74 + Math.sin(y / 210) * 9 + open * 72 + hall * 46;
}

/** Meia largura da pedra que divide o túnel. Zero onde ela não existe. */
export function islandAt(y: number): number {
  const fork = forkAt(y);
  if (!fork) return 0;
  const share = (y - fork.from) / (fork.to - fork.from);
  if (share < 0.14 || share > 0.86) return 0;
  return 42 * Math.sin(((share - 0.14) / 0.72) * Math.PI) ** 0.6;
}

/** Quanto o ponto está dentro da pedra: negativo no chão, positivo na parede. */
export function wallAt(x: number, y: number): number {
  if (y < 60) return 60 - y;
  if (y > ESCAPE.height - 130) return y - (ESCAPE.height - 130);
  const far = Math.abs(x - middleAt(y));
  const island = islandAt(y);
  return Math.max(far - halfAt(y), island ? island - far : -99);
}

/** Entulho no caminho errado: anda-se devagar por cima. */
export function isRubble(x: number, y: number): boolean {
  const fork = forkAt(y);
  if (!fork || !islandAt(y)) return false;
  return Math.sign(x - middleAt(y)) === fork.wrong;
}
