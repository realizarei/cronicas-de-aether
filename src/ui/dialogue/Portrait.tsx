import type { CSSProperties } from 'react';
import { useMemo } from 'react';
import { useStore } from 'zustand';
import { guideName, guides } from '@/content/guides';
import { defaultLook } from '@/content/looks';
import { portraitSheets } from '@/content/portraits';
import { dressed } from '@/shared/dressed';
import { playerStore } from '@/shared/stores/playerStore';
import { Figure } from '../look/Figure';
import './portrait.css';

/** Rosto de quem fala, ou nada para vozes, narração e coisas. */
export function Portrait({ speaker }: { speaker: string }) {
  const { name, race, job, look } = useStore(playerStore);
  const isHero = speaker !== '' && speaker === name;
  const who = useMemo(
    () => (race ? dressed(race.id, job?.id ?? null, look ?? defaultLook(race.id)) : null),
    [race, job, look],
  );
  const guide = guides.findIndex((kind) => guideName(kind) === speaker);
  const sheet = portraitSheets[speaker];
  const base = import.meta.env.BASE_URL;
  if (isHero && who)
    return (
      <span className="portrait">
        <Figure who={who} className="portrait-figure" />
      </span>
    );
  if (guide >= 0)
    return (
      <span className="portrait">
        <span
          className="portrait-guide"
          style={
            {
              '--row': guide,
              backgroundImage: `url(${base}assets/characters/guides.png)`,
            } as CSSProperties
          }
        />
      </span>
    );
  if (!sheet) return null;
  return (
    <span className="portrait">
      <span
        className="portrait-sheet"
        style={{ backgroundImage: `url(${base}assets/characters/${sheet}.png)` }}
      />
    </span>
  );
}

/** Se aquele nome tem rosto, para a caixa abrir espaço. */
export function hasPortrait(speaker: string, hero: string | null): boolean {
  if (!speaker) return false;
  return (
    speaker === hero ||
    speaker in portraitSheets ||
    guides.some((kind) => guideName(kind) === speaker)
  );
}
