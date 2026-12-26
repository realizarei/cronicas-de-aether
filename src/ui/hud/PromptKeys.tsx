import { useEffect } from 'react';
import { useStore } from 'zustand';
import { eveLabels } from '@/content/dialogues/chapterEighteen';
import type { Action } from '@/core/input/keys';
import { commands } from '@/shared/commands';
import { codesFor } from '@/shared/stores/keysStore';
import { promptStore } from '@/shared/stores/promptStore';
import { KeyCap } from '../components/KeyCap';
import './promptKeys.css';

/** A cena pede pelo nome de fábrica; aqui vale a tecla que a pessoa escolheu. */
const actionOf = (code: string): Action => (code === 'KeyF' ? 'crave' : 'act');

/** As teclas das cenas em que só resta escolher uma delas. */
export function PromptKeys() {
  const { prompts, blinks, isLow } = useStore(promptStore);

  useEffect(() => {
    if (!prompts.length) return;
    const press = (event: KeyboardEvent) => {
      const asked = prompts.find(({ code }) => codesFor(actionOf(code)).includes(event.code));
      if (event.repeat || !asked) return;
      event.preventDefault();
      commands.emit('prompt:press', asked.code);
    };
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  }, [prompts]);

  if (blinks)
    return (
      <p className="prompt-blink">
        <KeyCap action="crave" /> {eveLabels.more}
      </p>
    );
  if (!prompts.length) return null;
  return (
    <div className="prompt-keys" data-low={isLow}>
      {prompts.map(({ code, label, tone, isHeld }) => (
        <button
          key={code}
          type="button"
          data-tone={tone}
          data-held={isHeld}
          onPointerDown={() => commands.emit('prompt:press', code)}
        >
          <KeyCap action={actionOf(code)} /> {label}
        </button>
      ))}
    </div>
  );
}
