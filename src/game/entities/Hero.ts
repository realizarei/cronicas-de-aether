import * as Phaser from 'phaser';
import type { Action } from '@/art/characters/poses.mjs';
import {
  clampToUnit,
  DIRECTIONS,
  type Direction,
  directionFromVector,
  turnToward,
} from '@/core/movement/direction';
import { ensurePainted } from './bodyPainter';
import { bodyAnimation, bodyFrame, createBodyAnimations, isFighter } from './characterBody';

const SOUL = 'soul';
const SOUL_FRAME = 32;
export const SOUL_BODY = SOUL;
const SPEED = 78;
/** Tempo em cada direção do meio ao virar. */
const TURN_MS = 32;
/** Quanto dura o joelho dobrado depois de cair. */
const LAND_MS = 110;
/** Quadros do pulo, em ordem: agachar, subir, no alto, descer, pousar. */
const AIR = { rise: 1, top: 2, fall: 3, land: 4 };

/** O jogador: começa como alma sem forma e depois assume o corpo que escolher. */
export class Hero extends Phaser.GameObjects.Sprite {
  /** Multiplicador da velocidade, para bênçãos e afins. */
  speedFactor = 1;
  private facing: Direction = 'down';
  private bodyName = SOUL;
  /** Para onde o corpo aparece virado agora, a caminho de `facing`. */
  private shown: Direction = 'down';
  private turnIn = 0;
  /** Enquanto golpeia, andar não vira o corpo nem troca a animação. */
  private striking = false;
  /** Pousando: o joelho dobra por um instante, e andar já interrompe. */
  private landing = 0;
  private isFlying = false;
  private isBracing = false;
  private canFight = false;

