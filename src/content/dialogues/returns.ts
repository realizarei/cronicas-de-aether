import type { DialogueLine } from '@/core/dialogue/types';
import { HERO } from './chapterOne';

const hero = (text: string): DialogueLine => ({ speaker: HERO, text });
const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const note = (text: string): DialogueLine => ({ speaker: '', text });

/** Até onde a viagem já foi, para a volta fazer sentido. */
interface Journey {
  aurora: string;
  azhar: string;
  horava: string;
  cristalys: string;
}

export interface ReturnVisit {
  /** O morador, pelo id. */
  id: string;
  /** Quando outra pessoa usa o mesmo corpo. */
  name?: string;
  isDue: (progress: Journey) => boolean;
  starts: readonly DialogueLine[];
  asks?: DialogueLine;
  answers?: readonly string[];
  replies?: readonly (readonly DialogueLine[])[];
  ends: readonly DialogueLine[];
}

/** Quando o jogador volta. Cenas curtas, sem luta. O roteiro é o de docs/historia.md. */
export const returnVisits: readonly ReturnVisit[] = [
  {
    id: 'duda',
    name: 'Duda',
    // Com Aurora de pé, a peça é na praça, com o palco inteiro.
    isDue: ({ aurora }) => aurora === 'ashes',
    starts: [
      say('Duda', 'Você VEIO! O palco queimou um pouco. Só um pouco. Senta!'),
      note('Três caixotes chamuscados e um lençol verde. Ela apresenta mesmo assim.'),
      say('Duda', 'EU SOU O REI! EU COMO TODO MUNDO! Aí o herói falou... falou...'),
    ],
    asks: say('Duda', 'Esqueci. O que o herói falou?'),
    answers: ['Solta o meu amigo!', 'Você está com mau hálito.', 'Eu não tenho medo de você.'],
    ends: [
      say('Duda', 'ISSO! E aí o Rei explodiu! PLOFT! Fim!'),
      note('Lá atrás, alguém que não ria desde o incêndio bate palma.'),
      say('Duda', 'Você foi a melhor plateia que eu já tive. E a primeira.'),
    ],
  },
  {
    id: 'tico',
    isDue: ({ aurora }) => aurora !== 'whole',
    starts: [
      say('Tico', 'Você veio! Deita aqui. Tem que ser deitado.'),
      note('Vocês dois ficam deitados, olhando para a árvore-mãe.'),
      note('Nada acontece por um bom tempo.'),
      say('Tico', 'Ninguém acredita em mim. Falam que foi o vento.'),
      note('...'),
      note('A árvore pisca.'),
      note('Ele não grita.'),
      say('Tico', '(baixinho) Viu?'),
    ],
    asks: note('Tico não tira os olhos da árvore.'),
    answers: ['“Vi.”', 'Só sorrir'],
    replies: [
      [say('Tico', 'Agora somos dois. Dois já é quase todo mundo.')],
      [say('Tico', 'Eu sabia que você ia ver.')],
    ],
    ends: [],
  },
  {
    id: 'samir',
    isDue: ({ azhar }) => azhar === 'told',
    starts: [
      say('Velho Samir', 'Senta, senta. O chá ainda está quente.'),
      hero('De todos aqueles dias atrás?'),
      say('Velho Samir', 'Eu esquento todo dia. Na mesma hora. Vai que.'),
      say('Velho Samir', 'O Viajante contava uma: por que o camelo não joga cartas?'),
      say(
        'Velho Samir',
        'Porque ele já tem duas corcovas... e ninguém gosta de quem esconde o jogo!',
      ),
      note('É péssima. Ele ri até chorar.'),
    ],
    asks: say('Velho Samir', 'Conta uma você!'),
    answers: ['A do sapo no elevador', 'A do padeiro sem forno'],
    replies: [
      [hero('...e o sapo disse: eu só estava subindo de vida.')],
      [hero('...e aí ele falou que a ideia ainda estava crua.')],
    ],
    ends: [
      note('Samir ri como se fosse a melhor de todas.'),
      say('Velho Samir', 'Pronto. Agora sim o chá acabou.'),
    ],
  },
  {
    id: 'nacar',
    isDue: ({ horava }) => horava === 'told',
    starts: [
      say('Nácar', 'Ela chegou! {nome}, a Lia chegou! Lia, é ele! É dele que eu falei!'),
      say('Lia', 'Ele disse que não teve medo nenhum.'),
      say('Nácar', 'Eu disse que tive POUCO.'),
      say('Lia', 'Eu tive mais. Eu vim nadando.'),
      note('Os dois discutem um bom tempo sobre quem ficou com mais medo.'),
      note('Uma das casinhas agora tem porta. É a primeira da vila.'),
    ],
    ends: [say('Nácar', 'É para você saber que pode bater.')],
  },
  {
    id: 'bram',
    isDue: ({ cristalys }) => cristalys === 'told',
    starts: [
      hero('Bram. Eu mandei dizer que o sino estava vazio.'),
      say('Bram', 'Chegou o pássaro. Li umas quarenta vezes.'),
      hero('O sino estava vazio porque ele estava vivo. Dentro de uma armadura. O Téo está vivo.'),
      note('Bram apoia a mão na bigorna. Ela ainda está quente. Ele não tira.'),
    ],
    ends: [
      say('Bram', '...Hum. Então preciso fazer uma espada menor. Ele sempre reclamou do peso.'),
    ],
  },
];
