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
  about: 'Crônicas de Aether é feito por Frosty, por diversão.',
  /** Enquanto estiver vazio, o apoio é só pela estrela no GitHub. */
  donations: [] as readonly Donation[],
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
    'Raizalta está em paz, e a sua história chegou até onde o mundo já existe.',
    'O próximo reino é Âmbarra, depois das areias.',
  ],
  objective: 'Atualização em breve: Âmbarra, o reino do deserto',
};
