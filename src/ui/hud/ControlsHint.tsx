import { useStore } from 'zustand';
import { choiceStore } from '@/shared/stores/choiceStore';
import { playerStore } from '@/shared/stores/playerStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import './controlsHint.css';

/** Ensina a andar enquanto o jogador ainda é só uma alma. */
export function ControlsHint() {
  const phase = useStore(sessionStore, (state) => state.phase);
  const formless = useStore(playerStore, (state) => state.race === null);
  const covered = useStore(choiceStore, (state) => state.option !== null);
  if (phase !== 'playing' || !formless) return null;
  return (
    <p className="controls-hint" hidden={covered}>
      Ande com WASD ou setas
    </p>
  );
}
