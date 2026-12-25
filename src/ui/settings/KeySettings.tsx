import { useEffect, useState } from 'react';
import { useStore } from 'zustand';
import { type Action, keyName, sameKey } from '@/core/input/keys';
import { playSound } from '@/shared/audio/playSound';
import { bindKey, keysStore } from '@/shared/stores/keysStore';
import {
  canRewind,
  canWrite,
  hasReflection,
  hasSupreme,
  knowsBondSkill,
  knowsClassSkill,
  knowsForgeSkill,
  knowsStarSkill,
  type ProgressState,
  progressStore,
} from '@/shared/stores/progressStore';

interface Row {
  action: Action;
  label: string;
  /** O que ainda não foi liberado não aparece, para não estragar surpresa. */
  isKnown?: (progress: ProgressState) => boolean;
}

const ROWS: readonly Row[] = [
  { action: 'up', label: 'Andar para cima' },
  { action: 'left', label: 'Andar para a esquerda' },
  { action: 'down', label: 'Andar para baixo' },
  { action: 'right', label: 'Andar para a direita' },
  { action: 'attack', label: 'Atacar' },
  { action: 'heavy', label: 'Golpe pesado' },
  { action: 'roll', label: 'Rolar' },
  { action: 'jump', label: 'Pular' },
  { action: 'act', label: 'Conversar e interagir' },
  { action: 'skill', label: 'Habilidade da classe', isKnown: knowsClassSkill },
  { action: 'star', label: 'Habilidade da Estrela', isKnown: knowsStarSkill },
  { action: 'bond', label: 'Terceira habilidade', isKnown: knowsBondSkill },
  { action: 'forge', label: 'Quarta habilidade', isKnown: knowsForgeSkill },
  { action: 'crave', label: 'Só mais um pouco', isKnown: ({ king }) => king === 'defeated' },
  { action: 'rewind', label: 'Voltar no tempo', isKnown: canRewind },
  { action: 'mirror', label: 'Chamar o reflexo', isKnown: hasReflection },
  { action: 'word', label: 'Usar a palavra', isKnown: canWrite },
  { action: 'supreme', label: 'Golpe supremo', isKnown: hasSupreme },
  { action: 'pause', label: 'Pausar, além do Esc' },
];

/** A lista de teclas. Clique numa linha e aperte a tecla nova. */
export function KeySettings() {
  const { keys, names } = useStore(keysStore);
  const progress = useStore(progressStore);
  const [waiting, setWaiting] = useState<Action | null>(null);
  const [refused, setRefused] = useState<Action | null>(null);

  useEffect(() => {
    if (!waiting) return;
    const stop = (event: Event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    const take = (code: string, written?: string) => {
      const isGood = bindKey(waiting, code, written);
      playSound(isGood ? 'select' : 'click');
      setRefused(isGood ? null : waiting);
      setWaiting(null);
    };
    const onKey = (event: KeyboardEvent) => {
      stop(event);
      if (event.repeat) return;
      if (event.code === 'Escape') setWaiting(null);
      else take(sameKey(event.code), event.key);
    };
    const onMouse = (event: MouseEvent) => {
      stop(event);
      // O clique que ainda vem deste aperto não pode abrir outra linha.
      window.addEventListener('click', stop, { capture: true, once: true });
      window.addEventListener('contextmenu', stop, { capture: true, once: true });
      setTimeout(() => {
        window.removeEventListener('click', stop, true);
        window.removeEventListener('contextmenu', stop, true);
      }, 400);
      take(`Mouse${event.button}`);
    };
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('mousedown', onMouse, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('mousedown', onMouse, true);
    };
  }, [waiting]);

  return (
    <>
      {ROWS.filter(({ isKnown }) => isKnown?.(progress) ?? true).map(({ action, label }) => {
        const isWaiting = waiting === action;
        const value = isWaiting
          ? 'Aperte uma tecla...'
          : refused === action
            ? 'Essa não dá'
            : keyName(keys[action], names);
        return (
          <button
            key={action}
            type="button"
            className="option-row key-row"
            data-waiting={isWaiting}
            aria-label={`${label}: ${value}. Clique para trocar`}
            onClick={() => {
              playSound('click');
              setRefused(null);
              setWaiting(action);
            }}
          >
            <span className="option-label">{label}</span>
            <kbd>{value}</kbd>
          </button>
        );
      })}
    </>
  );
}
