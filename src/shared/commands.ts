import type { Look } from '@/core/character/look';
import { TypedEmitter } from './typedEmitter';

/** Pedidos da interface para o jogo. O jogo decide se e como atender. */
export interface GameCommands {
  'game:start': undefined;
  /** Volta para o personagem salvo. */
  'game:continue': undefined;
  'dialogue:advance': undefined;
  'choice:confirm': undefined;
  'name:confirm': string;
  /** A frase que o jogador escreveu em Páginara. */
  'sentence:confirm': string;
  /** A aparência escolhida na criação do personagem. */
  'look:done': Look;
  /** O jogador trocou de aparência no meio do jogo. */
  'look:changed': undefined;
  /** Qual resposta o jogador deu à pergunta na tela. */
  'answer:pick': number;
  /** Larga a cutscene no meio. */
  'cutscene:skip': undefined;
  /** Para o jogo e abre o menu de pausa. */
  'game:pause': undefined;
  /** Sai da pausa para a tela inicial. */
  'game:quit': undefined;
  /** Fecha o painel que cobre o jogo. */
  'panel:close': undefined;
  /** Uma das teclas que a cena mostra, pelo código. */
  'prompt:press': string;
  /** O jogador usou o bolo. */
  'cake:use': undefined;
  /** Faz o que o aviso de ação mostra. */
  interact: undefined;
}

export const commands = new TypedEmitter<GameCommands>();
