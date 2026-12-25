import { useEffect, useState } from 'react';
import { computePixelScale, type ScreenSize } from '@/shared/display';
import { settingsStore } from '@/shared/stores/settingsStore';
import { isTouch, touchStore } from '@/shared/stores/touchStore';

/** No celular a tela enche sempre; no computador, vale o que o jogador escolheu. */
const wanted = (): ScreenSize => (isTouch() ? 'full' : settingsStore.getState().size);

/** A área da página, que não muda quando o teclado do celular aparece. */
const readScale = (size: ScreenSize) => {
  const { clientWidth, clientHeight } = document.documentElement;
  return computePixelScale(clientWidth, clientHeight, window.devicePixelRatio, size);
};

/** Escala inteira atual, recalculada quando a janela ou o zoom do navegador mudam. */
export function usePixelScale(): number {
  const [scale, setScale] = useState(() => readScale(wanted()));

  useEffect(() => {
    const update = () => setScale(readScale(wanted()));
    update();
    const offTouch = touchStore.subscribe(update);
    const offSettings = settingsStore.subscribe(update);
    window.addEventListener('resize', update);
    return () => {
      offTouch();
      offSettings();
      window.removeEventListener('resize', update);
    };
  }, []);

  return scale;
}
