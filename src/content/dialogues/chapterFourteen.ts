import type { DialogueLine } from '@/core/dialogue/types';
import { HERO } from './chapterOne';

/** Capítulo 14, Trincália. O roteiro é o de docs/historia.md. */
const hero = (text: string): DialogueLine => ({ speaker: HERO, text });
const say = (speaker: string, text: string): DialogueLine => ({ speaker, text });
const note = (text: string): DialogueLine => ({ speaker: '', text });
const LIRA = 'General Lira';
const DORSO = 'General Dorso';

export const trincaliaLabels = {
  field: 'Entrar na terra de ninguém',
  climb: 'Subir na trincheira',
  statue: 'Olhar a estátua',
  doll: 'Olhar o boneco',
};

export const trenchLines: readonly DialogueLine[] = [
  note('Dois povos lutam há cem anos por causa do Viajante.'),
  note('No norte, estátuas dele. No sul, bonecos dele, para queimar.'),
  say('Naya', 'Não conta para ninguém quem você é. Para nenhum dos dois.'),
  say('Vésper', 'Eu ia dizer isso. Com mais palavrão.'),
];

/** Os quatro recados: norte, sul, norte, sul. */
export const errandLines: readonly (readonly DialogueLine[])[] = [
  [
    say('Cabo Nico', 'Psiu! Você não tem farda. Serve de carteiro.'),
    say('Cabo Nico', 'Fala para o outro lado que a sopa deles fede. Dá para sentir daqui.'),
    hero('Sopa de quê?'),
    say('Cabo Nico', 'De nabo. Igual à nossa.'),
  ],
  [
    hero('O norte mandou dizer que a sua sopa fede.'),
    say('Zeca', 'A deles também! É o mesmo nabo!'),
    say('Zeca', 'Fala que a música deles é roubada. Essa do rio. É nossa.'),
  ],
  [
    hero('O sul disse que a música do rio é deles.'),
    say('Rita', 'Do rio que subiu e desceu? Minha avó cantava essa.'),
    say('Rita', 'A avó dela morava... lá. Enfim. Pergunta se lá também está vindo a Lavadeira.'),
    hero('Quem?'),
    say('Rita', 'A chuva. A gente chama a chuva de Lavadeira.'),
  ],
  [
    hero('O norte pergunta se a Lavadeira também está vindo para cá.'),
    say('Amaro', '...Eles chamam de Lavadeira?'),
    say('Amaro', 'Se o Viajante aparecesse aqui, a gente perguntava. E acabava com isso.'),
    hero('E se ele também não soubesse?'),
    say('Amaro', 'Aí eu ia querer a minha mocidade de volta. Vá ver a Ema. Ela estava lá.'),
  ],
];
export const soldierIdle: Record<string, readonly DialogueLine[]> = {
  nico: [say('Cabo Nico', 'O Viajante era herói. Está na estátua. Estátua não mente.')],
  zeca: [say('Zeca', 'O Viajante era um monstro. Meu avô contou. Avô não mente.')],
  rita: [say('Rita', 'Cem anos. Ninguém aqui conheceu alguém que conheceu a paz.')],
  amaro: [say('Amaro', 'Toda noite, a gente canta. E eles cantam junto, para atrapalhar.')],
};

export const emaLines: readonly DialogueLine[] = [
  note('No meio da trincheira há uma horta. Os dois lados desviam dela.'),
  say('Ema', 'Cuidado com a couve. Tenho cento e nove anos e nenhuma paciência.'),
  hero('A senhora viu o último dia do Viajante.'),
  say('Ema', 'Eu era menina. Todo mundo pergunta da luta. Que luta?'),
  say('Ema', 'Eu vi uma pessoa só. Parecia estar brigando com alguém. Mas era uma pessoa só.'),
  say('Naya', 'A idade confunde as coisas.'),
  note('Naya disse isso rápido demais.'),
  say('Ema', 'Confunde nome. Isso, não.'),
  note('Um tambor bate no norte. Outro responde no sul. Os generais vão se encontrar.'),
];
export const emaTalks = {
  wait: [say('Ema', 'Você está levando recado? Então leve. Perna nova é para isso.')],
  field: [say('Ema', 'A terra de ninguém fica a leste. É terra boa. Dava uma horta e tanto.')],
  after: [say('Ema', 'Passe quando a couve crescer. Ela não demora. Eu também não.')],
} satisfies Record<string, readonly DialogueLine[]>;

