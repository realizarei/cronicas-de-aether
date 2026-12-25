import { useStore } from 'zustand';
import { type Action, keyName, keyShort } from '@/core/input/keys';
import { keysStore } from '@/shared/stores/keysStore';
import { useTouch } from '../touch/useTouch';

/** O nome da tecla que a pessoa escolheu para uma ação. */
export function useKeyName(action: Action, isShort = false): string {
  const { keys, names } = useStore(keysStore);
  return (isShort ? keyShort : keyName)(keys[action], names);
}

/** A tecla desenhada ao lado de um botão. No toque, não aparece. */
export function KeyCap({ action, isShort = false }: { action: Action; isShort?: boolean }) {
  const name = useKeyName(action, isShort);
  return !useTouch() && <kbd>{name}</kbd>;
}
