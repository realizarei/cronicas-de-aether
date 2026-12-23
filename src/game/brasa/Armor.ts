import type * as Phaser from 'phaser';
import { PIECES, type PieceId, SLAG } from '@/content/slag';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { floatText, playSparks } from '../combat/combatEffects';
import { addGlow, addPulse } from '../effects/light';
import { brasaArt, METAL_COLORS } from './art';

/** Onde cada peça fica no corpo dele, a partir do pé. */
const WORN: Record<PieceId, { dx: number; dy: number; angle: number; front: number }> = {
  peito: { dx: 0, dy: -78, angle: 0, front: 1 },
  elmo: { dx: 0, dy: -124, angle: 0, front: 2 },
  escudo: { dx: -66, dy: -58, angle: -6, front: 3 },
  lanca: { dx: 70, dy: -70, angle: -58, front: 3 },
  manopla: { dx: 62, dy: -36, angle: 14, front: 4 },
};
const GRAB = 32;

type State = 'worn' | 'fallen' | 'pulled' | 'taken';
interface Piece {
  id: PieceId;
  image: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  state: State;
  timer: number;
  size: number;
}

/** As armaduras do Rei: cada golpe forte arranca uma, e fica com ela quem pegar primeiro. */
export class Armor {
  private readonly pieces: Piece[];
  private hasGrown = false;
  private time = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly onTake: (id: PieceId) => void,
  ) {
    this.pieces = (Object.keys(WORN) as PieceId[]).map((id) => ({
      id,
      image: scene.add.image(0, 0, brasaArt(`piece-${id}`)),
      glow: addGlow(scene, 0, 0, { radius: 40, alpha: 0, depth: 1, color: 0xffe27a }),
      state: 'worn' as State,
      timer: 0,
      size: 1,
    }));
  }

  has(id: PieceId): boolean {
    return this.pieces.some((piece) => piece.id === id && piece.state === 'worn');
  }

  /** Quanto do dano passa pelo que ele está vestindo. */
  get guard(): number {
    const plates = (['elmo', 'peito', 'escudo'] as const).filter((id) => this.has(id)).length;
    return 1 - plates * SLAG.plate;
  }

  /** O quanto as peças cresceram, para os golpes delas. */
  sizeOf(id: PieceId): number {
    return this.pieces.find((piece) => piece.id === id)?.size ?? 1;
  }

  /** Arranca uma peça e joga perto de alguém. */
  rip(from: Point, toward: Point, land: (point: Point) => Point): boolean {
    const worn = this.pieces.filter(({ state }) => state === 'worn');
    const piece = worn[Math.floor(Math.random() * worn.length)];
    if (!piece) return false;
    piece.state = 'fallen';
    piece.timer = SLAG.groundMs;
    const angle = Math.atan2(toward.y - from.y, toward.x - from.x) + (Math.random() - 0.5) * 1.5;
    const spot = land({ x: from.x + Math.cos(angle) * 118, y: from.y + Math.sin(angle) * 84 });
    playSound('critical');
    playSparks(this.scene, { x: from.x, y: from.y - 70 }, METAL_COLORS, 30, from.y + 40);
    this.scene.tweens.add({
      targets: piece.image,
      x: spot.x,
      y: spot.y - 10,
      angle: 380 + Math.random() * 200,
      scale: 0.72 * piece.size,
      duration: 520,
      ease: 'Quad.easeOut',
      onComplete: () => {
        playSound('stomp');
        addPulse(this.scene, spot.x, spot.y - 8, { radius: 46, depth: spot.y + 1 });
      },
    });
    floatText(this.scene, { x: spot.x, y: spot.y - 44 }, PIECES[piece.id].name, '#ffe27a', true);
    return true;
  }

  /** O que ninguém pegou volta de uma vez, e maior. */
  grow(): void {
    this.hasGrown = true;
    for (const piece of this.pieces)
      if (piece.state === 'fallen' || piece.state === 'taken') {
        if (piece.state === 'fallen') piece.size = SLAG.grown;
        piece.state = 'pulled';
        piece.image.setVisible(true);
      }
  }

  /** Acabou a lata. */
  shed(at: Point): void {
    for (const { image, glow, state } of this.pieces) {
      glow.destroy();
      if (state === 'taken') continue;
      this.scene.tweens.add({
        targets: image,
        x: at.x + (Math.random() - 0.5) * 320,
        y: at.y + 40 + Math.random() * 120,
        angle: Math.random() * 900,
        alpha: 0,
        duration: 1100,
        ease: 'Quad.easeOut',
        onComplete: () => image.destroy(),
      });
    }
  }

  update(deltaMs: number, king: Point, hero: Point, shake: number): void {
    this.time += deltaMs;
    for (const piece of this.pieces) {
      if (piece.state === 'worn') this.wear(piece, king, shake);
      else if (piece.state === 'fallen') this.lie(piece, deltaMs, hero);
      else if (piece.state === 'pulled') this.pull(piece, deltaMs, king);
      else piece.glow.setAlpha(0);
    }
  }

  private wear({ id, image, glow, size }: Piece, king: Point, shake: number): void {
    const { dx, dy, angle, front } = WORN[id];
    const rattle = Math.sin(this.time / 90 + dx) * shake;
    glow.setAlpha(0);
    image
      .setVisible(true)
      .setPosition(king.x + dx + rattle, king.y + dy + Math.sin(this.time / 420 + dx) * 2)
      .setAngle(angle + rattle * 2)
      .setScale(size)
      .setDepth(king.y + front);
  }

  private lie(piece: Piece, deltaMs: number, hero: Point): void {
    piece.timer -= deltaMs;
    const { image, glow } = piece;
    image.setDepth(image.y + 2);
    // Pisca mais depressa quando ele está para puxar.
    const beat = piece.timer < 1800 ? 90 : 260;
    glow
      .setPosition(image.x, image.y)
      .setDepth(image.y + 3)
      .setAlpha(0.35 + Math.sin(this.time / beat) * 0.25);
    if (Math.hypot(hero.x - image.x, hero.y - 6 - image.y) < GRAB) {
      piece.state = 'taken';
      image.setVisible(false);
      playSound('notice');
      addPulse(this.scene, hero.x, hero.y - 14, { radius: 60, depth: hero.y + 40 });
      this.onTake(piece.id);
    } else if (piece.timer <= 0) {
      piece.state = 'pulled';
      if (this.hasGrown) piece.size = SLAG.grown;
      playSound('wind');
    }
  }

  private pull(piece: Piece, deltaMs: number, king: Point): void {
    const { image, glow } = piece;
    const { dx, dy } = WORN[piece.id];
    const [tx, ty] = [king.x + dx - image.x, king.y + dy - image.y];
    const far = Math.max(1, Math.hypot(tx, ty));
    const step = Math.min(far, (240 * deltaMs) / 1000);
    glow.setAlpha(0);
    image
      .setPosition(image.x + (tx / far) * step, image.y + (ty / far) * step)
      .setAngle(image.angle + deltaMs * 0.7)
      .setDepth(king.y + 6);
    if (far > 8) return;
    piece.state = 'worn';
    playSound('stomp');
    playSparks(this.scene, image, METAL_COLORS, 12, king.y + 8);
  }
}
