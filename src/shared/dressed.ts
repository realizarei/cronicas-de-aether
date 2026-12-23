import type { Dressed } from '@/art/characters/dress.mjs';
import {
  defaultLook,
  details,
  eyeColors,
  hairColors,
  hairStyles,
  outfitColors,
  skins,
} from '@/content/looks';
import { type Look, type LookLimits, repairLook } from '@/core/character/look';

export const limitsOf = (race: string): LookLimits => ({
  skin: skins[race]?.length ?? 1,
  hairColor: hairColors.length,
  eyes: eyeColors.length,
  outfit: outfitColors.length,
  hair: hairStyles.map(({ id }) => id),
  detail: details.map(({ id }) => id),
});

/** A aparência guardada, consertada, ou a de costume da raça. */
export const lookFrom = (saved: unknown, race: string): Look =>
  repairLook(saved, defaultLook(race), limitsOf(race));

const GRAY = ['#ffffff', '#c8c8d8', '#8888a0', '#505068'] as const;

/** Traduz a aparência em cores e peças para o desenhista. */
export function dressed(race: string, job: string | null, look: Look): Dressed {
  return {
    race,
    job,
    skin: skins[race]?.[look.skin]?.ramp ?? GRAY,
    hair: hairColors[look.hairColor]?.ramp ?? GRAY,
    eyes: eyeColors[look.eyes]?.color ?? '#4a7ae0',
    style: look.hair,
    detail: look.detail,
    outfit: outfitColors[look.outfit]?.ramp ?? null,
    hat: look.hat,
  };
}
