import { useStore } from 'zustand';
import { choiceStore } from '@/shared/stores/choiceStore';
import { playerStore } from '@/shared/stores/playerStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { useDeviceText } from '../touch/useTouch';
import './controlsHint.css';

/** Ensina a andar enquanto o jogador ainda é só uma alma. */
export function ControlsHint() {
  const phase = useStore(sessionStore, (state) => state.phase);
  const formless = useStore(playerStore, (state) => state.race === null);
  const covered = useStore(choiceStore, (state) => state.option !== null);
  const hint = useDeviceText('{Ande com [move] ou setas|Arraste o dedo na esquerda para andar}');
  if (phase !== 'playing' || !formless) return null;
  return (
    <p className="controls-hint" hidden={covered}>
      {hint}
    </p>
  );
}
