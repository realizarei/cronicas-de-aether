import type { InterludeId } from '@/content/dialogues/interludes';
import type { ProgressState } from './stores/progressStore';

interface Gate {
  id: InterludeId;
  /** A cena em que o jogador ia entrar. Antes dela, a tela escurece. */
  scene: string;
  isDue: (progress: ProgressState) => boolean;
}

/** Cada um vem na estrada entre dois capítulos, na primeira vez que se chega ao próximo reino. */
const GATES: readonly Gate[] = [
  { id: 'flor', scene: 'Voyage', isDue: ({ maraveu }) => maraveu === 'unseen' },
  { id: 'porta', scene: 'Altoraio', isDue: ({ altoraio }) => altoraio === 'unseen' },
  { id: 'crianca', scene: 'Cristalys', isDue: ({ cristalys }) => cristalys === 'unseen' },
  { id: 'letras', scene: 'Vitralia', isDue: ({ vitralia }) => vitralia === 'unseen' },
  { id: 'piada', scene: 'Trincalia', isDue: ({ trincalia }) => trincalia === 'unseen' },
];

/** O momento que falta viver antes de entrar nesta cena, se houver. */
export function dueInterlude(scene: string, progress: ProgressState): InterludeId | undefined {
  const gate = GATES.find((one) => one.scene === scene);
  return gate && !progress.beast.seen.includes(gate.id) && gate.isDue(progress)
    ? gate.id
    : undefined;
}
