import type { PointerEvent } from 'react';
import type { TouchLayout } from '@/shared/stores/touchStore';
import { touchInput } from '@/shared/touchInput';

const SIDES: Record<Exclude<TouchLayout, 'hero'>, readonly string[]> = {
  hold: ['Space'],
  steer: ['KeyA', 'KeyD'],
};

/** Minijogos de um botão só: a tela inteira é o controle, ou cada metade dela. */
export function WideTouch({ layout }: { layout: Exclude<TouchLayout, 'hero'> }) {
  return (
    <div className="touch-wide" data-layout={layout}>
      {SIDES[layout].map((code) => {
        const release = () => touchInput.keys.delete(code);
        return (
          <div
            key={code}
            data-key={code}
            onPointerDown={(event: PointerEvent<HTMLDivElement>) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              touchInput.keys.add(code);
            }}
            onPointerUp={release}
            onPointerCancel={release}
            onLostPointerCapture={release}
          />
        );
      })}
    </div>
  );
}
