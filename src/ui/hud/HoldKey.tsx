import { type CSSProperties, useEffect } from 'react';
import { useStore } from 'zustand';
import { umbravelLabels } from '@/content/dialogues/chapterFifteen';
import { holdStore } from '@/shared/stores/holdStore';
import { codesFor } from '@/shared/stores/keysStore';
import { touchInput } from '@/shared/touchInput';
import { useKeyName } from '../components/KeyCap';
import { useTouch } from '../touch/useTouch';
import './holdKey.css';

const press = () => {
  touchInput.keys.add(codesFor('act')[0] ?? 'KeyE');
};
const release = () => {
  for (const code of codesFor('act')) touchInput.keys.delete(code);
};

/** Uma tecla só, e uma barra de força que desce devagar. */
export function HoldKey() {
  const touch = useTouch();
  const name = useKeyName('act');
  const { isActive, isHeld, strength } = useStore(holdStore);
  // O botão some com o dedo ainda em cima: ninguém mais avisaria que soltou.
  useEffect(() => (isActive ? release : undefined), [isActive]);
  if (!isActive) return null;
  return (
    <button
      type="button"
      className="hold-key"
      data-held={isHeld}
      style={{ '--fill': strength } as CSSProperties}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        press();
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onContextMenu={(event) => event.preventDefault()}
    >
      <kbd>{touch ? '◉' : name}</kbd>
      <span>{umbravelLabels.hold}</span>
      <i />
    </button>
  );
}
