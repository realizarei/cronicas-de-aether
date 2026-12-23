import { useEffect, useState } from 'react';
import { speakLetter } from '@/shared/audio/speak';
import { settingsStore } from '@/shared/stores/settingsStore';

const MS_PER_LETTER = { slow: 46, normal: 28, fast: 13, instant: 0 };

/**
 * Quantas letras do texto já apareceram, e uma função para mostrar todas de uma vez.
 * Cada letra sai com a voz de `speaker`.
 */
export function useTypewriter(text: string, speaker: string): [number, () => void] {
  const pace = MS_PER_LETTER[settingsStore.getState().text];
  const [visible, setVisible] = useState(pace ? 0 : text.length);
  const done = visible >= text.length;

  useEffect(() => {
    if (done) return;
    const timer = setInterval(() => setVisible((count) => count + 1), pace);
    return () => clearInterval(timer);
  }, [done, pace]);

  useEffect(() => {
    if (visible > 0 && !done) speakLetter(speaker, text, visible - 1);
  }, [visible, done, speaker, text]);

  return [visible, () => setVisible(text.length)];
}
