import { type CSSProperties, useEffect } from 'react';
import { useStore } from 'zustand';
import { dialogueStore } from '@/shared/stores/dialogueStore';
import { panelStore } from '@/shared/stores/panelStore';
import { playerStore } from '@/shared/stores/playerStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { settingsStore } from '@/shared/stores/settingsStore';
import { touchStore } from '@/shared/stores/touchStore';
import { touchInput } from '@/shared/touchInput';
import { Joystick } from './Joystick';
import { TouchButtons } from './TouchButtons';
import { WideTouch } from './WideTouch';
import './touchPad.css';

/** Os controles na tela, só para quem joga com os dedos. */
export function TouchPad() {
  const { active, layout } = useStore(touchStore);
  const playing = useStore(sessionStore, ({ phase }) => phase === 'playing');
  const covered = useStore(panelStore, ({ panel }) => panel !== null);
  const talking = useStore(dialogueStore, ({ line }) => line !== null);
  if (!active || covered || talking) return null;
  if (layout !== 'hero') return <WideTouch key={layout} layout={layout} />;
  return playing && <HeroPad />;
}

function HeroPad() {
  // A alma do começo ainda não tem corpo nem arma: só anda.
  const hasBody = useStore(playerStore, ({ race, job }) => race !== null && job !== null);
  const { buttonSize, buttonOpacity } = useStore(settingsStore);
  const style = {
    '--button-size': buttonSize / 100,
    '--button-opacity': buttonOpacity / 100,
  } as CSSProperties;
  // Quando os controles somem, nenhum dedo pode continuar valendo.
  useEffect(() => () => touchInput.release(), []);
  return (
    <div className="touch-pad" style={style}>
      <Joystick />
      {hasBody && <TouchButtons />}
    </div>
  );
}
