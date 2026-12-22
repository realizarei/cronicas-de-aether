/** O que Dorna diz no alto da mina, conforme a história anda. */
export const dornaInMine = {
  open: [
    '{nome}! Ainda bem. Eu desci o elevador, dei três passos e... parei aqui. Faz uma hora.',
    'Está ouvindo? Tum... tum... Quando o chão acender, saia de cima dos respiros. Vem fogo.',
    'Tem um carrinho depois da galeria. Os trilhos se dividem no meio do abismo, e a alavanca ficou na ilha.',
    'Vai na frente. Eu alcanço você. Prometo. Provavelmente.',
  ],
  switched: [
    'Você virou o trilho! Eu ouvi o clique daqui. Anã reconhece um clique bem dado.',
    'Lá no fundo tem uma máquina. Se ela ainda estiver ligada... a culpa é minha.',
  ],
} as const;

export const leverLines = {
  stuck: ['A alavanca range, resiste e cede. No meio do abismo, os trilhos trocam de lugar.'],
};

export const forgeLines = {
  arrive: [
    'É ela. A Forja Viva. Fui eu que ensinei essa máquina a cavar.',
    'No dia em que a pedra se encolheu, eu larguei tudo e subi correndo.',
    'Eu nunca desliguei ela, {nome}.',
  ],
  machine: ['CAVAR. CAVAR. CAVAR.', 'INTRUSO NO TÚNEL. TIRAR INTRUSO. CONTINUAR A CAVAR.'],
  again: ['INTRUSO DE NOVO. TIRAR. CAVAR.'],
  tired: ['CA... VAR... FALTA... POUCO...', 'A CHEFE... AINDA NÃO... VOLTOU...'],
  goodnight: [
    'Voltei.',
    'Demorei uns anos. Desculpa.',
    'Você trabalhou direitinho. Pode parar. O turno acabou.',
  ],
  off: ['TURNO... ACABOU. BOA NOITE... CHEFE.'],
  heart: [
    '{nome}... ele se mexeu. Isso não é pedra. É um peito.',
    'E tem um pedaço da Estrela enfiado bem no meio. Coitado. Devia estar doendo.',
  ],
};

export const vesperLines = {
  steal: ['Obrigado por abrir a porta. Eu detesto barulho de broca.'],
  name: [
    'Calma. Se eu quisesse briga, você já estaria no chão.',
    'Vésper. Não precisa decorar. A Deusa também não decorou.',
    'Ela acordou você numa sala bonita, não foi? Raças em volta, uma voz doce. "Escolha quem você quer ser."',
    'Eu me lembro da sala. Escolhi antes de você.',
    'Então faça um favor a nós dois. Pergunte à Deusa quantos vieram antes de você.',
  ],
  after: [
    'Levou o pedaço! Na nossa cara! Eu nem consegui atirar o martelo.',
    'Mas olha... o coração. Está batendo mais devagar. Sem a farpa, ele descansou.',
    'Sobe comigo quando quiser. O sultão precisa saber em cima do que ele mora.',
  ],
  wait: ['Respira um pouco. O elevador de serviço sai daqui de trás. Quer subir?'],
};

export const mineObjects = {
  lever: 'Puxar a alavanca',
  ride: 'Subir no carrinho',
  call: 'Chamar o carrinho',
  up: 'Subir para Âmbarra',
};
