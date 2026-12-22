import { finishName } from '@/core/character/name';
import { commands } from '@/shared/commands';
import { namePromptStore } from '@/shared/stores/namePromptStore';

let stopListening: (() => void) | undefined;

/** Abre o pedido de nome e termina com o primeiro nome válido. */
export function askName(): Promise<string> {
  cancelAskName();
  return new Promise((resolve) => {
    stopListening = commands.on('name:confirm', (raw) => {
      const name = finishName(raw);
      if (!name) return;
      cancelAskName();
      resolve(name);
    });
    namePromptStore.setState({ open: true });
  });
}

/** Fecha o pedido sem resposta. Quem a esperava não continua. */
export function cancelAskName(): void {
  stopListening?.();
  stopListening = undefined;
  namePromptStore.setState({ open: false });
}
