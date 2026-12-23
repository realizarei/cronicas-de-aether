import { type PointerEvent, useEffect, useRef } from 'react';
import { playSound } from '@/shared/audio/playSound';
import './optionRow.css';

interface OptionRowProps {
  label: string;
  value: string;
  /** Anda uma opção: -1 para trás, 1 para a frente. */
  onStep: (step: -1 | 1) => void;
  /** Quanto da barrinha está cheia, de 0 a 1. Sem ela, só o texto aparece. */
  fill?: number;
  /** Cor mostrada num quadradinho. */
  color?: string | undefined;
}

/**
 * Linha de opção com setas dos dois lados. Dentro de um ButtonMenu, muda com ← →, A e D,
 * com um clique em cada seta ou com o dedo.
 */
export function OptionRow({ label, value, onStep, fill, color }: OptionRowProps) {
  const rowRef = useRef<HTMLButtonElement>(null);
  const stepRef = useRef(onStep);
  stepRef.current = onStep;

  const change = (step: -1 | 1) => {
    playSound('click');
    stepRef.current(step);
  };

  useEffect(() => {
    const onKeyDown = ({ code }: KeyboardEvent) => {
      if (!rowRef.current || !('selected' in rowRef.current.dataset)) return;
      const step = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[code] as -1 | 1 | undefined;
      if (!step) return;
      playSound('click');
      stepRef.current(step);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const pick = (event: PointerEvent<HTMLButtonElement>) => {
    // A metade esquerda do valor volta; o resto da linha avança. O dedo não precisa acertar a seta.
    const box = event.currentTarget.querySelector('.option-value')?.getBoundingClientRect();
    if (!box) return;
    const isBack =
      event.clientX < box.x + box.width / 2 && event.clientX > box.x - box.height * 1.6;
    change(isBack ? -1 : 1);
  };

  return (
    <button
      ref={rowRef}
      type="button"
      className="option-row"
      aria-label={`${label}: ${value}`}
      onPointerUp={pick}
      // O Enter chega como clique sem ponteiro.
      onClick={(event) => event.detail === 0 && change(1)}
    >
      <span className="option-label">{label}</span>
      <span className="option-arrow" data-step="back" />
      <span className="option-value">
        {color && <span className="option-color" style={{ background: color }} />}
        {fill === undefined ? null : (
          <span className="option-bar">
            <span style={{ width: `${fill * 100}%` }} />
          </span>
        )}
        <span className="option-text">{value}</span>
      </span>
      <span className="option-arrow" data-step="next" />
    </button>
  );
}
