import { useEffect, useState } from 'react';
import { speakLetter } from '@/shared/audio/speak';

const MS_PER_LETTER = 28;

/**
 * Quantas letras do texto já apareceram, e uma função para mostrar todas de uma vez.
 * Cada letra sai com a voz de `speaker`.
 */
export function useTypewriter(text: string, speaker: string): [number, () => void] {
  const [visible, setVisible] = useState(0);
  const done = visible >= text.length;

  useEffect(() => {
    if (done) return;
    const timer = setInterval(() => setVisible((count) => count + 1), MS_PER_LETTER);
    return () => clearInterval(timer);
  }, [done]);

  useEffect(() => {
    if (visible > 0 && !done) speakLetter(speaker, text, visible - 1);
  }, [visible, done, speaker, text]);

  return [visible, () => setVisible(text.length)];
}
