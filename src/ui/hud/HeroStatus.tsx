import { type CSSProperties, useMemo } from 'react';
import { useStore } from 'zustand';
import { dropOf } from '@/art/characters/dress.mjs';
import { classes } from '@/content/classes';
import { defaultLook } from '@/content/looks';
import type { Action } from '@/core/input/keys';
import { dressed } from '@/shared/dressed';
import { heroStore } from '@/shared/stores/heroStore';
import { playerStore } from '@/shared/stores/playerStore';
import {
  knowsBondSkill,
  knowsClassSkill,
  knowsForgeSkill,
  knowsStarSkill,
  lostLights,
  progressStore,
} from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { useKeyName } from '../components/KeyCap';
import { Figure } from '../look/Figure';
import './heroStatus.css';

/** Rosto, vida, mana, nível e a habilidade, no canto da tela. */
export function HeroStatus() {
  const hero = useStore(heroStore);
  const { race, job, look } = useStore(playerStore);
  const who = useMemo(
    () => race && dressed(race.id, job?.id ?? null, look ?? defaultLook(race.id)),
    [race, job, look],
  );
  const hasStar = useStore(progressStore, knowsStarSkill);
  const hasBond = useStore(progressStore, knowsBondSkill);
  const hasForge = useStore(progressStore, knowsForgeSkill);
  const learned = useStore(progressStore, knowsClassSkill);
  // Sem as luzes, o Q some. Ao acordar ele fica: é a história que manda apertar e nada responder.
  const isGone = useStore(progressStore, (p) => lostLights(p) && p.soniria !== 'woke');
  const phase = useStore(sessionStore, (state) => state.phase);
  if (!hero.ready || !race || !job || !who || (phase !== 'playing' && phase !== 'cutscene'))
    return null;

  const jobIndex = classes.findIndex(({ id }) => id === job.id);
  const sprites = {
    '--job': jobIndex,
  } as CSSProperties;
  return (
    <section
      className="hero-status"
      style={sprites}
      aria-label={`Vida ${hero.health} de ${hero.maxHealth}, nível ${hero.level}`}
    >
      <div className="hero-face" style={{ '--drop': dropOf(who) } as CSSProperties}>
        <Figure who={who} className="hero-face-figure" />
      </div>
      <span className="hero-level">{hero.level}</span>
      <div className="hero-bars">
        <Bar kind="health" value={hero.health} max={hero.maxHealth} showNumbers />
        <Bar kind="mana" value={hero.mana} max={hero.maxMana} />
        <Bar kind="xp" value={hero.xp} max={hero.xpToNext} />
      </div>
      <div className="hero-skills">
        {!isGone && (
          <SkillSlot icon="weapon" cooldown={hero.skillCooldown} locked={!learned} action="skill" />
        )}
        {hasStar && <SkillSlot icon="star" cooldown={hero.starCooldown} action="star" />}
        {hasBond && <SkillSlot icon="bond" cooldown={hero.bondCooldown} action="bond" />}
        {hasForge && <SkillSlot icon="forge" cooldown={hero.forgeCooldown} action="forge" />}
      </div>
    </section>
  );
}

interface SkillSlotProps {
  icon: 'weapon' | 'star' | 'bond' | 'forge';
  cooldown: number;
  locked?: boolean;
  action: Action;
}

function SkillSlot({ icon, cooldown, locked, action }: SkillSlotProps) {
  const name = useKeyName(action, true);
  return (
    <div
      className="hero-skill"
      data-icon={icon}
      data-state={locked ? 'locked' : cooldown > 0 ? 'cooling' : 'ready'}
      style={{ '--cooldown': cooldown } as CSSProperties}
    >
      <span className="hero-skill-icon" />
      <span className="hero-skill-key">{name}</span>
    </div>
  );
}

interface BarProps {
  kind: 'health' | 'mana' | 'xp';
  value: number;
  max: number;
  showNumbers?: boolean;
}

function Bar({ kind, value, max, showNumbers }: BarProps) {
  return (
    <div
      className="hero-bar"
      data-kind={kind}
      data-low={value / max < 0.3}
      style={{ '--fill': value / max } as CSSProperties}
    >
      {showNumbers && (
        <span className="hero-bar-numbers">
          {value}/{max}
        </span>
      )}
    </div>
  );
}
