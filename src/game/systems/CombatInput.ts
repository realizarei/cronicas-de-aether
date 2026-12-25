import * as Phaser from 'phaser';
import { nearestTarget, sureTargets } from '@/core/combat/autoAim';
import type { Point } from '@/core/movement/ellipse';
import { codesFor } from '@/shared/stores/keysStore';
import { settingsStore } from '@/shared/stores/settingsStore';
import { isTouch } from '@/shared/stores/touchStore';
import { type TouchPress, touchInput } from '@/shared/touchInput';
import { aimTexture } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { HeldKeys } from './HeldKeys';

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
  private readonly keys = new HeldKeys(window);
  private readonly cursor: Phaser.GameObjects.Image;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly options: AimOptions,
  ) {
    this.cursor = scene.add
      .image(0, 0, aimTexture)
      .setScrollFactor(0)
      .setDepth(Number.MAX_SAFE_INTEGER);
    scene.input.setDefaultCursor('none');
    // O que se apertou nos menus da pausa não vira golpe na volta.
    const forget = () => this.keys.forget();
    scene.events.on(Phaser.Scenes.Events.RESUME, forget);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.events.off(Phaser.Scenes.Events.RESUME, forget);
      this.keys.destroy();
      scene.input.setDefaultCursor('default');
    });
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
    return this.keys.has(...codesFor('attack'));
  }

  /** Segurando o golpe pesado, na tecla ou na tela. */
  isCharging(): boolean {
    if (isTouch()) return touchInput.charging;
    return this.keys.has(...codesFor('heavy'));
  }

  /** Ainda segurando o pulo. */
  isGliding(): boolean {
    return this.keys.has(...codesFor('jump')) || touchInput.gliding;
  }

  /** Consome os toques desde a última leitura. Leia também quando for ignorá-los. */
  presses(): Record<TouchPress, boolean> {
    const read = (press: TouchPress) => {
      // As duas leituras sempre acontecem, para nenhuma ficar guardada para depois.
      const tapped = touchInput.take(press);
      return this.keys.take(...codesFor(press)) || tapped;
    };
    return {
      roll: read('roll'),
      skill: read('skill'),
      star: read('star'),
      crave: read('crave'),
      jump: read('jump'),
      bond: read('bond'),
      forge: read('forge'),
      rewind: read('rewind'),
      mirror: read('mirror'),
      word: read('word'),
      supreme: read('supreme'),
    };
  }

  private ahead(direction: Point): Point {
    const { x, y } = this.options.origin();
    return { x: x + direction.x * REACH, y: y + direction.y * REACH };
  }
}
