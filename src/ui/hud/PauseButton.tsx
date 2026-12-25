import { useEffect } from 'react';
import { useStore } from 'zustand';
import { commands } from '@/shared/commands';
import { codesFor } from '@/shared/stores/keysStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { useTouch } from '../touch/useTouch';
import './pauseButton.css';

const pause = () => commands.emit('game:pause', undefined);

/** Botãozinho de pausa no canto, que também ensina a tecla. */
export function PauseButton() {
  const playing = useStore(sessionStore, ({ phase, area }) => phase === 'playing' && area !== null);
  const touch = useTouch();
  useEffect(() => {
    if (!playing) return;
    const onKeyDown = ({ code, repeat }: KeyboardEvent) => {
      if (!repeat && (code === 'Escape' || codesFor('pause').includes(code))) pause();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [playing]);
  if (!playing) return null;
  return (
    <button type="button" className="pause-button" onClick={pause} aria-label="Pausar">
      {!touch && 'Esc '}
      <span aria-hidden="true" />
    </button>
  );
}
