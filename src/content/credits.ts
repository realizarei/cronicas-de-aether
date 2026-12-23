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

/** Fim do que já existe. Atualize ao lançar um reino novo. */
/** Aviso para quem já tinha progresso. Trocar o `id` faz ele aparecer de novo para todo mundo. */
export const BIG_UPDATE = {
  id: '2026-12-capitulos-1-2-3',
  title: 'Mudou tudo!',
  lines: [
    'Os capítulos 1, 2 e 3 foram refeitos: história, chefes, visual e músicas.',
    'O seu progresso ainda funciona, mas é recomendado começar do zero para ver tudo o que é novo.',
  ],
};

/** Depois da chuva em Âmbarra, onde a história refeita acaba por enquanto. */
export const CHAPTER_THREE_END = {
  title: 'Fim do capítulo 3',
  lines: [
    'A história nova vem até aqui, por enquanto. Obrigado por chegar tão longe!',
    'Maravéu e a Vila de Coral ainda estão na versão antiga e vão ser refeitos. Dá para seguir jogando.',
  ],
};

export const NEXT_UPDATE = {
  title: 'Atualização em breve',
  lines: [
    'Nácar falou a verdade, e a casa dele floresceu. Mas a irmã ainda não voltou do Farol.',
    'A próxima atualização vai até lá: uma luz acesa há sessenta anos, para um navio que não chega.',
  ],
  objective: 'Atualização em breve: a Vila do Farol',
};
