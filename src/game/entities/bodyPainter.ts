import type * as Phaser from 'phaser';
import { type Dressed, drawStrip } from '@/art/characters/dress.mjs';
import { SIZE } from '@/art/characters/figure.mjs';
import { ACTIONS, type Action } from '@/art/characters/poses.mjs';

const DIRECTIONS = 8;
/** Parado e andando saem na hora; o resto é pintado aos poucos, sem prender o jogo. */
const FIRST: readonly Action[] = ['idle', 'move'];
const NEXT: readonly Action[] = ['blow1', 'roll', 'blow2', 'blow3', 'jump', 'charge', 'hurt'];
const PAUSE_MS = 16;

export const COLUMNS = ACTIONS.reduce((total, [, frames]) => total + frames, 0);

/** Onde a ação começa na folha, e quantos quadros tem. */
export function spanOf(action: Action): { first: number; count: number } {
  let first = 0;
  for (const [name, count] of ACTIONS) {
    if (name === action) return { first, count };
    first += count;
  }
  return { first: 0, count: 0 };
}

/** Uma folha de corpo que se completa enquanto o jogo já roda. */
class BodyPainter {
  readonly canvas = document.createElement('canvas');
  private readonly left = new Set<string>();
  private texture: Phaser.Textures.Texture | undefined;
  /** Há tinta nova que a placa de vídeo ainda não viu. */
  private isWet = false;

  constructor(private readonly who: Dressed) {
    this.canvas.width = SIZE * COLUMNS;
    this.canvas.height = SIZE * DIRECTIONS;
    for (const action of [...FIRST, ...NEXT])
      for (let direction = 0; direction < DIRECTIONS; direction++)
        this.left.add(`${action}:${direction}`);
    for (const action of FIRST)
      for (let direction = 0; direction < DIRECTIONS; direction++) this.paint(action, direction);
  }

  begin(texture: Phaser.Textures.Texture): void {
    this.texture = texture;
    this.goOn();
  }

  /** O golpe veio antes da tinta: pinta só este, agora. */
  ensure(action: Action, direction: number): void {
    this.paint(action, direction);
    this.send();
  }

  private goOn(): void {
    const [next] = this.left;
    if (!next) return;
    setTimeout(() => {
      const [action, direction] = next.split(':') as [Action, string];
      this.paint(action, Number(direction));
      // Mandar a folha para a placa de vídeo custa caro: só quando uma ação fica pronta.
      if (![...this.left].some((one) => one.startsWith(`${action}:`))) this.send();
      this.goOn();
    }, PAUSE_MS);
  }

  private send(): void {
    if (!this.isWet) return;
    this.isWet = false;
    this.texture?.source[0]?.update();
  }

  private paint(action: Action, direction: number): void {
    if (!this.left.delete(`${action}:${direction}`)) return;
    const { data, width, height } = drawStrip(this.who, action, direction);
    this.canvas
      .getContext('2d')
      ?.putImageData(
        new ImageData(data, width, height),
        spanOf(action).first * SIZE,
        direction * SIZE,
      );
    this.isWet = true;
  }
}

const painters = new Map<string, BodyPainter>();

/** Cria a textura de um corpo, se ela ainda não existe. */
export function paintBody(scene: Phaser.Scene, name: string, who: Dressed): void {
  if (scene.textures.exists(name)) return;
  const painter = new BodyPainter(who);
  const texture = scene.textures.addSpriteSheet(
    name,
    painter.canvas as unknown as HTMLImageElement,
    { frameWidth: SIZE, frameHeight: SIZE },
  );
  if (!texture) return;
  painters.set(name, painter);
  painter.begin(texture);
}

/** Garante que uma ação já está pintada antes de tocá-la. */
export const ensurePainted = (name: string, action: Action, direction: number): void =>
  painters.get(name)?.ensure(action, direction);
