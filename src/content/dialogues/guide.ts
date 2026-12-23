/** O que importa saber para escolher uma dica. */
export interface TipMoment {
  area: string;
  progress: { prologue: string; king: string };
  /** Parte da vida que resta, de 0 a 1. */
  health: number;
  melee: boolean;
}

export interface GuideTip {
  id: string;
  when: (moment: TipMoment) => boolean;
  text: string;
}

const inForest = (step: string) => (moment: TipMoment) =>
  moment.area === 'Forest' && moment.progress.prologue === step;

/** Comentários do guia, do mais urgente para o menos. Cada um é dito uma vez só. */
export const guideTips: readonly GuideTip[] = [
  {
    id: 'ferido',
    when: ({ area, health }) => area === 'Forest' && health < 0.35,
    text: 'Ei, você está com uma cara péssima. Aurora fica ao norte. Eu acho. É norte.',
  },
  {
    id: 'festa',
    when: ({ area, progress }) => area === 'Village' && progress.prologue === 'party',
    text: 'Tem comida, tem dança e tem uma velhinha dando bolo. Melhor missão da minha vida.',
  },
  {
    id: 'volta-do-rei',
    when: ({ area, progress }) => area === 'King' && progress.prologue === 'shadow',
    text: 'Aurora fica para cima, {nome}! Segue a setinha!',
  },
  {
    id: 'volta-da-floresta',
    when: inForest('shadow'),
    text: 'Continua subindo que a gente chega em Aurora!',
  },
  {
    id: 'gosmas',
    when: ({ area, progress }) => area === 'Forest' && progress.king !== 'defeated',
    text: 'Elas se encolhem antes de pular. Rola na hora certa e devolve em dobro!',
  },
  {
    id: 'fogueira',
    when: inForest('camped'),
    text: 'A fogueira ficou lá, se precisar. Eu não olhei para trás por medo. Foi por estilo.',
  },
  {
    id: 'rei-de-perto',
    when: ({ area, melee, progress }) => area === 'King' && melee && progress.king !== 'defeated',
    text: 'Quando ele rolar, faz ele bater na pedra! Aí você desce a mão!',
  },
  {
    id: 'rei',
    when: ({ area, progress }) => area === 'King' && progress.king !== 'defeated',
    text: 'Quando ele rolar, fica na frente de uma pedra e sai! Ele racha!',
  },
];

export const guideCheer = 'Vai, {nome}! Eu cubro a retaguarda! Bem de longe!';
