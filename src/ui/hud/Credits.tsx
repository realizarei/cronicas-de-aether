import type { CSSProperties } from 'react';
import { useStore } from 'zustand';
import { creditRoll } from '@/content/dialogues/chapterEighteen';
import { creditsStore } from '@/shared/stores/creditsStore';
import './credits.css';

/** Os créditos subindo, por cima da manhã. */
export function Credits() {
  const { isRolling, ms } = useStore(creditsStore);
  if (!isRolling) return null;
  return (
    <section className="credits" style={{ '--credits': `${ms}ms` } as CSSProperties}>
      <div>
        {creditRoll.map(({ title, names }) => (
          <article key={title}>
            <h2>{title}</h2>
            {names.map((name) => (
              <p key={name}>{name}</p>
            ))}
          </article>
        ))}
      </div>
    </section>
  );
}
