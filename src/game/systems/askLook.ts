import type { Look } from '@/core/character/look';
import { commands } from '@/shared/commands';
import { wardrobeStore } from '@/shared/stores/wardrobeStore';

let stopListening: (() => void) | undefined;

/** Abre o espelho e termina com a aparência escolhida. */
export function askLook(): Promise<Look> {
  cancelAskLook();
  return new Promise((resolve) => {
    stopListening = commands.on('look:done', (look) => {
      cancelAskLook();
      resolve(look);
    });
    wardrobeStore.setState({ open: true });
  });
}

/** Fecha o espelho sem resposta. Quem a esperava não continua. */
export function cancelAskLook(): void {
  stopListening?.();
  stopListening = undefined;
  wardrobeStore.setState({ open: false });
}
