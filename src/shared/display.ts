export const GAME_WIDTH = 480;
export const GAME_HEIGHT = 270;

/** Tamanhos fixos da imagem, em pixels da tela. */
export const RESOLUTIONS = [
  '960x540',
  '1280x720',
  '1366x768',
  '1600x900',
  '1920x1080',
  '2560x1440',
  '3840x2160',
] as const;
/** O melhor para a tela, sempre cheio, cada pixel do jogo inteiro, ou um tamanho fixo. */
export type ScreenSize = 'auto' | 'full' | 'exact' | (typeof RESOLUTIONS)[number];

const widthOf = (size: ScreenSize) => Number.parseInt(size, 10) || null;
/** Quanto da tela o pixel exato precisa cobrir para valer a pena. */
const NEARLY = 0.94;

/**
 * Quantos pixels CSS cada pixel do jogo ocupa, sem nunca passar da janela. No pixel exato, cada um
 * ocupa um número inteiro de pixels físicos da tela.
 * O retorno é em pixels CSS, então pode ser fracionário quando o Windows usa zoom (ex.: 125%).
 */
export function computePixelScale(
  viewportWidth: number,
  viewportHeight: number,
  devicePixelRatio: number,
  size: ScreenSize = 'auto',
): number {
  const fit = Math.min(
    (viewportWidth * devicePixelRatio) / GAME_WIDTH,
    (viewportHeight * devicePixelRatio) / GAME_HEIGHT,
  );
  const whole = Math.max(0.25, fit) / devicePixelRatio;
  if (size === 'full') return whole;
  // A tolerância evita perder um nível por erro de ponto flutuante em tela cheia.
  const step = Math.floor(fit + 0.001);
  const exact = Math.max(1, step) / devicePixelRatio;
  if (size === 'exact') return exact;
  // Se o pixel exato deixaria uma borda grande, encher vale mais.
  if (size === 'auto') return step / fit >= NEARLY ? exact : whole;
  return Math.min(whole, (widthOf(size) ?? GAME_WIDTH) / GAME_WIDTH / devicePixelRatio);
}
