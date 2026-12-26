/** Uma forma de doar. Preencha `url` para abrir uma página ou `pix` para copiar a chave. */
export interface Donation {
  label: string;
  url?: string;
  pix?: string;
}

/** O jogo, quem o fez e como apoiar. */
export const GAME = {
  page: 'https://github.com/realizarei/cronicas-de-aether',
  author: 'Frosty',
  /** Usuário no Discord, para falar com o autor. */
  discord: 'realizar',
  /** Convite do servidor. Enquanto estiver vazio, o botão do Discord não aparece. */
  discordInvite: 'https://discord.gg/xWcuCmRXyC',
  about: 'Crônicas de Aether é feito por Frosty, por diversão.',
  donations: [
    { label: 'Apoiar o jogo (Pix)', url: 'https://livepix.gg/frimu' },
  ] as readonly Donation[],
};

/** Outro projeto do mesmo autor, divulgado dentro do jogo. O jogo não faz parte dele. */
export const KYLURI = {
  name: 'Kyluri',
  invite: 'Conheça também o outro projeto de Frosty',
  about: 'A Kyluri constrói tecnologias que aproximam pessoas, ideias e possibilidades.',
  site: 'kyluri.com',
  page: 'https://kyluri.com',
};

/** Aviso para quem já tinha progresso. Trocar o `id` faz ele aparecer de novo para todo mundo. */
export const BIG_UPDATE = {
  id: '2026-12-capitulos-1-2-3',
  title: 'Mudou tudo!',
  lines: [
    'Os capítulos de 1 a 4 foram refeitos, e do 5 ao 18, até o final da história, é tudo novo.',
    'O seu progresso ainda funciona, mas é recomendado começar do zero para ver tudo o que é novo.',
  ],
};

/** Aparece quando a história acaba. */
export const NEXT_UPDATE = {
  title: 'Obrigado por jogar!',
  lines: [
    'A história de Aether terminou, e você foi até o fim.',
    'Em breve, um novo jogo. Fique de olho no Discord!',
    `Conheça também a ${KYLURI.name}, outro projeto de ${GAME.author}. ${KYLURI.about}`,
  ],
  objective: 'Fim! Em breve, um novo jogo',
};
