import type { CSSProperties } from 'react';
import { useMemo } from 'react';
import { useStore } from 'zustand';
import { dropOf } from '@/art/characters/dress.mjs';
import type { Expression } from '@/content/expressions';
import { guideName, guides } from '@/content/guides';
import { GULA } from '@/content/gula';
import { defaultLook } from '@/content/looks';
import { scarredVesper } from '@/content/npcs/mine';
import portraitDrops from '@/content/portraitDrops.json';
import { portraitSheets } from '@/content/portraits';
import { assetUrl } from '@/shared/assetUrl';
import { dressed } from '@/shared/dressed';
import { playerStore } from '@/shared/stores/playerStore';
import { progressStore } from '@/shared/stores/progressStore';
import { Figure } from '../look/Figure';
import './portrait.css';

/** Quanto cada morador é mais baixo. Escrito por tools/art/characters.mjs. */
const drops: Record<string, number> = portraitDrops;

/** Sem boca nem sobrancelha para mudar: só o retrato treme. */
const FACELESS = new Set(['Seu Baiacu', 'Morvan', 'A Morte', 'Dona Caveira', 'Seu Cravo', 'Cempa']);

/** As sobrancelhas, a boca e as lágrimas, por cima do rosto de sempre. */
function Mood({ mood }: { mood: Expression | undefined }) {
  if (!mood) return null;
  return (
    <span
      className="portrait-mood"
      style={{ backgroundImage: `url(${assetUrl(`assets/ui/mood-${mood}.png`)})` }}
    />
  );
}

/** Rosto de quem fala, ou nada para vozes, narração e coisas. */
export function Portrait({
  speaker,
  isStranger,
  mood,
}: {
  speaker: string;
  isStranger?: boolean;
  mood?: Expression | undefined;
}) {
  const { name, race, job, look } = useStore(playerStore);
  const isHero = speaker !== '' && speaker === name;
  const who = useMemo(
    () => (race ? dressed(race.id, job?.id ?? null, look ?? defaultLook(race.id)) : null),
    [race, job, look],
  );
  const guide = guides.findIndex((kind) => guideName(kind) === speaker);
  const isMarked = useStore(progressStore, ({ mine }) => mine === 'defeated' || mine === 'told');
  const isHungry = useStore(progressStore, ({ gula }) => gula === 'unseen' || gula === 'met');
  const sheet =
    speaker === scarredVesper.name && isMarked
      ? `npc-${scarredVesper.id}`
      : portraitSheets[speaker];
  if (isHero && who)
    return (
      <span
        className="portrait"
        data-mood={mood}
        style={{ '--drop': dropOf(who) } as CSSProperties}
      >
        <Figure who={who} className="portrait-figure" />
        <Mood mood={mood} />
      </span>
    );
  if (guide >= 0)
    return (
      <span className="portrait" data-mood={mood}>
        <span
          className="portrait-guide"
          style={
            {
              '--row': guide,
              backgroundImage: `url(${assetUrl(`assets/characters/guides.png`)})`,
            } as CSSProperties
          }
        />
      </span>
    );
  if (speaker === GULA.name && isHungry)
    return (
      <span className="portrait">
        <span
          className="portrait-face"
          style={{ backgroundImage: `url(${assetUrl(`assets/banquet/gula-face.png`)})` }}
        />
      </span>
    );
  if (!sheet) return null;
  return (
    <span className="portrait" data-mood={isStranger ? undefined : mood}>
      <span
        className="portrait-sheet"
        data-stranger={isStranger || undefined}
        style={
          {
            '--drop': drops[sheet.replace('npc-', '')] ?? 0,
            backgroundImage: `url(${assetUrl(`assets/characters/${sheet}.png`)})`,
          } as CSSProperties
        }
      />
      {!isStranger && !FACELESS.has(speaker) && <Mood mood={mood} />}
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
