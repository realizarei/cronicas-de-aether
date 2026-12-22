import { playerStore } from '@/shared/stores/playerStore';

/** Troca {nome}, {raça} e {classe} pelos do jogador. */
export function fillNames(text: string): string {
  const { name, race, job } = playerStore.getState();
  return text
    .replaceAll('{nome}', name ?? 'viajante')
    .replaceAll('{raça}', race?.name ?? 'Alma')
    .replaceAll('{classe}', job?.name.toLowerCase() ?? 'viajante');
}
