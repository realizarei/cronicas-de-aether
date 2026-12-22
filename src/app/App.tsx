import type { CSSProperties } from 'react';
import { GAME_HEIGHT, GAME_WIDTH } from '@/shared/display';
import { UiRoot } from '@/ui/UiRoot';
import { GameCanvas } from './GameCanvas';
import { usePixelScale } from './usePixelScale';

export function App() {
  const pixelScale = usePixelScale();
  const stageStyle = {
    '--px': `${pixelScale}px`,
    width: GAME_WIDTH * pixelScale,
    height: GAME_HEIGHT * pixelScale,
  } as CSSProperties;

  return (
    <main className="stage" style={stageStyle}>
      <GameCanvas pixelScale={pixelScale} />
      <UiRoot />
    </main>
  );
}
