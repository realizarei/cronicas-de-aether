import { type CSSProperties, useEffect, useState } from 'react';
import { useStore } from 'zustand';
import { commands } from '@/shared/commands';
import { cutsceneStore, type Subtitle } from '@/shared/stores/cutsceneStore';
import { useTypewriter } from '../dialogue/useTypewriter';
import './cutscene.css';

const SKIP_KEYS = ['Space', 'Enter', 'KeyE', 'Escape'];
const HOLD_MS = 800;

/** Barras de cinema, legenda e o aviso de pular. */
export function CutsceneOverlay() {
  const { active, subtitle, canSkip } = useStore(cutsceneStore);
  if (!active) return null;
  return (
    <div className="cutscene">
      {canSkip && <SkipButton />}
      {subtitle && <SubtitleLine key={subtitle.text} subtitle={subtitle} />}
    </div>
  );
}

function SubtitleLine({ subtitle: { text, voice, isCaption, onLight } }: { subtitle: Subtitle }) {
  const [visible] = useTypewriter(text, voice ?? '');
  return (
    <p
      className={isCaption ? 'cutscene-caption' : 'cutscene-subtitle'}
      data-on-light={onLight}
      role="status"
    >
      {text.slice(0, visible)}
      <span className="cutscene-hidden">{text.slice(visible)}</span>
    </p>
  );
}

/** Segurar pula. Um toque só não basta, para ninguém perder a cena sem querer. */
function SkipButton() {
  const [holding, setHolding] = useState(false);

  useEffect(() => {
    if (!holding) return;
    const timer = setTimeout(() => commands.emit('cutscene:skip', undefined), HOLD_MS);
    return () => clearTimeout(timer);
  }, [holding]);

  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (!SKIP_KEYS.includes(event.code)) return;
      event.preventDefault();
      if (!event.repeat) setHolding(true);
    };
    const release = () => setHolding(false);
    window.addEventListener('keydown', press);
    window.addEventListener('keyup', release);
    window.addEventListener('blur', release);
    return () => {
      window.removeEventListener('keydown', press);
      window.removeEventListener('keyup', release);
      window.removeEventListener('blur', release);
    };
  }, []);

  return (
    <button
      type="button"
      className="cutscene-skip"
      data-holding={holding}
      style={{ '--hold': `${HOLD_MS}ms` } as CSSProperties}
      onPointerDown={() => setHolding(true)}
      onPointerUp={() => setHolding(false)}
      onPointerLeave={() => setHolding(false)}
    >
      Segure para pular
    </button>
  );
}
