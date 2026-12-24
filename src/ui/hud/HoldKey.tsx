import { type CSSProperties, useEffect } from 'react';
import { useStore } from 'zustand';
import { umbravelLabels } from '@/content/dialogues/chapterFifteen';
import { holdStore } from '@/shared/stores/holdStore';
import { touchInput } from '@/shared/touchInput';
import { useTouch } from '../touch/useTouch';
import './holdKey.css';

const press = () => {
  touchInput.keys.add('KeyE');
};
const release = () => {
  touchInput.keys.delete('KeyE');
};

/** Uma tecla só, e uma barra de força que desce devagar. */
export function HoldKey() {
  const touch = useTouch();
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
      <kbd>{touch ? '◉' : 'E'}</kbd>
      <span>{umbravelLabels.hold}</span>
      <i />
    </button>
  );
}
