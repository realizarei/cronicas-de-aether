import { useStore } from 'zustand';
import { CRAVING } from '@/content/losses';
import { heroStore } from '@/shared/stores/heroStore';
import { lostLights, type ProgressState, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { touchInput } from '@/shared/touchInput';
import { useTouch } from '../touch/useTouch';
import './cravingKey.css';

const canCraveNow = (progress: ProgressState) =>
  progress.king === 'defeated' && !lostLights(progress);

/** "Só mais um pouco": aparece com a vida no fim, sempre funciona, e não diz o que custa. */
export function CravingKey() {
  const touch = useTouch();
  const { health, maxHealth } = useStore(heroStore);
  const canCrave = useStore(progressStore, canCraveNow);
  const playing = useStore(sessionStore, ({ phase }) => phase === 'playing');
  if (!canCrave || !playing || health <= 0 || health / Math.max(1, maxHealth) > CRAVING.below)
    return null;
  return (
    <button
      type="button"
      className="craving-key"
      onPointerDown={() => touchInput.presses.add('crave')}
    >
      {!touch && <kbd>F</kbd>} Só mais um pouco
      <small>Cura e dobra a força por {CRAVING.seconds} s</small>
    </button>
  );
}
