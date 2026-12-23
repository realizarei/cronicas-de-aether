import type { Npc } from './types';

export const coralNpcs: readonly Npc[] = [
  // As falas de Madrepérola e de Nácar acompanham a história, em dialogues/coral.ts.
  { id: 'madreperola', name: 'Dona Madrepérola', x: 470, y: 420, talks: [] },
  {
    id: 'baiacu',
    name: 'Seu Baiacu',
    x: 800,
    y: 344,
    talks: [
      [
        'Eu NÃO sou nervoso! Eu incho quando fico calmo também! Pergunte para qualquer um!',
        'A minha casa fez um terceiro banheiro esta noite. TERCEIRO! O que ela está querendo dizer com isso?',
      ],
      ['Ela agora está fazendo uma sacada virada para a sacada da vizinha. Eu vou desmaiar.'],
    ],
  },
  {
    id: 'pipoca',
    name: 'Pipoca',
    x: 254,
    y: 344,
    talks: [
      [
        'A minha casa tem escorregador! Eu pedi com muita força antes de dormir, e de manhã TINHA!',
        'O Nácar sempre descia comigo. Agora ele diz que gosta de ficar sozinho. Ninguém gosta de escorregador sozinho.',
      ],
      ['Aquele ouriço ali se chama Bolota. O outro também. Todos são o Bolota.'],
    ],
  },
  {
    id: 'cracas',
    name: 'Vô Cracas',
    x: 736,
    y: 580,
    talks: [
      [
        'Moro aqui há oitenta anos. Estou no mesmo lugar desde ontem. Ou desde março.',
        'Uma vez cresceu uma casa que não era de ninguém. Pequena, bonita. Meu pai dizia que foi de alguém que passou só uma noite.',
        'De manhã, a pessoa agradeceu, sorriu e foi embora. E a casa murchou inteirinha. Ninguém entendeu por quê.',
      ],
      [
        'A luz do Farol dá para ver daqui, nas noites limpas. Sessenta anos sem falhar uma. Isso é que é teimosia.',
      ],
    ],
  },
];

/** Só aparece quando a casa se abre. */
export const nacar: Npc = { id: 'nacar', name: 'Nácar', x: 520, y: 836, talks: [] };
