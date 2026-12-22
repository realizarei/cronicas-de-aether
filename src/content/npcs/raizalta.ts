import { luriAt } from './luri.ts';
import type { Npc } from './types';

export const raizaltaNpcs: readonly Npc[] = [
  luriAt({ x: 446, y: 924 }),
  {
    id: 'naya',
    name: 'Naya',
    x: 536,
    y: 906,
    talks: [
      [
        'Uau! Você veio voando do buraco das gosmas? Ninguém chega por ali!',
        'Eu sou Naya. Estou desenhando um mapa de Aether inteiro, até onde ninguém pisou.',
        'Aqui é Raizalta. Os cogumelos levam para onde as pontes não vão. É só pisar e não olhar para baixo.',
        'A rainha recebe lá em cima, no pé da árvore-mãe.',
      ],
      [
        'Todo mapa que eu acho está incompleto, sabia? Param sempre no mesmo ponto, como se quem desenhava tivesse sumido.',
        'O meu vai ser diferente.',
      ],
    ],
  },
  {
    id: 'cado',
    name: 'Cado',
    x: 274,
    y: 770,
    talks: [
      [
        'Fruta de copa! Fruta de raiz! Fruta que eu não sei de onde veio!',
        'Para {classe}, eu indico a azul. Dá coragem. Ou dor de barriga, depende.',
      ],
      ['A colheita está vindo murcha. As raízes bebem tudo antes da gente.'],
    ],
  },
  {
    id: 'brisa',
    name: 'Brisa',
    x: 178,
    y: 764,
    talks: [
      [
        'Eu acendo as lanternas de Raizalta. Todas as noites, uma por uma.',
        'Desde que a Estrela caiu, elas se apagam sozinhas. Parece que alguma coisa sopra.',
      ],
      ['Hoje foram três. Ontem, duas.'],
    ],
  },
  {
    id: 'olma',
    name: 'Vovó Olma',
    x: 800,
    y: 742,
    talks: [
      [
        'Chegue mais perto, meus olhos já não são bons. {raça}, não é? Dá para sentir no cheiro.',
        'Quando eu era filhote, minha avó cantava para a árvore-mãe dormir.',
        'Ninguém lembra mais por que ela precisava dormir.',
      ],
      ['Eu esqueci a música, {nome}. Esqueci justo a parte importante.'],
    ],
  },
  {
    id: 'tico',
    name: 'Tico',
    x: 704,
    y: 760,
    talks: [
      [
        'Já pulei em todos os cogumelos! Todos! Duas vezes!',
        'Uma vez eu vi a árvore-mãe piscar. Juro! Ninguém acredita em mim.',
      ],
      ['Você acredita, né?'],
    ],
  },
  {
    id: 'toren',
    name: 'Capitão Toren',
    x: 566,
    y: 512,
    talks: [
      [
        'Alto. {raça}, {classe}, e ainda por cima com cheiro de gosma.',
        'Então foi você que derrubou o Rei? Tem o meu respeito. E continua com as armas à vista.',
        'A Rainha Ysolde está no fim da ponte. Fale com calma. Ela não dorme há dias.',
      ],
      [
        'Minha guarda desceu às raízes faz uma semana. Eram seis. Voltou um, e ele não quer falar disso.',
      ],
    ],
  },
  {
    id: 'faelar',
    name: 'Faelar',
    x: 768,
    y: 436,
    talks: [
      [
        'De novo você?',
        '...Não. Não, perdão. Era outra pessoa. Faz tanto tempo.',
        'A mesma luz, sabe? Em volta de você. Eu conhecia aquela luz.',
        'Era uma pessoa tão gentil, no começo.',
      ],
      ['Vá, vá. Um velho confunde as coisas.'],
    ],
  },
  {
    id: 'ysolde',
    name: 'Rainha Ysolde',
    x: 500,
    y: 290,
    // As falas dela acompanham a história, em dialogues/raizalta.ts.
    talks: [],
  },
  {
    id: 'lirien',
    name: 'Lirien',
    x: 268,
    y: 408,
    talks: [
      [
        'Este é o templo de Mirwen, deusa da mata. Ela ouve todo mundo, até quem não acredita.',
        'Ajoelhe diante dela e fale com o coração.',
      ],
      [
        'Mirwen conta que a Estrela não caiu. Que alguém a arrancou do céu.',
        'As outras deusas contam diferente. Cada uma tem certeza.',
      ],
    ],
  },
];
