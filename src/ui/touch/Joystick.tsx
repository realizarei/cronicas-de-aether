import { type CSSProperties, type PointerEvent, useRef, useState } from 'react';
import { touchInput } from '@/shared/touchInput';

/** Quanto o botão anda, em pixels da tela, até a velocidade máxima. */
const REACH = 44;
/** Abaixo disto o dedo só está descansando. */
const DEAD_ZONE = 0.22;

interface Stick {
  /** Onde o dedo encostou: o direcional nasce ali. */
  origin: { x: number; y: number };
  knob: { x: number; y: number };
}

/** Direcional que nasce onde o polegar tocar, na metade esquerda da tela. */
export function Joystick() {
  const finger = useRef<number | null>(null);
  const [stick, setStick] = useState<Stick | null>(null);

  const start = (event: PointerEvent<HTMLDivElement>) => {
    if (finger.current !== null) return;
    finger.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    setStick({ origin: { x: event.clientX, y: event.clientY }, knob: { x: 0, y: 0 } });
  };

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerId !== finger.current || !stick) return;
    const x = event.clientX - stick.origin.x;
    const y = event.clientY - stick.origin.y;
    const length = Math.hypot(x, y);
    const pull = Math.min(1, length / REACH);
    const unit = length ? { x: x / length, y: y / length } : { x: 0, y: 0 };
    const strength = pull < DEAD_ZONE ? 0 : Math.min(1, pull + 0.25);
    touchInput.move = { x: unit.x * strength, y: unit.y * strength };
    setStick({ ...stick, knob: { x: unit.x * pull * REACH, y: unit.y * pull * REACH } });
  };

  const end = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerId !== finger.current) return;
    finger.current = null;
    touchInput.move = { x: 0, y: 0 };
    setStick(null);
  };

  const style = stick
    ? ({
        '--x': `${stick.origin.x}px`,
        '--y': `${stick.origin.y}px`,
        '--dx': `${stick.knob.x}px`,
        '--dy': `${stick.knob.y}px`,
      } as CSSProperties)
    : undefined;

  return (
    <div
      className="touch-zone"
      onPointerDown={start}
      onPointerMove={drag}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
    >
      <div className="touch-stick" data-held={stick !== null} style={style}>
        <span className="touch-knob" />
      </div>
    </div>
  );
}
