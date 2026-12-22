import { useEffect, useState } from 'react';
import { computePixelScale } from '@/shared/display';

const readScale = () =>
  computePixelScale(window.innerWidth, window.innerHeight, window.devicePixelRatio);

/** Escala inteira atual, recalculada quando a janela ou o zoom do navegador mudam. */
export function usePixelScale(): number {
  const [scale, setScale] = useState(readScale);

  useEffect(() => {
    const update = () => setScale(readScale());
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return scale;
}
