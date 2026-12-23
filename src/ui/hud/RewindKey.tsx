import { useStore } from 'zustand';
import { heroStore } from '@/shared/stores/heroStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { touchInput } from '@/shared/touchInput';
import { useTouch } from '../touch/useTouch';
import './rewindKey.css';

/** O relógio de Horavã: aparece nas lutas de chefe enquanto ainda não foi usado. */
export function RewindKey() {
  const touch = useTouch();
  const canRewind = useStore(heroStore, (state) => state.canRewind);
  const playing = useStore(sessionStore, ({ phase }) => phase === 'playing');
  if (!canRewind || !playing) return null;
  return (
    <button
      type="button"
      className="rewind-key"
      aria-label="Voltar dois segundos"
      onPointerDown={() => touchInput.presses.add('rewind')}
    >
      <span className="rewind-dial" />
      {!touch && <kbd>Z</kbd>}
    </button>
  );
}
