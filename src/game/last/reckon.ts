import { faceLines, waiting } from '@/content/dialogues/chapterEighteen';
import { TRAVELER } from '@/content/dialogues/memories';
import { LOSSES } from '@/content/losses';
import type { DialogueLine } from '@/core/dialogue/types';

interface Story {
  promised: readonly string[];
  kept: readonly string[];
  gone: readonly string[];
  cravings: number;
}

/** Quem ouviu "eu volto" e ainda espera. Quem se perdeu não tem mais como esperar. */
export const stillWaiting = ({ promised, kept, gone }: Story): string[] =>
  promised.filter((id) => waiting[id] && !kept.includes(id) && !gone.includes(id));

/** O que o Viajante diz, com o que este jogador fez de verdade. */
export function reckoningLines(story: Story): DialogueLine[] {
  const late = stillWaiting(story);
  const cobra = late.map((id) => ({ speaker: TRAVELER, text: waiting[id] ?? '' }));
  const hasKept = story.promised.some((id) => story.kept.includes(id));
  return [
    ...(late.length ? [...cobra, ...faceLines.late] : hasKept ? faceLines.kept : []),
    ...(story.cravings > 0 ? faceLines.craved(story.cravings) : faceLines.never),
  ];
}

/** Qual coisa perdida volta agora: a última que foi embora. */
export const nextBack = (cravings: number): number =>
  LOSSES.filter(({ uses }) => cravings >= uses).length - 1;

/** Quantos usos sobram depois que mais uma coisa perdida volta. */
export function restoreOne(cravings: number): number {
  return Math.max(0, (LOSSES[nextBack(cravings)]?.uses ?? 1) - 1);
}
