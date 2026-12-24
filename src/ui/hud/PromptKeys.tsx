import { useEffect } from 'react';
import { useStore } from 'zustand';
import { eveLabels } from '@/content/dialogues/chapterEighteen';
import { commands } from '@/shared/commands';
import { promptStore } from '@/shared/stores/promptStore';
import { useTouch } from '../touch/useTouch';
import './promptKeys.css';

/** As teclas das cenas em que só resta escolher uma delas. */
export function PromptKeys() {
  const touch = useTouch();
  const { prompts, blinks } = useStore(promptStore);

  useEffect(() => {
    if (!prompts.length) return;
    const press = (event: KeyboardEvent) => {
      if (event.repeat || !prompts.some(({ code }) => code === event.code)) return;
      event.preventDefault();
      commands.emit('prompt:press', event.code);
    };
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  }, [prompts]);

  if (blinks)
    return (
      <p className="prompt-blink">
        {!touch && <kbd>F</kbd>} {eveLabels.more}
      </p>
    );
  if (!prompts.length) return null;
  return (
    <div className="prompt-keys">
      {prompts.map(({ code, label, tone }) => (
        <button
          key={code}
          type="button"
          data-tone={tone}
          onPointerDown={() => commands.emit('prompt:press', code)}
        >
          {!touch && <kbd>{code.replace('Key', '')}</kbd>} {label}
        </button>
      ))}
    </div>
  );
}
