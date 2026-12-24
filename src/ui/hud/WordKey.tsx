import { useStore } from 'zustand';
import { heroStore } from '@/shared/stores/heroStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { touchInput } from '@/shared/touchInput';
import { useTouch } from '../touch/useTouch';
import './wordKey.css';

/** A pena de Páginara: aparece em luta enquanto a palavra não foi escrita. */
export function WordKey() {
  const touch = useTouch();
  const canWord = useStore(heroStore, (state) => state.canWord);
  const playing = useStore(sessionStore, ({ phase }) => phase === 'playing');
  if (!canWord || !playing) return null;
  return (
    <button
      type="button"
      className="word-key"
      aria-label="Escrever uma palavra"
      onPointerDown={() => touchInput.presses.add('word')}
    >
      <span className="word-quill" />
      {!touch && <kbd>V</kbd>}
    </button>
  );
}
