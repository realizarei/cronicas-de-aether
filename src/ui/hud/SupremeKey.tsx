import type { CSSProperties } from 'react';
import { useStore } from 'zustand';
import { supremes } from '@/content/supremes';
import { heroStore } from '@/shared/stores/heroStore';
import { hasSupreme, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { touchInput } from '@/shared/touchInput';
import { useTouch } from '../touch/useTouch';
import './supremeKey.css';

/** O golpe supremo de Trincália, que demora a voltar. */
export function SupremeKey() {
  const touch = useTouch();
  const chosen = useStore(progressStore, (state) => state.supreme);
  const cooldown = useStore(heroStore, (state) => state.supremeCooldown);
  const playing = useStore(sessionStore, ({ phase }) => phase === 'playing');
  const known = useStore(progressStore, hasSupreme);
  const supreme = supremes[chosen];
  if (!supreme || !known || !playing) return null;
  return (
    <button
      type="button"
      className="supreme-key"
      aria-label={supreme.name}
      data-kind={chosen}
      data-cooling={cooldown > 0}
      style={{ '--cooldown': cooldown } as CSSProperties}
      onPointerDown={() => touchInput.presses.add('supreme')}
    >
      <span className="supreme-face" />
      {!touch && <kbd>B</kbd>}
    </button>
  );
}