export const generalLines = {
  enters: [
    say(LIRA, 'Ele salvou o mundo, Dorso! Cem anos, e você ainda não aprendeu a ler!'),
    say(DORSO, 'Ele comeu o mundo, Lira! E você faz estátua!'),
    hero('Eu posso falar uma coisa?'),
    say(LIRA, 'Não.'),
    say(DORSO, 'Não!'),
  ] as readonly DialogueLine[],
  turn: [
    say('Vésper', 'Olha os dois! Se um cair, o outro acaba com ele!'),
    say('Naya', 'E aí a guerra tem mais cem anos! Não deixa! Segura os dois de pé!'),
  ] as readonly DialogueLine[],
  armies: [
    note('Os dois exércitos invadem o campo.'),
    note('Você abaixa a arma. Agora é só ficar no meio.'),
    say(LIRA, 'Sai da frente!'),
    hero('Não.'),
  ] as readonly DialogueLine[],
  tired: [
    say(DORSO, '(sentado na lama) ...Meu braço não sobe mais.'),
    say(LIRA, '...O meu não sobe desde ontem. Eu não queria dizer.'),
    note('Ninguém sabe o que fazer. Nunca tinha chegado nesta parte.'),
  ] as readonly DialogueLine[],
  fell: { title: 'Um deles caiu', text: 'Mantenha os dois de pé.' },
};

export const verdictLines = {
  asks: [
    note('Você sobe na trincheira. Os dois lados olham.'),
    hero('Eu sou o Viajante.'),
    note('O silêncio dura muito.'),
    say('Amaro', 'Então fala. Você foi o quê?'),
  ] as readonly DialogueLine[],
  question: hero('Eu...'),
  options: ['“Eu fui bom.”', '“Eu fui um monstro.”', '“Eu fui os dois.”'],
  good: [
    note('No norte, chapéus para o alto. No sul, as costas de quem vai embora.'),
    say('Cabo Nico', 'Eu sabia! Está na estátua!'),
    note('A guerra continua. Mais baixinha, mas continua.'),
  ] as readonly DialogueLine[],
  monster: [
    note('No sul, chapéus para o alto. No norte, as costas de quem vai embora.'),
    say('Zeca', 'Eu sabia! Meu avô contou!'),
    note('A guerra continua. Mais baixinha, mas continua.'),
  ] as readonly DialogueLine[],
  both: [
    note('Silêncio.'),
    note('Alguém ri.'),
    say('Zeca', '...Tem sopa?'),
    say('Rita', 'Tem. De nabo.'),
    note('Naquela noite, a guerra acaba.'),
  ] as readonly DialogueLine[],
};

export const farewellLines: readonly DialogueLine[] = [
  note('Ema segura o seu braço.'),
  say('Ema', 'Depois da briga, a pessoa jogou uma coisa branca fora. E aí ela parou de chorar.'),
  say('Ema', 'Eu achei esquisito. Quem para de chorar assim, de uma vez?'),
];
export const prizeLines = {
  asks: [
    say(LIRA, 'Você ficou de pé no meio dos dois. Isso merece uma aula.'),
    say(DORSO, 'Uma. A minha.'),
    say(LIRA, 'A minha.'),
  ] as readonly DialogueLine[],
  question: note('Qual golpe supremo você quer aprender?'),
  options: ['Céu de Lira: chuva de flechas', 'Queda de Dorso: abalo em volta'],
};

export const trincaliaTalks = {
  naya: [say('Naya', 'Eu perguntei as horas nos dois lados. Deu a mesma hora. Ninguém gostou.')],
  vesper: [say('Vésper', 'Cem anos de briga por uma pessoa que está ali, pisando na couve.')],
  nayaAfter: [say('Naya', 'A Ema tem cento e nove anos. Eu não levaria tão a sério. ...Vamos?')],
  statue: [
    note('O Viajante de pedra segura uma criança e olha para longe.'),
    note('O nariz está errado. O resto está certo demais.'),
  ],
  doll: [
    note('Um boneco de palha, com um sorriso cheio de dentes.'),
    note('Já queimou tantas vezes que virou costume. Alguém costurou um botão novo.'),
  ],
  peace: [say('Rita', 'A música tinha outra metade. Eles sabiam. Cem anos, e eles sabiam.')],
} satisfies Record<string, readonly DialogueLine[]>;

export const trincaliaNotices = {
  cross: { title: 'Olhe para o chão', text: 'As pedras caem onde a sombra fecha.' },
  fight: { title: 'Um contra o outro', text: 'Faça o golpe de um acertar o outro.' },
  balance: { title: 'Mantenha os dois de pé', text: 'Bata em quem levantar a arma para matar.' },
  block: { title: 'Só bloqueie', text: 'Entre no círculo na hora em que ele fechar.' },
  lira: {
    title: 'Céu de Lira',
    text: '{Aperte [supreme]|Toque no punho do alto}: chove flecha onde você mira.',
  },
  dorso: {
    title: 'Queda de Dorso',
    text: '{Aperte [supreme]|Toque no punho do alto}: o chão levanta em volta de você.',
  },
};
