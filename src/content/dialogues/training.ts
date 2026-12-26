import type { DialogueLine } from '@/core/dialogue/types';
import { GUIDE } from './chapterOne';

export type LessonId = 'attack' | 'heavy' | 'roll' | 'slam' | 'dodge' | 'skill';

export interface Lesson {
  id: LessonId;
  /** Quantas vezes é preciso fazer. */
  goal: number;
  objective: string;
  /** Explicação do Mestre Ivo antes de começar. */
  intro: readonly DialogueLine[];
}

const ivo = (text: string): DialogueLine => ({ speaker: 'Mestre Ivo', text });
const guide = (text: string): DialogueLine => ({ speaker: GUIDE, text });

/** O treino da tarde, na ordem em que Ivo ensina. O sol desce uma parte a cada lição. */
export const LESSONS: readonly Lesson[] = [
  {
    id: 'attack',
    goal: 6,
    objective: 'Acerte os bonecos',
    intro: [
      ivo('Primeiro, o golpe. Está vendo os bonecos ali do lado?'),
      ivo(
        '{Aponte com o mouse e segure [attack]|Chegue perto e segure o botão da arma} para bater sem parar.',
      ),
      ivo('O terceiro golpe seguido é o que dói. Acerte seis vezes.'),
    ],
  },
  {
    id: 'heavy',
    goal: 2,
    objective: 'Golpes pesados: {[heavy]|botão do punho}',
    intro: [
      ivo('Agora com vontade! {Segure [heavy]|Segure o botão do punho} e solte.'),
      ivo('Quanto mais segura, mais forte sai. Mostre dois.'),
    ],
  },
  {
    id: 'roll',
    goal: 3,
    objective: 'Role com {[roll]|a seta que gira}',
    intro: [
      ivo('Postura horrível. Resultado bom. Agora, as pernas!'),
      ivo('{Aperte [roll]|Toque na seta que gira} para rolar. Enquanto rola, nada acerta você.'),
      ivo('Role três vezes.'),
    ],
  },
  {
    id: 'slam',
    goal: 2,
    objective: 'Pule e ataque no ar',
    intro: [
      ivo('{Aperte [jump]|Toque na seta para cima} para pular. No ar, nada pega você.'),
      ivo('E se atacar lá de cima, você desce com TUDO. Duas vezes!'),
      guide('Eu também sei pular. Olha. Viu? Você piscou.'),
    ],
  },
  {
    id: 'dodge',
    goal: 3,
    objective: 'Escape dos caixotes',
    intro: [
      ivo('Rolar à toa é dança. Agora eu vou jogar uns caixotes em você.'),
      guide('Ele vai o quê?'),
      ivo('Apareceu um círculo no chão, saia de dentro. Os bichos grandes avisam do mesmo jeito.'),
    ],
  },
  {
    id: 'skill',
    goal: 2,
    objective: 'Use o golpe da sua classe com {[skill]|a faísca}',
    intro: [
      ivo('Já está escurecendo. Dá tempo de mais uma: o golpe que só a sua classe tem.'),
      ivo(
        '{Aperte [skill]|Toque na faísca}. Gasta a barra azul, que volta sozinha. Mostre duas vezes.',
      ),
    ],
  },
];

/** A chegada de dia, antes de qualquer perigo. */
export const daytime = {
  arrival: [
    guide('Olha esse sol! Olha essas flores! Está sentindo? É cheiro de bolo.'),
    ivo('Ei! Você aí, que caiu do céu! Chega aqui no dojo, do lado direito da praça!'),
  ],
  ivo: [
    ivo('Então é {nome}. Mestre Ivo. Hoje de noite tem a Festa das Lanternas.'),
    ivo('Dá tempo de um treino antes de o sol cair. Quem treina come primeiro.'),
    guide('Eu já treinei hoje. Posso ir direto para a parte de comer?'),
  ],
  done: [
    ivo('Chega por hoje. Já vi gente começar pior. Pouca gente.'),
    ivo('Olha ali. Estão acendendo as lanternas.'),
  ],
  lanterns: [ivo('Vamos para a praça, antes que o seu amigo coma tudo.')],
  /** O último minuto de paz. */
  feast: [
    { speaker: 'Anciã Maelis', text: 'Cheguem mais! Tem comida para todo mundo e ainda sobra.' },
    guide('É o melhor dia da minha vida. Nada pode dar err...'),
  ],
} satisfies Record<string, readonly DialogueLine[]>;

/** O que cada morador diz enquanto arruma a festa. */
export const preparing: Record<string, readonly DialogueLine[]> = {
  maelis: [
    {
      speaker: 'Anciã Maelis',
      text: 'Então é você, {nome}. Já comeu? Sonhei com uma luz caindo na praça. Ela estava com fome.',
    },
    { speaker: 'Anciã Maelis', text: 'O bolo está no forno. De noite eu corto. Sem espiar!' },
  ],
  bram: [
    {
      speaker: 'Bram',
      text: 'Hum. Cara nova. Se veio por causa do martelo, só de noite, na festa.',
    },
  ],
  mercador: [
    { speaker: 'O Mercador', text: 'Ora, ora... {nome}, não é? Não me pergunte como eu sei.' },
    { speaker: 'O Mercador', text: 'Volte quando as lanternas acenderem. Eu trago os copos.' },
  ],
  duda: [{ speaker: 'Duda', text: 'Não olha! Eu estou ensaiando! De noite você pode olhar.' }],
};
