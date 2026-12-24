import type { CSSProperties } from 'react';
import { useStore } from 'zustand';
import { bossStore } from '@/shared/stores/bossStore';
import './bossBar.css';

/** Apresentação e vida do chefe. */
export function BossBar() {
  const { name, health, maxHealth, intro, first, second } = useStore(bossStore);
  return (
    <>
      {intro && (
        <div className="boss-intro">
          <strong>{intro.name}</strong>
          <span>{intro.title}</span>
        </div>
      )}
      {name && second && (
        <section className="boss-pair" aria-label={name}>
          {[
            { name: first ?? name, health },
            { name: second.name, health: second.health },
          ].map((general) => (
            <div
              key={general.name}
              className="boss-half"
              data-weak={general.health / maxHealth < 0.18}
            >
              {general.name}
              <div
                className="boss-health"
                style={{ '--fill': general.health / maxHealth } as CSSProperties}
              />
            </div>
          ))}
        </section>
      )}
      {name && !second && (
        <section
          className="boss-bar"
          data-sleep={name.startsWith('Sono')}
          data-endless={maxHealth === 1}
          aria-label={`Vida do ${name}`}
        >
          {name}
          <div className="boss-health" style={{ '--fill': health / maxHealth } as CSSProperties} />
        </section>
      )}
    </>
  );
}
