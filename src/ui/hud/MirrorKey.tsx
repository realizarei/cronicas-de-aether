import type { CSSProperties } from 'react';
import { useStore } from 'zustand';
import { heroStore } from '@/shared/stores/heroStore';
import { hasReflection, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { touchInput } from '@/shared/touchInput';
import { useTouch } from '../touch/useTouch';
import './mirrorKey.css';

/** O espelho de Cristalys: chama o próprio reflexo para lutar junto. */
export function MirrorKey() {
  const touch = useTouch();
  const known = useStore(progressStore, hasReflection);
  const cooldown = useStore(heroStore, (state) => state.mirrorCooldown);
  const playing = useStore(sessionStore, ({ phase }) => phase === 'playing');
  if (!known || !playing) return null;
  return (
    <button
      type="button"
      className="mirror-key"
      aria-label="Chamar o reflexo"
      data-cooling={cooldown > 0}
      style={{ '--cooldown': cooldown } as CSSProperties}
      onPointerDown={() => touchInput.presses.add('mirror')}
    >
      <span className="mirror-glass" />
      {!touch && <kbd>X</kbd>}
    </button>
  );
}
