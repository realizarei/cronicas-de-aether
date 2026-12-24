import { commands } from '@/shared/commands';
import { finishSentence, sentencePromptStore } from '@/shared/stores/sentencePromptStore';

let cancelCurrent: (() => void) | undefined;

/** Abre o campo da pena e devolve a frase escrita. */
export function askSentence(): Promise<string> {
  cancelSentence();
  return new Promise((resolve) => {
    cancelCurrent = commands.on('sentence:confirm', (raw) => {
      const sentence = finishSentence(raw);
      if (!sentence) return;
      cancelSentence();
      resolve(sentence);
    });
    sentencePromptStore.setState({ open: true });
  });
}

/** Fecha o campo sem frase. Quem a esperava não continua. */
export function cancelSentence(): void {
  cancelCurrent?.();
  cancelCurrent = undefined;
  sentencePromptStore.setState({ open: false });
}
