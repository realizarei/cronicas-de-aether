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
export const NEXT_UPDATE = {
  title: 'Atualização em breve',
  lines: [
    'O chão treme de noite, para os lados de Âmbarra. Alguém está acordando debaixo da cidade.',
    'A próxima atualização leva a uma vila nas costas de uma tartaruga e, depois dela, a Azhar.',
  ],
  objective: 'Atualização em breve: Azhar, o gigante de areia',
};
