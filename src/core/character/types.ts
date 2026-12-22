export type Attribute =
  | 'Força'
  | 'Inteligência'
  | 'Vitalidade'
  | 'Defesa'
  | 'Agilidade'
  | 'Sorte'
  | 'Velocidade'
  | 'Precisão';

/** Algo que se escolhe em um altar. */
export interface Choice {
  id: string;
  name: string;
  description: string;
  /** O que a escolha dá, em poucas palavras. */
  effect: string;
}

/** Uma raça ou classe. */
export interface CharacterOption extends Omit<Choice, 'effect'> {
  attribute: Attribute;
  bonus: number;
}

export const toChoice = (option: CharacterOption): Choice => ({
  id: option.id,
  name: option.name,
  description: option.description,
  effect: `${option.attribute} +${option.bonus}`,
});
