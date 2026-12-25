import { createStore } from 'zustand/vanilla';
import {
  type Action,
  codesOf,
  DEFAULT_KEYS,
  type KeyMap,
  keyName,
  moveName,
  rebind,
  repairKeys,
} from '@/core/input/keys';

const KEY = 'aether-keys';

interface KeysState {
  keys: KeyMap;
  /** O que cada tecla escreve no teclado desta pessoa. */
  names: Readonly<Record<string, string>>;
}

function read(): KeysState {
  try {
    const { keys, names } = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<KeysState>;
    const known = Object.entries(names ?? {}).filter(
      ([, name]) => typeof name === 'string' && name.length === 1,
    );
    return { keys: repairKeys(keys), names: Object.fromEntries(known) };
  } catch {
    return { keys: DEFAULT_KEYS, names: {} };
  }
}

/** As teclas que a pessoa escolheu. Ficam neste navegador, separadas do save. */
export const keysStore = createStore<KeysState>()(read);

function keep(state: Partial<KeysState>): void {
  keysStore.setState(state);
  try {
    localStorage.setItem(KEY, JSON.stringify(keysStore.getState()));
  } catch {
    // Sem armazenamento, a troca vale só até fechar o jogo.
  }
}

/** Falso quando aquela tecla não pode fazer isso. */
export function bindKey(action: Action, code: string, written = ''): boolean {
  const { keys, names } = keysStore.getState();
  const next = rebind(keys, action, code);
  if (!next) return false;
  const isMark = written.length === 1 && written.trim() !== '';
  keep({ keys: next, names: isMark ? { ...names, [code]: written.toUpperCase() } : names });
  return true;
}

export const resetKeys = (): void => keep({ keys: DEFAULT_KEYS });

/** As teclas de uma ação, para quem lê o teclado direto. */
export const codesFor = (action: Action): string[] => codesOf(keysStore.getState().keys, action);

/** Troca `[roll]`, `[jump]` e `[move]` pelo nome da tecla de cada um. */
export function withKeys(text: string, { keys, names } = keysStore.getState()): string {
  return text.replace(/\[([a-z]+)\]/g, (whole, name: string) => {
    if (name === 'move') return moveName(keys, names);
    return name in keys ? keyName(keys[name as Action], names) : whole;
  });
}
