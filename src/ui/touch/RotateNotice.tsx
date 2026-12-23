import { useEffect, useSyncExternalStore } from 'react';
import { commands } from '@/shared/commands';
import { sessionStore } from '@/shared/stores/sessionStore';
import { canGoFullscreen, goLandscape } from './landscape';
import { useTouch } from './useTouch';
import './rotateNotice.css';

const portrait = matchMedia('(orientation: portrait)');

function subscribe(onChange: () => void): () => void {
  portrait.addEventListener('change', onChange);
  return () => portrait.removeEventListener('change', onChange);
}

const isInstalled = () =>
  matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;

/** O jogo é deitado. Em pé, ele pausa e pede para girar. */
export function RotateNotice() {
  const touch = useTouch();
  const isPortrait = useSyncExternalStore(subscribe, () => portrait.matches);
  const isOpen = touch && isPortrait;

  useEffect(() => {
    if (isOpen && sessionStore.getState().phase === 'playing')
      commands.emit('game:pause', undefined);
  }, [isOpen]);

  if (!isOpen) return null;
  return (
    <section className="rotate-notice" aria-label="Vire o celular">
      <span className="rotate-phone" aria-hidden="true" />
      <h1>Crônicas de Aether</h1>
      <p>Vire o celular de lado para jogar.</p>
      {canGoFullscreen() ? (
        <button type="button" onClick={() => void goLandscape()}>
          Deitar a tela
        </button>
      ) : (
        <p className="rotate-tip">Não virou? Desligue o bloqueio de rotação do aparelho.</p>
      )}
      {!canGoFullscreen() && !isInstalled() && (
        <p className="rotate-tip">
          Para jogar em tela cheia, toque em Compartilhar e em Adicionar à Tela de Início. Faça isso
          antes de começar, porque o save não vai junto.
        </p>
      )}
    </section>
  );
}
