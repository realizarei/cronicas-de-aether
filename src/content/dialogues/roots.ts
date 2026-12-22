import type { GuardId } from '../npcs/guards';

/** O que cada guarda diz ao sair do casulo. */
export const rescueTalks: Record<GuardId, readonly string[]> = {
  elva: [
    'Cof... Quem... você não é da guarda.',
    'Ele pega a gente pelos pulsos. Fios, finos, finos. Você só percebe quando o braço já não é seu.',
    'Vou recuperar o fôlego e subir pelo cipó. Os outros estão mais fundo.',
  ],
  runo: [
    'Devagar com essa seda! Ai. Obrigado.',
    'Aquele ali embaixo não quer matar ninguém. Ele quer elenco.',
    'Seis de nós desceram para a estreia. Só a Dara ficou com o papel principal.',
  ],
  pico: [
    'Eu não estava com medo! Estava... descansando. Pendurado.',
    'Se a terra fizer calombo perto de você, sai de cima. Os Cravos furam até bota.',
  ],
  sanna: [
    'Eu contei os fios dele, sabia? Quatro em cada mão.',
    'E contei os que saem das costas dele. Sobem até o teto e continuam.',
    'Não gostei dessa conta.',
  ],
  dara: ['Acabou? Os braços... são meus de novo?', 'Cuidado! Ele ainda está de pé!'],
};

/** Falas do Titereiro e do fim da luta. */
export const puppeteerLines = {
  welcome: [
    'Senhoras, senhores e tocos! Hoje a casa está cheia!',
    'E olhem só quem subiu ao palco sem ser chamado. Com luz própria, ainda por cima!',
    'Que entre a estrela do espetáculo!',
  ],
  again: ['De volta para o bis? A plateia adora um bis.'],
  recast: [
    'Tsc. Minha atriz principal, quebrada. E a noite mal começou.',
    'Mas toda companhia tem substituto, {nome}.',
    'Abra os braços. Os fios fazem o resto.',
  ],
  ending: [
    'Bravo... Bravo. Que final. Eu não teria escrito melhor.',
    'Escrito... Que engraçado. Você achou que era eu quem escrevia?',
  ],
  empty: ['Olhe para cima, {nome}.'],
  audience: ['Você também tem fios.'],
  silence: ['O teatro fica em silêncio. Lá no alto, dentro da madeira, alguma coisa respira.'],
};
