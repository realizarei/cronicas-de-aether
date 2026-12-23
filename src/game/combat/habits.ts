/** Quantas vezes cada habilidade foi usada desde que o jogo abriu. O Devorador presta atenção. */
const uses = { skill: 0, star: 0, bond: 0, forge: 0 };
export type Habit = keyof typeof uses;

export const noteHabit = (habit: Habit): void => {
  uses[habit] += 1;
};

/** Da mais usada para a menos usada. */
export const favoriteSkills = (): readonly Habit[] =>
  (Object.keys(uses) as Habit[]).sort((a, b) => uses[b] - uses[a]);
