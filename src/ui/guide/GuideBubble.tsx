import type { CSSProperties } from 'react';
import { useStore } from 'zustand';
import { guideStore } from '@/shared/stores/guideStore';
import { useTypewriter } from '../dialogue/useTypewriter';
import './guideBubble.css';

/** Balão do guia, no canto. Some sozinho e não atrapalha o jogo. */
export function GuideBubble() {
  const { id, name, row, text } = useStore(guideStore);
  return text && <Bubble key={id} name={name} row={row} text={text} />;
}

function Bubble({ name, row, text }: { name: string; row: number; text: string }) {
  const [visible] = useTypewriter(text, name);
  return (
    <aside className="guide-bubble" style={{ '--row': row } as CSSProperties}>
      <span className="guide-face" />
      <p role="status">
        <strong>{name}: </strong>
        {text.slice(0, visible)}
        <span className="guide-hidden">{text.slice(visible)}</span>
      </p>
    </aside>
  );
}
