import type { CampId } from '@/content/dialogues/camps';
import type { ProgressState } from './stores/progressStore';

const NIGHTS: readonly {
  id: CampId;
  scene: string;
  isDue: (progress: ProgressState) => boolean;
}[] = [
  { id: 'brasa', scene: 'Brasaforte', isDue: ({ brasa }) => brasa === 'unseen' },
  { id: 'horava', scene: 'Horava', isDue: ({ horava }) => horava === 'unseen' },
  { id: 'paginara', scene: 'Library', isDue: ({ paginara }) => paginara === 'unseen' },
  { id: 'ossalia', scene: 'Ossalia', isDue: ({ ossalia }) => ossalia === 'unseen' },
  { id: 'umbravel', scene: 'Umbravel', isDue: ({ umbravel }) => umbravel === 'unseen' },
  { id: 'lumen', scene: 'Lumen', isDue: ({ lumen }) => lumen === 'unseen' },
];

/** A fogueira que falta acender antes de chegar a esta cena, se houver. */
export function dueCamp(scene: string, progress: ProgressState): CampId | undefined {
  const night = NIGHTS.find((one) => one.scene === scene);
  return night && !progress.camps.includes(night.id) && night.isDue(progress)
    ? night.id
    : undefined;
}
