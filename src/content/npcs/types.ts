import type { Point } from '../../core/movement/ellipse';

/** Morador. Cada id tem um visual em tools/art/characters/npcs.mjs. */
export interface Npc extends Point {
  id: string;
  name: string;
  /**
   * Conversas em sequência. Depois da última, ela se repete.
   * `{nome}`, `{raça}` e `{classe}` viram os do jogador.
   */
  talks: readonly (readonly string[])[];
}