  static preload(scene: Phaser.Scene): void {
    if (scene.textures.exists(SOUL)) return;
    scene.load.spritesheet(SOUL, 'assets/sprites/soul.png', {
      frameWidth: SOUL_FRAME,
      frameHeight: SOUL_FRAME,
    });
  }

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, SOUL);
    createBodyAnimations(scene, SOUL);
    this.setOrigin(0.5, 1);
    scene.add.existing(this);
    this.face('down');
    this.on(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
      this.striking = false;
    });
  }

  /** Sobe o desenho sem tirar o pé do lugar: a posição continua sendo a do chão. */
  set lift(height: number) {
    this.setOrigin(0.5, 1 + Math.round(height) / this.height);
  }

  /** Fica parado olhando para a direção. */
  face(direction: Direction): void {
    this.settle();
    this.facing = direction;
    this.shown = direction;
    this.animate('idle');
  }

  /** Golpeia para a direção, durando `ms`. `blow` é qual golpe da sequência, de 1 a 3. */
  strike(direction: Direction, ms: number, blow = 1): void {
    this.act((['blow1', 'blow2', 'blow3'] as const)[blow - 1] ?? 'blow1', direction, ms);
  }

  /** Uma cambalhota para a direção, interrompendo o golpe. */
  dash(direction: Direction, ms = 260): void {
    this.act('roll', direction, ms);
  }

  /** Leva um golpe: o corpo cai para trás e volta. */
  flinch(): void {
    if (!this.isFlying) this.act('hurt', this.facing, 200);
  }

  /** Arma puxada para trás, juntando força. */
  brace(direction: Direction): void {
    if (!this.canFight || this.striking || this.isFlying) return;
    this.facing = direction;
    this.shown = direction;
    this.landing = 0;
    this.isBracing = true;
    this.show('charge');
  }

  /** Soltou a força, com ou sem golpe. */
  relax(): void {
    this.isBracing = false;
  }

  /** No ar. `share` vai de 0, na saída, a 1, na chegada. */
  soar(share: number): void {
    this.striking = false;
    this.isFlying = true;
    if (!this.canFight) return;
    this.hold(share < 0.34 ? AIR.rise : share < 0.62 ? AIR.top : AIR.fall);
  }

  /** Caindo com a arma na frente. */
  plunge(): void {
    this.striking = false;
    this.isFlying = true;
    if (this.canFight) this.hold(2, 'blow3');
  }

  /** O fim do pulo, ou da queda com a arma na frente. */
  touchDown(isSlam = false): void {
    this.isFlying = false;
    this.landing = isSlam ? LAND_MS * 2 : LAND_MS;
    if (this.canFight) this.hold(isSlam ? 3 : AIR.land, isSlam ? 'blow3' : 'jump');
  }

  private act(action: Action, direction: Direction, ms: number): void {
    this.settle();
    this.facing = direction;
    this.shown = direction;
    if (!this.canFight) {
      this.animate(action === 'roll' ? 'move' : 'idle');
      return;
    }
    this.striking = true;
    ensurePainted(this.bodyName, action, DIRECTIONS.indexOf(direction));
    this.anims.timeScale = 1;
    this.play({ key: bodyAnimation(this.bodyName, action, direction), duration: ms });
  }

  /** Larga o que estava fazendo. */
  private settle(): void {
    this.striking = false;
    this.isFlying = false;
    this.isBracing = false;
    this.landing = 0;
  }

  private hold(index: number, action: Action = 'jump'): void {
    ensurePainted(this.bodyName, action, DIRECTIONS.indexOf(this.facing));
    this.shown = this.facing;
    this.anims.stop();
    this.setFrame(bodyFrame(action, this.facing, index));
  }

  move(inputX: number, inputY: number, deltaMs: number): void {
    const direction = directionFromVector(inputX, inputY);
    if (direction && direction !== this.facing && !this.striking && !this.isBracing) {
      this.facing = direction;
      // Alinhar ao pixel faz os dois eixos da diagonal andarem juntos, sem tremor.
      this.setPosition(Math.round(this.x), Math.round(this.y));
    }
    const velocity = clampToUnit(inputX, inputY);
    const step = (SPEED * this.speedFactor * deltaMs) / 1000;
    this.x += velocity.x * step;
    this.y += velocity.y * step;
    this.landing = Math.max(0, this.landing - deltaMs);
    if (this.striking || this.isFlying || this.isBracing || (this.landing > 0 && !direction))
      return;
    this.turn(deltaMs);
    this.animate(direction ? 'move' : 'idle');
  }

  /** O corpo passa pelas direções do meio até chegar para onde anda. */
  private turn(deltaMs: number): void {
    this.turnIn -= deltaMs;
    if (this.shown === this.facing || this.turnIn > 0) return;
    this.shown = turnToward(this.shown, this.facing);
    this.turnIn = TURN_MS;
  }

  /** Anda sozinho até o ponto, durante uma cena. */
  walkTo(x: number, y: number): Promise<void> {
    this.settle();
    this.facing = directionFromVector(x - this.x, y - this.y) ?? this.facing;
    this.shown = this.facing;
    this.animate('move');
    const distance = Phaser.Math.Distance.Between(this.x, this.y, x, y);
    return new Promise((resolve) => {
      this.scene.tweens.add({
        targets: this,
        x,
        y,
        duration: (distance / SPEED) * 800,
        onComplete: () => {
          this.face('down');
          resolve();
        },
      });
    });
  }

  /** Assume um corpo já carregado. */
  wearBody(name: string): void {
    createBodyAnimations(this.scene, name);
    this.bodyName = name;
    this.canFight = isFighter(this.scene, name);
    this.face(this.facing);
  }

  private animate(name: 'idle' | 'move'): void {
    // Depressa, o passo acompanha: o pé não escorrega no chão.
    this.show(name, name === 'move' ? Math.max(0.6, Math.min(1.8, this.speedFactor)) : 1);
  }

  private show(action: Action, timeScale = 1): void {
    const key = bodyAnimation(this.bodyName, action, this.shown);
    const { currentAnim, currentFrame } = this.anims;
    this.anims.timeScale = timeScale;
    if (currentAnim?.key === key && this.anims.isPlaying) return;
    ensurePainted(this.bodyName, action, DIRECTIONS.indexOf(this.shown));
    // Virar no meio do passo continua o mesmo passo.
    const isSame = currentAnim?.key.startsWith(`${this.bodyName}-${action}-`);
    this.play({ key, startFrame: isSame && currentFrame ? currentFrame.index - 1 : 0 });
  }
}
