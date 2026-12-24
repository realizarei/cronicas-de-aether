export type TouchPress =
  | 'roll'
  | 'skill'
  | 'star'
  | 'crave'
  | 'jump'
  | 'bond'
  | 'forge'
  | 'rewind'
  | 'mirror'
  | 'word'
  | 'supreme';

interface Vector {
  x: number;
  y: number;
}

const STILL: Vector = { x: 0, y: 0 };

/** O que os dedos estão fazendo agora. A interface escreve, e o jogo lê a cada passo. */
export const touchInput = {
  /** Direcional, com comprimento de 0 a 1. */
  move: STILL,
  /** Mira arrastada no botão de ataque. Sem ela, o jogo mira sozinho. */
  aim: null as Vector | null,
  attacking: false,
  /** Segurando o golpe pesado. */
  charging: false,
  /** Segurando o pulo, para planar. */
  gliding: false,
  /** Toques nos botões ainda não lidos pelo jogo. */
  presses: new Set<TouchPress>(),
  /** Teclas que a tela finge segurar nos minijogos. */
  keys: new Set<string>(),

  /** Lê um toque e o apaga. */
  take(press: TouchPress): boolean {
    return this.presses.delete(press);
  },

  release(): void {
    this.move = STILL;
    this.aim = null;
    this.attacking = false;
    this.charging = false;
    this.gliding = false;
    this.presses.clear();
    this.keys.clear();
  },
};
