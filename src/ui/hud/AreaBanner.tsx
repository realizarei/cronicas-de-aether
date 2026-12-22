import { useStore } from 'zustand';
import { sessionStore } from '@/shared/stores/sessionStore';
import './areaBanner.css';

/** Nome do lugar, que aparece ao chegar e some sozinho. */
export function AreaBanner() {
  const area = useStore(sessionStore, (state) => state.area);
  return (
    area && (
      <p key={area} className="area-banner">
        {area}
      </p>
    )
  );
}
