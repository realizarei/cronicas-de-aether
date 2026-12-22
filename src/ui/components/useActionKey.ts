import { useEffect } from 'react';

const ACTION_KEYS = ['KeyE', 'Enter', 'Space'];
/** Durante o jogo o Espaço é do rolamento. */
export const WORLD_KEYS = ['KeyE', 'Enter'];

/** Chama a ação ao apertar E, Enter ou Espaço. Segurar a tecla não repete. */
export function useActionKey(action: () => void, keys: readonly string[] = ACTION_KEYS): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || !keys.includes(event.code)) return;
      event.preventDefault();
      action();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [action, keys]);
}
