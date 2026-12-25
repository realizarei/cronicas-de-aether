import { useSyncExternalStore } from 'react';

function subscribe(onChange: () => void): () => void {
  document.addEventListener('fullscreenchange', onChange);
  return () => document.removeEventListener('fullscreenchange', onChange);
}

interface KeyboardLock {
  keyboard?: { lock?: (codes: string[]) => Promise<void> };
}

/** Em tela cheia, o Esc continua pausando o jogo. Para sair, segure Esc ou use o menu. */
async function enter(): Promise<void> {
  await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
  // Só alguns navegadores deixam. Nos outros, o Esc sai da tela cheia.
  await (navigator as KeyboardLock).keyboard?.lock?.(['Escape']);
}

function toggle(): void {
  const request = document.fullscreenElement ? document.exitFullscreen() : enter();
  // O navegador pode recusar; nesse caso o botão continua mostrando o estado real.
  request.catch((error: unknown) => console.warn('Tela cheia recusada pelo navegador', error));
}

export function useFullscreen(): [boolean, () => void] {
  const isFullscreen = useSyncExternalStore(subscribe, () => document.fullscreenElement !== null);
  return [isFullscreen, toggle];
}
