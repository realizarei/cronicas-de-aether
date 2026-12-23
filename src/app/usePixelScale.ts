import { useEffect, useState } from 'react';
import { computePixelScale } from '@/shared/display';
import { isTouch, touchStore } from '@/shared/stores/touchStore';

/** A área da página, que não muda quando o teclado do celular aparece. */
const readScale = (fill: boolean) => {
  const { clientWidth, clientHeight } = document.documentElement;
  return computePixelScale(clientWidth, clientHeight, window.devicePixelRatio, fill);
};

/** Escala inteira atual, recalculada quando a janela ou o zoom do navegador mudam. */
export function usePixelScale(): number {
  const [scale, setScale] = useState(() => readScale(isTouch()));

  useEffect(() => {
    const update = () => setScale(readScale(isTouch()));
    update();
    const offTouch = touchStore.subscribe(update);
    window.addEventListener('resize', update);
    return () => {
      offTouch();
      window.removeEventListener('resize', update);
    };
  }, []);

  return scale;
}
