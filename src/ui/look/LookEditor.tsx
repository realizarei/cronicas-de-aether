import { useMemo, useState } from 'react';
import { useStore } from 'zustand';
import {
  defaultLook,
  details,
  eyeColors,
  hairColors,
  hairStyles,
  outfitColors,
  skins,
} from '@/content/looks';
import { cycle, type Look } from '@/core/character/look';
import { playSound } from '@/shared/audio/playSound';
import { dressed, limitsOf } from '@/shared/dressed';
import { playerStore } from '@/shared/stores/playerStore';
import { ButtonMenu } from '../components/ButtonMenu';
import { OptionRow } from '../components/OptionRow';
import { PixelButton } from '../components/PixelButton';
import { Figure } from './Figure';
import './look.css';

const roll = (length: number) => Math.floor(Math.random() * length);
const pick = <T,>(items: readonly T[]): T => items[roll(items.length)] as T;

/** Uma aparência qualquer. */
function surprise(race: string): Look {
  const limits = limitsOf(race);
  return {
    skin: roll(limits.skin),
    hair: pick(hairStyles).id,
    hairColor: roll(limits.hairColor),
    eyes: roll(limits.eyes),
    detail: pick(details).id,
    outfit: roll(limits.outfit),
    hat: Math.random() > 0.5,
  };
}

interface LookEditorProps {
  onDone: (look: Look) => void;
  /** Sai sem mudar nada. Na criação do personagem não há o que cancelar. */
  onCancel?: () => void;
}

/** Espelho do jogador: a figura girando de um lado e as opções do outro. */
export function LookEditor({ onDone, onCancel }: LookEditorProps) {
  const { race, job, look: current } = useStore(playerStore);
  const raceId = race?.id ?? 'humano';
  const jobId = job?.id ?? null;
  const [look, setLook] = useState<Look>(() => current ?? defaultLook(raceId));
  const [direction, setDirection] = useState(0);
  const who = useMemo(() => dressed(raceId, jobId, look), [raceId, jobId, look]);
  const tones = skins[raceId] ?? [];

  const turn = (step: number) => {
    playSound('select');
    setDirection((now) => cycle(now, step, 8));
  };
  const change = (part: Partial<Look>) => setLook((now) => ({ ...now, ...part }));
  const idStep = <T extends string>(items: readonly { id: T }[], id: T, step: number): T =>
    (items[
      cycle(
        items.findIndex((item) => item.id === id),
        step,
        items.length,
      )
    ]?.id ?? id) as T;

  return (
    <div className="look-editor">
      <div className="look-mirror">
        <Figure who={who} direction={direction} walking className="look-figure" />
        <div className="look-turn">
          <button type="button" aria-label="Girar para a esquerda" onClick={() => turn(1)} />
          <button type="button" aria-label="Girar para a direita" onClick={() => turn(-1)} />
        </div>
      </div>
      <ButtonMenu label="Aparência" className="look-options">
        <div className="option-list">
          <OptionRow
            label="Pele"
            value={tones[look.skin]?.name ?? ''}
            color={tones[look.skin]?.ramp[1]}
            onStep={(step) => change({ skin: cycle(look.skin, step, tones.length) })}
          />
          <OptionRow
            label="Cabelo"
            value={hairStyles.find(({ id }) => id === look.hair)?.name ?? ''}
            onStep={(step) => change({ hair: idStep(hairStyles, look.hair, step) })}
          />
          <OptionRow
            label="Cor do cabelo"
            value={hairColors[look.hairColor]?.name ?? ''}
            color={hairColors[look.hairColor]?.ramp[1]}
            onStep={(step) => change({ hairColor: cycle(look.hairColor, step, hairColors.length) })}
          />
          <OptionRow
            label="Olhos"
            value={eyeColors[look.eyes]?.name ?? ''}
            color={eyeColors[look.eyes]?.color}
            onStep={(step) => change({ eyes: cycle(look.eyes, step, eyeColors.length) })}
          />
          <OptionRow
            label="Rosto"
            value={details.find(({ id }) => id === look.detail)?.name ?? ''}
            onStep={(step) => change({ detail: idStep(details, look.detail, step) })}
          />
          <OptionRow
            label="Roupa"
            value={outfitColors[look.outfit]?.name ?? ''}
            color={outfitColors[look.outfit]?.ramp?.[1]}
            onStep={(step) => change({ outfit: cycle(look.outfit, step, outfitColors.length) })}
          />
          <OptionRow
            label="Chapéu"
            value={look.hat ? 'Usar' : 'Guardar'}
            onStep={() => change({ hat: !look.hat })}
          />
        </div>
        <div className="look-buttons">
          <PixelButton onClick={() => setLook(surprise(raceId))}>Sortear</PixelButton>
          <PixelButton onClick={() => setLook(defaultLook(raceId))}>Original</PixelButton>
          <PixelButton onClick={() => onDone(look)}>Pronto</PixelButton>
          {onCancel && <PixelButton onClick={onCancel}>Cancelar</PixelButton>}
        </div>
      </ButtonMenu>
    </div>
  );
}
