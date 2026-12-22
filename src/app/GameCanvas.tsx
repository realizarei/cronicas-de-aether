import { useEffect, useRef } from 'react';
import { createGame, type GameHandle } from '@/game/createGame';

export function GameCanvas({ pixelScale }: { pixelScale: number }) {
  const parentRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<GameHandle>(null);
  const scaleRef = useRef(pixelScale);

  useEffect(() => {
    let game: GameHandle | null = null;
    let cancelled = false;
    // O StrictMode monta e desmonta na mesma hora. Adiar evita criar um jogo só para destruí-lo.
    queueMicrotask(() => {
      if (cancelled || !parentRef.current) return;
      game = createGame(parentRef.current, scaleRef.current);
      gameRef.current = game;
    });
    return () => {
      cancelled = true;
      gameRef.current = null;
      game?.destroy();
    };
  }, []);

  useEffect(() => {
    scaleRef.current = pixelScale;
    gameRef.current?.setPixelScale(pixelScale);
  }, [pixelScale]);

  return <div ref={parentRef} className="game-canvas" />;
}
