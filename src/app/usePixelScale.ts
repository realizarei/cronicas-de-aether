import { useEffect, useState } from 'react';
import { computePixelScale } from '@/shared/display';
import { settingsStore } from '@/shared/stores/settingsStore';
import { isTouch, touchStore } from '@/shared/stores/touchStore';

/** No celular a tela enche sempre; no computador, só se o jogador pedir. */
const fills = () => isTouch() || settingsStore.getState().fill;

/** A área da página, que não muda quando o teclado do celular aparece. */
const readScale = (fill: boolean) => {
  const { clientWidth, clientHeight } = document.documentElement;
  return computePixelScale(clientWidth, clientHeight, window.devicePixelRatio, fill);
};

/** Escala inteira atual, recalculada quando a janela ou o zoom do navegador mudam. */
export function usePixelScale(): number {
  const [scale, setScale] = useState(() => readScale(fills()));

  useEffect(() => {
    const update = () => setScale(readScale(fills()));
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
