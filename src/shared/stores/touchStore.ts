import { createStore } from 'zustand/vanilla';
import { touchInput } from '../touchInput';

/** `hero` é o direcional com botões; `hold` segura a tela toda; `steer` divide em esquerda e direita. */
export type TouchLayout = 'hero' | 'hold' | 'steer';

export interface TouchState {
  /** Se a pessoa está jogando com os dedos. */
  active: boolean;
  layout: TouchLayout;
}

export const touchStore = createStore<TouchState>()(() => ({ active: false, layout: 'hero' }));

export const isTouch = () => touchStore.getState().active;

export function setTouchLayout(layout: TouchLayout): void {
  touchInput.release();
  touchStore.setState({ layout });
}

/** Começa pelo tipo do aparelho e segue o que a pessoa usar por último, dedo ou mouse. */
export function watchTouch(): void {
  touchStore.setState({ active: matchMedia('(hover: none) and (pointer: coarse)').matches });
  window.addEventListener(
    'pointerdown',
    ({ pointerType }) => {
      const active = pointerType === 'touch';
      if (active !== isTouch()) touchStore.setState({ active });
    },
    true,
  );
  // Segurar o dedo abriria o menu do navegador no meio da luta.
  // No mouse, o botão direito em cima do jogo é o golpe pesado. Na captura e antes de todos, para
  // `HeldKeys` saber que o menu não abriu.
  window.addEventListener(
    'contextmenu',
    (event) => {
      if (isTouch() || event.target instanceof HTMLCanvasElement) event.preventDefault();
    },
    true,
  );
}
