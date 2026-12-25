import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { forDevice } from '@/core/text/forDevice';
import { playSound } from '@/shared/audio/playSound';
import { codesFor } from '@/shared/stores/keysStore';
import { isTouch, setTouchLayout } from '@/shared/stores/touchStore';
import { floatText } from '../combat/combatEffects';
import { HeldKeys } from '../systems/HeldKeys';
import { seaArt } from './art';

/** Quanto tempo aguentar até ela rir primeiro. */
const GOAL_MS = 11000;
/** Tolerância para começar a segurar, e para um dedo que escorrega. */
const START_MS = 2600;
const SLIP_MS = 260;
const HINT_MS = 1100;
const FACE = { still: 0, puff: 1, cross: 2, tongue: 3, laugh: 4 };
/** Quando ela faz cada careta. */
const FACES: readonly (readonly [number, number])[] = [
  [0, FACE.puff],
  [2800, FACE.cross],
  [4300, FACE.puff],
  [6000, FACE.tongue],
  [7800, FACE.puff],
  [9100, FACE.cross],
  [10100, FACE.tongue],
];
const BAR = { width: 128, height: 8 };

/** Prender a respiração com Maresia: segura a tecla, e quem soltar primeiro ri. */
export class BreathGame {
  private readonly keys = new HeldKeys(window);
  private readonly face: Phaser.GameObjects.Sprite;
  private readonly bar: Phaser.GameObjects.Graphics;
  private time = 0;
  private waited = 0;
  private slip = 0;
  private hint = 300;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly at: Point,
    front: number,
    private readonly onEnd: (won: boolean) => void,
  ) {
    this.face = scene.add
      .sprite(at.x, at.y, seaArt('maresia'), FACE.still)
      .setDepth(front + 1)
      .setScale(0.2)
      .setAlpha(0);
    scene.tweens.add({
      targets: this.face,
      scale: 1,
      alpha: 1,
      duration: 420,
      ease: 'Back.easeOut',
    });
    setTouchLayout('hold');
    this.bar = scene.add.graphics().setDepth(front + 2);
  }

  /** Devolve falso quando a brincadeira acabou. */
  update(deltaMs: number): boolean {
    const isHolding = this.keys.has('Space', ...codesFor('act'));
    if (!this.time && !isHolding) {
      this.waited += deltaMs;
      if (this.waited > START_MS * 3) return this.finish(false);
      this.hint -= deltaMs;
      if (this.hint <= 0) {
        this.hint = HINT_MS;
        floatText(
          this.scene,
          { x: this.at.x, y: this.at.y + 70 },
          forDevice('Segure {Espaço|a tela}!', isTouch()),
          '#ffe07a',
          true,
        );
      }
      this.draw();
      return true;
    }
    this.slip = isHolding ? 0 : this.slip + deltaMs;
    if (this.slip > SLIP_MS) return this.finish(false);
    this.time += deltaMs;
    const face = FACES.findLast(([from]) => this.time >= from)?.[1] ?? FACE.puff;
    if (Number(this.face.frame.name) !== face) {
      this.face.setFrame(face);
      if (face !== FACE.puff) {
        playSound('pop');
        this.scene.cameras.main.shake(380, 0.004);
        this.scene.tweens.add({
          targets: this.face,
          angle: { from: -9, to: 9 },
          duration: 110,
          yoyo: true,
          repeat: 3,
          onComplete: () => this.face.setAngle(0),
        });
      }
    }
    // Quanto mais tempo, mais difícil ficar sério.
    this.face.x = this.at.x + Math.sin(this.time / 26) * (this.time / GOAL_MS) * 2.4;
    this.draw();
    return this.time < GOAL_MS || this.finish(true);
  }

  laugh(): void {
    this.face.setFrame(FACE.laugh);
    this.scene.tweens.add({
      targets: this.face,
      y: this.at.y - 8,
      duration: 130,
      yoyo: true,
      repeat: 9,
      ease: 'Quad.easeOut',
    });
  }

  leave(): void {
    this.scene.tweens.add({
      targets: this.face,
      alpha: 0,
      scale: 0.3,
      duration: 380,
      onComplete: () => this.face.destroy(),
    });
  }

  release(): void {
    this.keys.destroy();
    setTouchLayout('hero');
  }

  private finish(won: boolean): false {
    this.bar.destroy();
    this.release();
    this.onEnd(won);
    return false;
  }

  private draw(): void {
    const { x, y } = { x: this.at.x - BAR.width / 2, y: this.at.y + 78 };
    const share = Math.min(1, this.time / GOAL_MS);
    this.bar
      .clear()
      .fillStyle(0x120d30, 0.9)
      .fillRect(x - 2, y - 2, BAR.width + 4, BAR.height + 4)
      .fillStyle(0x274f86)
      .fillRect(x, y, BAR.width, BAR.height)
      .fillStyle(0x7be8dc)
      .fillRect(x, y, Math.round(BAR.width * share), BAR.height)
      .fillStyle(0xffffff, 0.7)
      .fillRect(x, y, Math.round(BAR.width * share), 2);
  }
}
