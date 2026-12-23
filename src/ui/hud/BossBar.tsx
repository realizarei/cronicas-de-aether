import type { CSSProperties } from 'react';
import { useStore } from 'zustand';
import { bossStore } from '@/shared/stores/bossStore';
import './bossBar.css';

/** Apresentação e vida do chefe. */
export function BossBar() {
  const { name, health, maxHealth, intro } = useStore(bossStore);
  return (
    <>
      {intro && (
        <div className="boss-intro">
          <strong>{intro.name}</strong>
          <span>{intro.title}</span>
        </div>
      )}
      {name && (
        <section
          className="boss-bar"
          data-sleep={name.startsWith('Sono')}
          data-endless={name === 'Devorador'}
          aria-label={`Vida do ${name}`}
        >
          {name}
          <div className="boss-health" style={{ '--fill': health / maxHealth } as CSSProperties} />
        </section>
      )}
    </>
  );
}
