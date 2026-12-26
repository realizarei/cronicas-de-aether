export type Expression = 'laugh' | 'shout' | 'sad' | 'scared';

/**
 * O rosto de cada fala forte, pelo começo dela. Gritos não precisam estar aqui: as maiúsculas já
 * dizem. Só entram falas em que o rosto muda o sentido.
 */
export const EXPRESSIONS: Readonly<Record<Exclude<Expression, 'shout'>, readonly string[]>> = {
  laugh: [
    'É VOCÊ! É você mesmo!',
    'De novo! Eu trouxe lenço!',
    'O outro braço? EMPRESTEI! HA!',
    'Conhecem a do camelo que entrou na padaria?',
    'PFF... HAHAHAHA!',
    'PFFFT! Você RIU!',
    'Está saindo fumaça da sua orelha!',
    'Você foi a melhor plateia que eu já tive.',
    'Eles venceram.',
    'Ganhei! Nunca ganhei nada!',
    'Eba! Eu guardo uma cadeira.',
    'É casquinha crocante.',
    'Com casca!',
    'Eu fiz nove! Hoje!',
  ],
  sad: [
    '(soluçando) Desculpa.',
    'Cem. Cem finais.',
    'Eu não estou chorando.',
    'Aí eu apaguei.',
    'Não faz isso comigo. Eu não sei voltar sozinho.',
    'É. Então. Era isso.',
    'Desci com seis. Fui o único a subir.',
    'Fui eu, {nome}. Eu larguei ela ligada.',
    'Ele morreu. Faz tempo.',
    'Quando chegar até ele... pergunte se ele lembra do bolo.',
    'Não está tudo bem. Eu estou com saudade dela.',
    'Sou eu, Tonho. Sou eu.',
    'Se um dia eu encontrar aquele sujeito',
    'Eu não quero.',
    'Fui eu que pedi.',
    '(o tambor para) ...Com casca.',
    'Eu matei a minha amiga.',
    'Desculpa. Eu passei por você.',
    'Você nem me viu, sabia?',
    'O Devorador levou. Eu estava a dois passos.',
    'Eu perdi todos, senhor.',
    'A coruja dela roncava.',
    'Eu guardei isto. De Páginara.',
    'Porque eu fiquei com medo.',
    'Eu não ia perder você por causa de um papel.',
    'Eu parti a Estrela.',
    'Você demorou.',
    'Está muito claro aqui fora.',
  ],
  scared: [
    'Escuro, né? Eu não ligo para o escuro.',
    'Não está escuro. Quem falou que está escuro?',
    'Vamos para Aurora? Agora? Correndo?',
    'Era uma árvore. Né?',
    'Ele pega a gente pelos pulsos.',
    'Fala baixo. Se ela não ouvir a gente',
    'Não sei. E eu sempre sei. Ou finjo.',
    'Esse jeito de pisar...',
    'Quem... Cuidado! Os braços não são meus!',
    '{nome}... ele se mexeu.',
    'Não. Não, não, não. Os meus vidros.',
    'Para. Aquelas ali não são árvores.',
  ],
};

/** Duas palavras inteiras em maiúsculas, ou uma com exclamação, já são grito. */
const isShout = (text: string) =>
  (text.match(/(?<![A-Za-zÀ-ú])[A-ZÀ-Ú]{3,}(?![A-Za-zÀ-ú])/g)?.length ?? 0) >= 2 ||
  /(?<![A-Za-zÀ-ú])[A-ZÀ-Ú]{3,}!/.test(text);

const starts = Object.entries(EXPRESSIONS).flatMap(([mood, lines]) =>
  lines.map((line) => ({ mood: mood as Expression, line })),
);

/** O rosto que combina com a fala, ou nada para o rosto de sempre. */
export function expressionOf(text: string, hero = ''): Expression | undefined {
  const plain = hero ? text.replaceAll(hero, '{nome}') : text;
  const found = starts.find(({ line }) => plain.startsWith(line));
  return found?.mood ?? (isShout(text) ? 'shout' : undefined);
}
