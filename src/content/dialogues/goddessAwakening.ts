import type { DialogueLine } from '@/core/dialogue/types';

const speaker = 'Deusa';

export const goddessAwakening: readonly DialogueLine[] = [
  { speaker, text: 'Acorde, alma sem forma...' },
  { speaker, text: 'A Estrela Mãe se partiu, e algo devora os pedaços.' },
  { speaker, text: 'Você ainda não é ninguém. Caminhe até os altares e escolha quem será.' },
  { speaker, text: 'Que sangue corre em você?' },
];

export const goddessAsksClass: readonly DialogueLine[] = [
  { speaker, text: 'Qual caminho seus pés conhecem?' },
];

export const goddessAsksLook: readonly DialogueLine[] = [
  { speaker, text: 'Já dá para ver um rosto aí. Olhe na água da estrela e me diga como ele é.' },
];

export const goddessOffersBlessing: readonly DialogueLine[] = [
  { speaker, text: 'Aceite uma última dádiva.' },
];

export const goddessAsksName: readonly DialogueLine[] = [
  { speaker, text: 'Agora me diga: qual é o seu nome?' },
];

export const goddessSaysFarewell = (
  name: string,
  race: string,
  job: string,
): readonly DialogueLine[] => [
  { speaker, text: `${name}. ${race}, ${job}.` },
  { speaker, text: 'É assim que o Aether vai lembrar de você.' },
];

export const goddessOffersGuide: readonly DialogueLine[] = [
  { speaker, text: 'O caminho começa escuro. Não quero que você ande sem ninguém.' },
  { speaker, text: 'Escolha quem vai ao seu lado até o primeiro grande perigo.' },
];
