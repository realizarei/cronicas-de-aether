import { commands } from '@/shared/commands';
import { type Prompt, promptStore } from '@/shared/stores/promptStore';

/** Mostra estas teclas e espera uma delas. Elas continuam na tela até `clearPrompts`. */
export function pressPrompt(prompts: readonly Prompt[], isLow = false): Promise<string> {
  promptStore.setState({ prompts, isLow });
  return new Promise((resolve) => {
    const off = commands.on('prompt:press', (code) => {
      off();
      resolve(code);
    });
  });
}

export const clearPrompts = () =>
  promptStore.setState({ prompts: [], blinks: false, isLow: false });
