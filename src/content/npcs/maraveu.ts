import type { Npc } from './types';

export const maraveuNpcs: readonly Npc[] = [
  // As falas da capitã e de Naya acompanham a história, em dialogues/maraveu.ts.
  { id: 'marina', name: 'Capitã Marina', x: 520, y: 748, talks: [] },
  {
    id: 'naya',
    name: 'Naya',
    x: 160,
    y: 512,
    talks: [
      [
        'Mapas! Mapas novos! Todos certos! Pode conferir, pode medir, não tem um erro!',
        'Vendi três hoje. Um freguês chorou. Disse que a rua dele estava do tamanho exato.',
      ],
      [
        'Em Aurora, a padaria fica do lado esquerdo da fonte ou do direito? É para o mapa.',
        'E de noite, ela brilha igual? Que bom. Que bom.',
      ],
    ],
  },
  {
    id: 'sardinha',
    name: 'Dona Sardinha',
    x: 742,
    y: 512,
    talks: [
      [
        'Peixe fresco! Fresquíssimo! Ele ainda estava nadando aqui na barraca faz cinco minutos.',
        'Com essa maré doida, nem pesco mais. Espero secar e cato no chão. Miau. Digo, melhor negócio da vida.',
      ],
      ['Eu não como a mercadoria. Eu provo. Provo bastante.'],
    ],
  },
  {
    id: 'bolha',
    name: 'Bolha',
    x: 640,
    y: 420,
    talks: [
      [
        'Eu sou feito de água! Quando a maré enche, ninguém me acha no esconde-esconde. É roubo. Eu adoro.',
        'Quando seca, eu fico desse tamanhinho aqui e tenho que andar. Andar cansa!',
      ],
      ['Ouvi um barulho lá do fundo. Era tipo um arroto. Só que com três vozes.'],
    ],
  },
  {
    id: 'anzol',
    name: 'Velho Anzol',
    x: 610,
    y: 838,
    talks: [
      [
        'Eu minto por profissão. Sou pescador. Mas esta é verdade, juro pelo meu barco, que eu não tenho.',
        'Meu avô conheceu o Viajante. Chegou aqui com os olhos inchados, e perguntaram: "Está tudo bem?"',
        'Ele abriu um sorriso enorme e disse que sim. Meu avô era mentiroso também. Sabe o que ele me contou?',
        '"Foi a pior mentira que eu já vi. E ninguém falou nada." Ele se arrependeu disso até o fim.',
      ],
      ['Então, se eu perguntar se está tudo bem, me conta a verdade, viu? Eu aguento.'],
    ],
  },
];
