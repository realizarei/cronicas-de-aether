export type LessonId = 'attack' | 'roll' | 'dodge' | 'skill';

export interface Lesson {
  id: LessonId;
  /** Quantas vezes é preciso fazer. */
  goal: number;
  objective: string;
  /** Explicação do Mestre Ivo antes de começar. */
  intro: readonly string[];
}

/** O treino do Mestre Ivo, na ordem em que ele ensina. */
export const LESSONS: readonly Lesson[] = [
  {
    id: 'attack',
    goal: 5,
    objective: 'Acerte os bonecos',
    intro: [
      'Primeiro, o golpe. Está vendo os bonecos ali ao lado?',
      '{Aponte com o mouse e clique com o botão esquerdo. Pode segurar|Chegue perto e toque no botão da arma. A mira se acerta sozinha, e dá para segurar} para bater sem parar.',
      'Acerte cinco vezes.',
    ],
  },
  {
    id: 'roll',
    goal: 3,
    objective: 'Role com {o Espaço|a seta que gira}',
    intro: [
      'Bom braço. Agora, as pernas: {aperte Espaço|toque na seta que gira} para rolar na direção em que você anda.',
      'Enquanto rola, nada acerta você. Nem dente, nem gosma, nem flecha.',
      'Role três vezes.',
    ],
  },
  {
    id: 'dodge',
    goal: 3,
    objective: 'Escape dos caixotes',
    intro: [
      'Rolar à toa é dança. Vamos ver com perigo de verdade: vou jogar uns caixotes velhos em você.',
      'Quando aparecer um círculo no chão, é ali que vai cair. Saia de dentro antes de ele fechar.',
      'Os bichos grandes avisam do mesmo jeito. Lembre disso, {nome}.',
      'Escape de três caixotes.',
    ],
  },
  {
    id: 'skill',
    goal: 2,
    objective: 'Use sua habilidade com {o Q|a faísca}',
    intro: [
      'Falta o golpe que só a sua classe tem. Está aí dentro, eu só vou acordar.',
      '{Aperte Q|Toque na faísca}. Isso gasta mana, a barra azul, que volta sozinha com o tempo.',
      'O {desenho ao lado do Q|botão da faísca} escurece depois do uso. Quando acender, pode usar de novo.',
      'Mostre duas vezes.',
    ],
  },
];
export const SKILL_LESSON = LESSONS.findIndex(({ id }) => id === 'skill');

/** Falas do Mestre Ivo fora das lições. */
export const ivoTraining = {
  new: [
    'Postura, {nome}! Até parado dá para ver que falta treino.',
    'São quatro lições. Rápidas, prometo. Lá fora ninguém vai explicar nada.',
  ],
  done: [
    'Nada mal, {nome}. Já vi guardião começar pior.',
    'Bata, saia, espere a brecha e bata de novo. Quem tem pressa volta para cá carregado.',
    'As gosmas da Floresta Sussurrante andam agitadas desde que a Estrela caiu.',
    'Vou mandar abrir o portão do sul. Se a coisa apertar, volte: aqui suas feridas fecham.',
  ],
  finished: [
    'Gosma se encolhe antes de pular. Espere o pulo, saia da frente, e aí bata.',
    'Se é de perto que você luta, não fique colado. Bata duas ou três vezes, saia e volte.',
    'Treinei os guardiões da Estrela. Foram todos para os Picos Gelados. Nenhum voltou.',
  ],
} as const;
