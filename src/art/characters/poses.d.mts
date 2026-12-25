export type Action =
  'idle' | 'move' | 'blow1' | 'blow2' | 'blow3' | 'charge' | 'roll' | 'jump' | 'hurt';
/** Cada ação e quantos quadros ela tem, na ordem das colunas da folha. */
export const ACTIONS: readonly (readonly [Action, number])[];
