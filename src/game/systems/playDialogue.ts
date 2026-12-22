import type { DialogueLine } from '@/core/dialogue/types';
import { commands } from '@/shared/commands';
import { dialogueStore } from '@/shared/stores/dialogueStore';

let cancelCurrent: (() => void) | undefined;

/** Mostra as falas em ordem, avançando a pedido da interface. Termina depois da última. */
export function playDialogue(lines: readonly DialogueLine[]): Promise<void> {
  cancelDialogue();
  return new Promise((resolve) => {
    let index = 0;
    const show = () => dialogueStore.setState({ line: lines[index] ?? null });
    const off = commands.on('dialogue:advance', () => {
      index += 1;
      show();
      if (index < lines.length) return;
      off();
      cancelCurrent = undefined;
      resolve();
    });
    cancelCurrent = off;
    show();
  });
}

/** Fecha a conversa sem concluí-la. Quem a esperava não continua. */
export function cancelDialogue(): void {
  cancelCurrent?.();
  cancelCurrent = undefined;
  dialogueStore.setState({ line: null });
}
