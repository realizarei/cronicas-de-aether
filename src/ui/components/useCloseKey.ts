import { useEffect } from 'react';
import { codesFor } from '@/shared/stores/keysStore';

/** Fecha com Esc ou a tecla de pausar, como se abriu. */
export function useCloseKey(close: () => void): void {
  useEffect(() => {
    const onKeyDown = ({ code }: KeyboardEvent) => {
      if (code === 'Escape' || codesFor('pause').includes(code)) close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [close]);
}
