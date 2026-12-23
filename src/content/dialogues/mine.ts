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

export const mineObjects = {
  lever: 'Puxar a alavanca',
  ride: 'Subir no carrinho',
  call: 'Chamar o carrinho',
  up: 'Subir para Âmbarra',
};
