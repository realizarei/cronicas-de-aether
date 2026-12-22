import { useSyncExternalStore } from 'react';

function subscribe(onChange: () => void): () => void {
  document.addEventListener('fullscreenchange', onChange);
  return () => document.removeEventListener('fullscreenchange', onChange);
}

function toggle(): void {
  const request = document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
  // O navegador pode recusar; nesse caso o botão continua mostrando o estado real.
  request.catch((error: unknown) => console.warn('Tela cheia recusada pelo navegador', error));
}

export function useFullscreen(): [boolean, () => void] {
  const isFullscreen = useSyncExternalStore(subscribe, () => document.fullscreenElement !== null);
  return [isFullscreen, toggle];
}
