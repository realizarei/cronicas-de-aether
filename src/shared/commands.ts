import { TypedEmitter } from './typedEmitter';

/** Pedidos da interface para o jogo. O jogo decide se e como atender. */
export interface GameCommands {
  'game:start': undefined;
  /** Volta para o personagem salvo. */
  'game:continue': undefined;
  'dialogue:advance': undefined;
  'choice:confirm': undefined;
  'name:confirm': string;
  /** Larga a cutscene no meio. */
  'cutscene:skip': undefined;
  /** Fecha o painel que cobre o jogo. */
  'panel:close': undefined;
  /** Faz o que o aviso de ação mostra. */
  interact: undefined;
}

export const commands = new TypedEmitter<GameCommands>();
