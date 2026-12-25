import type { PointerEvent } from 'react';
import { codesFor } from '@/shared/stores/keysStore';
import type { TouchLayout } from '@/shared/stores/touchStore';
import { touchInput } from '@/shared/touchInput';

const sidesOf = (layout: Exclude<TouchLayout, 'hero'>): readonly string[] =>
  layout === 'hold'
    ? ['Space']
    : [...codesFor('left').slice(0, 1), ...codesFor('right').slice(0, 1)];

/** Minijogos de um botão só: a tela inteira é o controle, ou cada metade dela. */
export function WideTouch({ layout }: { layout: Exclude<TouchLayout, 'hero'> }) {
  return (
    <div className="touch-wide" data-layout={layout}>
      {sidesOf(layout).map((code) => {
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
