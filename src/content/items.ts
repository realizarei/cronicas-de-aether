import { hasLost, type LossId } from './losses';

export interface Item {
  id: string;
  name: string;
  text: string;
  /** Tem um botão de usar que fica apagado até o final do jogo. */
  isWaiting?: boolean;
  /** O que a tecla "Só mais um pouco" leva da descrição, e o que sobra. */
  loses?: { loss: LossId; left: string };
}

export const items: readonly Item[] = [
  {
    id: 'bolo',
    name: 'Fatia de Bolo',
    text: 'Macio em cima, queimado embaixo, com gosto de casa. Guarde para alguém.',
    isWaiting: true,
    loses: { loss: 'gosto', left: 'Comida.' },
  },
  {
    id: 'guardanapo',
    name: 'Guardanapo da Naya',
    text: 'Uma mesa, três xícaras e um peixinho no canto. Está tudo fora do lugar.',
  },
  {
    id: 'mapa',
    name: 'Mapa novo da Naya',
    text: 'Do recife até Aurora. Cada ilha, cada estrada e cada casa no lugar certo.',
  },
  {
    id: 'cartas',
    name: 'Cartas da Maelis',
    text: 'Galinhas, bolos e casacos. A letra vai ficando mais tremida.',
  },
  {
    id: 'claudio',
    name: 'Cláudio',
    text: '"Olha ele! Olha que pedra! Ele tem um jeitinho, não tem?"',
    loses: { loss: 'frase', left: 'Uma pedra. Alguém dizia alguma coisa sobre ela.' },
  },
];

export const itemText = ({ text, loses }: Item, cravings: number): string =>
  loses && hasLost(loses.loss, cravings) ? loses.left : text;
