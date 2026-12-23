import { useEffect, useRef } from 'react';
import { type Dressed, drawPose } from '@/art/characters/dress.mjs';
import { SIZE } from '@/art/characters/figure.mjs';

interface FigureProps {
  who: Dressed;
  /** De 0, de frente, a 7, girando. */
  direction?: number;
  walking?: boolean;
  className: string;
}

const FRAME_MS = 110;

/** O personagem desenhado na interface, com a aparência da hora. */
export function Figure({ who, direction = 0, walking = false, className }: FigureProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = canvasRef.current?.getContext('2d');
    if (!context) return;
    const draw = (frame: number) => {
      const { data, width, height } = drawPose(who, direction, frame, walking ? 'move' : 'idle');
      context.putImageData(new ImageData(data, width, height), 0, 0);
    };
    let frame = 0;
    draw(frame);
    if (!walking) return;
    const timer = setInterval(() => draw(++frame % 8), FRAME_MS);
    return () => clearInterval(timer);
  }, [who, direction, walking]);

  return <canvas ref={canvasRef} width={SIZE} height={SIZE} className={className} />;
}
