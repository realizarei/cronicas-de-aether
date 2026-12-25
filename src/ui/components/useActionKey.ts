import { useEffect } from 'react';
import { codesFor } from '@/shared/stores/keysStore';

const ACTION_KEYS = ['Enter', 'Space'];
/** Durante o jogo o Espaço tem outra função. */
export const WORLD_KEYS = ['Enter'];

/** Chama a ação ao apertar a tecla de interagir, Enter ou Espaço. Segurar a tecla não repete. */
export function useActionKey(action: () => void, keys: readonly string[] = ACTION_KEYS): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || !(keys.includes(event.code) || codesFor('act').includes(event.code)))
        return;
      event.preventDefault();
      action();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [action, keys]);
}
