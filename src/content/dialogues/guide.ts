/** O que importa saber para escolher uma dica. */
export interface TipMoment {
  area: string;
  progress: { training: string; lesson: number; enteredForest: boolean; king: string };
  /** Parte da vida que resta, de 0 a 1. */
  health: number;
  melee: boolean;
}

export interface GuideTip {
  id: string;
  when: (moment: TipMoment) => boolean;
  text: string;
}

const inLesson = (lesson: number) => (moment: TipMoment) =>
  moment.area === 'Village' &&
  moment.progress.training === 'active' &&
  moment.progress.lesson === lesson;

/** Dicas do guia, da mais urgente para a menos. Cada uma é dita uma vez só. */
export const guideTips: readonly GuideTip[] = [
  {
    id: 'ferido',
    when: ({ area, health }) => area === 'Forest' && health < 0.4,
    text: 'Você está com pouca vida! Volte para Aurora, ao norte. Lá as feridas fecham.',
  },
  {
    id: 'chegada',
    when: ({ area, progress }) => area === 'Village' && progress.training === 'new',
    text: 'Oi, {nome}! Vou com você neste comecinho. Siga a minha setinha: ela leva ao Mestre Ivo.',
  },
  {
    id: 'golpe',
    when: inLesson(0),
    text: '{Aponte o mouse no boneco e segure o botão esquerdo|Chegue perto do boneco e segure o botão grandão}!',
  },
  {
    id: 'rolar',
    when: inLesson(1),
    text: 'Ande para um lado e {aperte Espaço|toque na seta que gira}. Rolar é o melhor!',
  },
  {
    id: 'esquiva',
    when: inLesson(2),
    text: 'Olha o chão! Quando o círculo aparecer, saia de dentro dele.',
  },
  {
    id: 'habilidade',
    when: inLesson(3),
    text: '{Aperte Q|Toque na faísca}! Se faltar mana, é só esperar um pouco.',
  },
  {
    id: 'portao',
    when: ({ area, progress }) =>
      area === 'Village' && progress.training === 'finished' && !progress.enteredForest,
    text: 'O portão do sul abriu! Mas dá uma volta antes, o povo daqui gosta de conversar.',
  },
  {
    id: 'gosmas',
    when: ({ area }) => area === 'Forest',
    text: 'Gosmas! Elas se encolhem antes de pular. Saia da frente e bata quando caírem.',
  },
  {
    id: 'sul',
    when: ({ area, progress }) => area === 'Forest' && progress.king === 'sealed',
    text: 'Vença algumas gosmas para ficar mais forte. Depois, siga para o sul. Tem algo grande lá.',
  },
  {
    id: 'rei-de-perto',
    when: ({ area, melee }) => area === 'King' && melee,
    text: 'É o Rei! Saia do círculo antes de ele cair. Bata quando ele descansar e se afaste.',
  },
  {
    id: 'rei',
    when: ({ area }) => area === 'King',
    text: 'É o Rei! Quando o círculo aparecer no chão, saia de dentro antes de ele cair.',
  },
];

export const guideCheer = 'Vai, {nome}! Eu torço daqui de cima!';

/** Despedida depois do Rei Gosma. A última fala é de cada guia, em guides.ts. */
export const guideFarewell = [
  'Você conseguiu, {nome}! Eu vi tudo! Eu gritei tanto!',
  'A deusa pediu para eu ficar até você saber andar sem ajuda.',
  'E você já sabe.',
] as const;
