import { type Action, keyName, moveName } from '@/core/input/keys';
import { keysStore } from './stores/keysStore';
import {
  canGlide,
  canRewind,
  canStandAgain,
  canWrite,
  hasReflection,
  hasSupreme,
  knowsBondSkill,
  knowsClassSkill,
  knowsForgeSkill,
  knowsStarSkill,
  type ProgressState,
  walksInSilence,
} from './stores/progressStore';

export type Control = readonly [key: string, use: string];

/** As habilidades na ordem dos botões, só as que o herói já tem. */
const SKILLS = [
  { key: 'skill', touch: 'faísca', isKnown: knowsClassSkill },
  { key: 'star', touch: 'estrela', isKnown: knowsStarSkill },
  { key: 'bond', touch: 'pedra', isKnown: knowsBondSkill },
  { key: 'forge', touch: 'chama', isKnown: knowsForgeSkill },
] as const;

/** "a", "a e b" ou "a, b e c". */
const join = (names: readonly string[]) =>
  names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names.at(-1)}` : (names[0] ?? '');

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Os comandos da tela Controles: só aparece o que o jogador já liberou. */
export function controlList(progress: ProgressState, isTouch: boolean): Control[] {
  const skills = SKILLS.filter(({ isKnown }) => isKnown(progress));
  const use = skills.length > 1 ? 'habilidades' : 'habilidade';
  const when = (isKnown: boolean, control: Control): Control[] => (isKnown ? [control] : []);
  if (isTouch)
    return [
      ['Lado esquerdo', 'arraste para andar'],
      ['Botão grande', 'atacar, com mira automática'],
      ['Arrastar o grande', 'mirar você mesmo'],
      ['Punho', 'golpe pesado: segure e solte'],
      ['Seta que gira', 'rolar, sem levar dano'],
      ['Seta para cima', 'pular. Atacar no ar bate no chão'],
      ...when(canGlide(progress), ['Segurar a seta para cima', 'planar']),
      ...when(skills.length > 0, [capital(join(skills.map(({ touch }) => touch))), use]),
      ...when(canRewind(progress), ['Relógio no alto', 'voltar 2 s, contra chefes']),
      ...when(hasReflection(progress), ['Espelho no alto', 'chamar o reflexo']),
      ...when(canWrite(progress), ['Pena no alto', 'uma palavra por luta']),
      ...when(progress.vitralia === 'told', [
        'Escudo de vidro',
        'devolve o primeiro golpe da luta',
      ]),
      ...when(canStandAgain(progress), ['Segunda chance', 'levanta uma vez por luta']),
      ...when(hasSupreme(progress), ['Punho no alto', 'golpe supremo']),
      ...when(walksInSilence(progress), ['Passo sem som', 'inimigos demoram a perceber você']),
      ['Balão embaixo', 'conversar e interagir'],
    ];
  const { keys, names } = keysStore.getState();
  const nameOf = (action: Action) => keyName(keys[action], names);
  return [
    [`${moveName(keys, names)} ou setas`, 'andar'],
    ['Mouse', 'mirar'],
    [nameOf('attack'), 'atacar'],
    [nameOf('heavy'), 'golpe pesado: segure e solte'],
    [nameOf('roll'), 'rolar, sem levar dano'],
    [nameOf('jump'), 'pular. Atacar no ar bate no chão'],
    ...when(canGlide(progress), [`Segurar ${nameOf('jump')}`, 'planar']),
    ...when(skills.length > 0, [join(skills.map(({ key }) => nameOf(key))), use]),
    ...when(canRewind(progress), [nameOf('rewind'), 'voltar 2 s, contra chefes']),
    ...when(hasReflection(progress), [nameOf('mirror'), 'chamar o reflexo']),
    ...when(canWrite(progress), [nameOf('word'), 'uma palavra por luta']),
    ...when(progress.vitralia === 'told', ['Escudo de vidro', 'devolve o primeiro golpe da luta']),
    ...when(hasSupreme(progress), [nameOf('supreme'), 'golpe supremo']),
    ...when(canStandAgain(progress), ['Segunda chance', 'levanta uma vez por luta']),
    ...when(walksInSilence(progress), ['Passo sem som', 'inimigos demoram a perceber você']),
    [nameOf('act'), 'conversar e interagir'],
    [`Esc ou ${nameOf('pause')}`, 'pausar'],
  ];
}
