import type { DialogueLine } from '@/core/dialogue/types';
import { commands } from '@/shared/commands';
import { answerStore } from '@/shared/stores/answerStore';
import { dialogueStore } from '@/shared/stores/dialogueStore';

let cancelCurrent: (() => void) | undefined;

/** Mostra uma fala com respostas embaixo e devolve a posição da escolhida. */
export function askChoice(
  line: DialogueLine,
  options: readonly string[],
  isFading = false,
): Promise<number> {
  cancelChoice();
  return new Promise((resolve) => {
    const off = commands.on('answer:pick', (index) => {
      cancelChoice();
      resolve(index);
    });
    cancelCurrent = off;
    dialogueStore.setState({ line });
    answerStore.setState({ options, isFading });
  });
}

/** Fecha a pergunta sem resposta. Quem a esperava não continua. */
export function cancelChoice(): void {
  if (!cancelCurrent) return;
  cancelCurrent();
  cancelCurrent = undefined;
  answerStore.setState({ options: null });
  dialogueStore.setState({ line: null });
}
