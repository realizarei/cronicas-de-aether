import * as Phaser from 'phaser';
import { nearestTarget, sureTargets } from '@/core/combat/autoAim';
import type { Point } from '@/core/movement/ellipse';
import { settingsStore } from '@/shared/stores/settingsStore';
import { isTouch } from '@/shared/stores/touchStore';
import { type TouchPress, touchInput } from '@/shared/touchInput';
import { aimTexture } from '../combat/combatEffects';
import type { Target } from '../combat/target';

/** Até onde a mira automática enxerga: pouco menos que meia tela. */
const AUTO_AIM_RANGE = 215;
/** Distância do ponto mirado quando não há alvo. */
const REACH = 90;

interface AimOptions {
  origin: () => Point;
  /** Última direção em que o personagem andou. */
  heading: () => Point;
  targets: () => readonly Target[];
}

/** Mira, ataque, rolamento e habilidades, pelo mouse e teclado ou pelos botões da tela. */
export class CombatInput {
  private readonly roll: Phaser.Input.Keyboard.Key;
  private readonly skill: Phaser.Input.Keyboard.Key;
  private readonly star: Phaser.Input.Keyboard.Key;
  private readonly crave: Phaser.Input.Keyboard.Key;
  private readonly jump: Phaser.Input.Keyboard.Key;
  private readonly bond: Phaser.Input.Keyboard.Key;
  private readonly forge: Phaser.Input.Keyboard.Key;
  private readonly rewind: Phaser.Input.Keyboard.Key;
  private readonly mirror: Phaser.Input.Keyboard.Key;
  private readonly word: Phaser.Input.Keyboard.Key;
  private readonly supreme: Phaser.Input.Keyboard.Key;
  private readonly cursor: Phaser.GameObjects.Image;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly options: AimOptions,
  ) {
    const keyboard = scene.input.keyboard;
    if (!keyboard) throw new Error('Teclado indisponível');
    const { SPACE, Q, R, F, C, T, G, Z, X, V, B } = Phaser.Input.Keyboard.KeyCodes;
    this.roll = keyboard.addKey(SPACE, false);
    this.skill = keyboard.addKey(Q, false);
    this.star = keyboard.addKey(R, false);
    this.crave = keyboard.addKey(F, false);
    this.jump = keyboard.addKey(C, false);
    this.bond = keyboard.addKey(T, false);
    this.forge = keyboard.addKey(G, false);
    this.rewind = keyboard.addKey(Z, false);
    this.mirror = keyboard.addKey(X, false);
    this.word = keyboard.addKey(V, false);
    this.supreme = keyboard.addKey(B, false);
    this.cursor = scene.add
      .image(0, 0, aimTexture)
      .setScrollFactor(0)
      .setDepth(Number.MAX_SAFE_INTEGER);
    scene.input.setDefaultCursor('none');
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.input.setDefaultCursor('default'));
  }

  update(): void {
    const { x, y } = this.scene.input.activePointer;
    this.cursor.setPosition(Math.round(x), Math.round(y)).setVisible(!isTouch());
  }

  /** Ponto do mundo sob o cursor. No toque, o arrasto, o alvo mais próximo ou a frente. */
  aim(): Point {
    if (isTouch()) {
      if (touchInput.aim) return this.ahead(touchInput.aim);
      return this.nearest() ?? this.ahead(this.options.heading());
    }
    if (settingsStore.getState().autoAim) {
      const target = this.nearest();
      if (target) return target;
    }
    const { x, y } = this.scene.input.activePointer;
    return this.scene.cameras.main.getWorldPoint(x, y);
  }

  private nearest(): Point | null {
    const { origin, targets } = this.options;
    return nearestTarget(origin(), sureTargets(targets()), AUTO_AIM_RANGE);
  }

  /** Para onde rolar parado: no toque não é a mira, que levaria direto ao inimigo. */
  rollAim(): Point {
    if (isTouch() || settingsStore.getState().autoAim) return this.ahead(this.options.heading());
    return this.aim();
  }

  /** Cliques que começaram na interface não atacam. */
  isAttacking(): boolean {
    if (isTouch()) return touchInput.attacking;
    const pointer = this.scene.input.activePointer;
    return pointer.leftButtonDown() && pointer.downElement === this.scene.game.canvas;
  }

  /** Segurando o botão direito, ou o do golpe pesado na tela. */
  isCharging(): boolean {
    if (isTouch()) return touchInput.charging;
    const pointer = this.scene.input.activePointer;
    return pointer.rightButtonDown() && pointer.downElement === this.scene.game.canvas;
  }

  /** Ainda segurando o pulo. */
  isGliding(): boolean {
    return this.jump.isDown || touchInput.gliding;
  }

  /** Consome os toques desde a última leitura. Leia também quando for ignorá-los. */
  presses(): {
    roll: boolean;
    skill: boolean;
    star: boolean;
    crave: boolean;
    jump: boolean;
    bond: boolean;
    forge: boolean;
    rewind: boolean;
    mirror: boolean;
    word: boolean;
    supreme: boolean;
  } {
    const { JustDown } = Phaser.Input.Keyboard;
    // As duas leituras sempre acontecem, para nenhuma ficar guardada para depois.
    const read = (key: Phaser.Input.Keyboard.Key, press: TouchPress) => {
      const tapped = touchInput.take(press);
      return JustDown(key) || tapped;
    };
    return {
      roll: read(this.roll, 'roll'),
      skill: read(this.skill, 'skill'),
      star: read(this.star, 'star'),
      crave: read(this.crave, 'crave'),
      jump: read(this.jump, 'jump'),
      bond: read(this.bond, 'bond'),
      forge: read(this.forge, 'forge'),
      rewind: read(this.rewind, 'rewind'),
      mirror: read(this.mirror, 'mirror'),
      word: read(this.word, 'word'),
      supreme: read(this.supreme, 'supreme'),
    };
  }

  private ahead(direction: Point): Point {
    const { x, y } = this.options.origin();
    return { x: x + direction.x * REACH, y: y + direction.y * REACH };
  }
}
