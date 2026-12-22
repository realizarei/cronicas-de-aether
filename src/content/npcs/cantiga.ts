import type { Point } from '@/core/movement/ellipse';
import type { Npc } from './types';

/** Morador de Cantiga. `night` é o lugar dele em volta da flor, na noite da canção e depois dela. */
export interface LakeNpc extends Npc {
  night: Point;
  /** Conversas de depois da canção, para quem não tem falas da história. */
  nightTalks?: Npc['talks'];
}

export const cantigaNpcs: readonly LakeNpc[] = [
  // As falas de Lume, Joca e Nerê acompanham a canção, em dialogues/cantiga.ts.
  { id: 'lume', name: 'Lume', x: 742, y: 292, night: { x: 382, y: 448 }, talks: [] },
  { id: 'joca', name: 'Seu Joca', x: 236, y: 730, night: { x: 478, y: 448 }, talks: [] },
  { id: 'nere', name: 'Mestra Nerê', x: 722, y: 664, night: { x: 352, y: 418 }, talks: [] },
  {
    id: 'salvia',
    name: 'Sálvia',
    x: 506,
    y: 432,
    night: { x: 508, y: 418 },
    talks: [
      [
        'Bem-vindo à vila mais molhada de Aether! Cuidado com a borda.',
        'A gente mora em flor porque flor flutua. Quando a água sobe, a casa sobe junto.',
      ],
      ['Eu e o Bento vamos nos casar quando a flor grande abrir. Faz três anos que ela não abre.'],
    ],
    nightTalks: [['Ela abriu, {nome}! A flor abriu! O Bento está chorando e jura que é a fumaça.']],
  },
  {
    id: 'bento',
    name: 'Bento',
    x: 356,
    y: 446,
    night: { x: 398, y: 480 },
    talks: [
      [
        'As folhas grandes levam a gente de uma ilha para a outra. É só subir e aproveitar a vista.',
        'Se ela estiver do outro lado, espere na beirada. Ela vem buscar.',
      ],
      ['{raça}, é? A minha avó era bestial e o meu avô era elfo. Eu saí assim, com medo de água.'],
    ],
    nightTalks: [['Não é choro. É fumaça. De vela. De uma vela que está bem longe.']],
  },
  {
    id: 'naya',
    name: 'Naya',
    x: 104,
    y: 194,
    night: { x: 464, y: 480 },
    talks: [
      [
        'Você também achou Cantiga! Não está em nenhum mapa. Agora está no meu.',
        'Sabe o que é estranho? Tem outro mapa que chega até aqui. Bem velho. O último que eu achei.',
        'Quem desenhou parou nesta vila, e a letra vai ficando tremida.',
      ],
      ['Tem um nome no canto do mapa, mas rasparam. Quem raspa o próprio nome?'],
    ],
    nightTalks: [
      [
        'Eu desenho o mundo inteiro e não vou conseguir desenhar isso.',
        'Daqui a gente segue junto, tá? Um mapa não presta sem ninguém nele.',
      ],
    ],
  },
];
