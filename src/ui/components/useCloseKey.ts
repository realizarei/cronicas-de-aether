import { useEffect } from 'react';

/** Fecha com Esc ou P, como se abriu. */
export function useCloseKey(close: () => void): void {
  useEffect(() => {
    const onKeyDown = ({ code }: KeyboardEvent) => {
      if (code === 'Escape' || code === 'KeyP') close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [close]);
}
