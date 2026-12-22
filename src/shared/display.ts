export const GAME_WIDTH = 480;
export const GAME_HEIGHT = 270;

/**
 * Maior escala em que cada pixel do jogo ocupa um número inteiro de pixels físicos da tela.
 * O retorno é em pixels CSS, então pode ser fracionário quando o Windows usa zoom (ex.: 125%).
 */
export function computePixelScale(
  viewportWidth: number,
  viewportHeight: number,
  devicePixelRatio: number,
): number {
  const fit = Math.min(
    (viewportWidth * devicePixelRatio) / GAME_WIDTH,
    (viewportHeight * devicePixelRatio) / GAME_HEIGHT,
  );
  // A tolerância evita perder um nível por erro de ponto flutuante em tela cheia.
  return Math.max(1, Math.floor(fit + 0.001)) / devicePixelRatio;
}
