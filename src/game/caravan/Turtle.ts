import type * as Phaser from 'phaser';
import { CARAVAN, LEGS } from '@/content/maps/caravan';
import type { Point } from '@/core/movement/ellipse';
import { swingTip, turnToward } from '@/core/movement/swing';
import { playSparks } from '../combat/combatEffects';
import { caravanArt, DUST_COLORS } from './art';

const FACES = { calm: 0, blink: 1, eat: 2, hurt: 3 };
export type Face = keyof typeof FACES;

const STEP_MS = 2100;
const STRIDE = 15;
/** O pescoço nasce debaixo do casco. */
const TUCK = 26;
const MOUTH = 190;
const TURN = 2.1;
export const MAX_TURN = 0.56;
const BLINK = { everyMs: 3600, forMs: 160 };
/** A areia vai além do casco, para a câmera poder olhar adiante. */
const SAND_HEIGHT = 1460;
const HIDDEN = 0.52;

/** Vó Casca: patas, pescoço e casco por cima da areia que corre. */
export class Turtle {
  /** Pixels por segundo. Zero é parada. */
  speed = 0;
  private wanted = 0;
  private angle = 0;
  private stretch = 1;
  private stretchTo = 1;
  private time = 0;
  private mood: { face: Face; left: number } | undefined;
  private readonly sand: Phaser.GameObjects.TileSprite;
  private readonly legs: Phaser.GameObjects.Image[];
  private readonly head: Phaser.GameObjects.Sprite;

  constructor(private readonly scene: Phaser.Scene) {
    const { width, neck } = CARAVAN;
    this.sand = scene.add
      .tileSprite(0, 0, width, SAND_HEIGHT, caravanArt('sand'))
      .setOrigin(0)
      .setDepth(0);
    const { shell } = CARAVAN;
    scene.add
      .ellipse(shell.x + 10, shell.y + 54, shell.rx * 2 + 96, shell.ry * 2 + 90, 0x985649, 0.34)
      .setDepth(0.1);
    this.legs = LEGS.map(({ x, y, flip }) =>
      scene.add.image(x, y, caravanArt('leg')).setFlipX(flip).setDepth(0.3),
    );
    this.head = scene.add
      .sprite(neck.x, neck.y - TUCK, caravanArt('head'), FACES.calm)
      .setOrigin(0.5, 0)
      .setDepth(0.4);
    scene.add.image(0, 0, caravanArt('shell')).setOrigin(0).setDepth(0.5);
  }

  get mouth(): Point {
    const { neck } = CARAVAN;
    return swingTip({ x: neck.x, y: neck.y - TUCK }, MOUTH * this.stretch, this.angle);
  }

  /** Vira a cabeça: -1 para a esquerda da tela, 1 para a direita. */
  steer(side: number): void {
    this.wanted = -side * MAX_TURN;
  }

  feel(face: Face, ms: number): void {
    this.mood = { face, left: ms };
  }

  /** Encolhe a cabeça de susto, ou põe de volta para fora. */
  hide(isHiding: boolean): void {
    this.stretchTo = isHiding ? HIDDEN : 1;
  }

  update(deltaMs: number): void {
    const seconds = deltaMs / 1000;
    this.time += deltaMs * Math.min(1.5, this.speed / 60);
    this.sand.tilePositionY += this.speed * seconds;
    this.angle = turnToward(this.angle, this.wanted, TURN * seconds, MAX_TURN);
    this.stretch += (this.stretchTo - this.stretch) * Math.min(1, deltaMs / 180);
    const moving = Math.min(1, this.speed / 30);
    LEGS.forEach(({ x, y, beat }, i) => {
      const phase = ((this.time / STEP_MS + beat) % 1) * Math.PI * 2;
      const leg = this.legs[i];
      if (!leg) return;
      const before = leg.y;
      leg.setPosition(x, y + Math.sin(phase) * STRIDE * moving);
      leg.setScale(1 + Math.max(0, Math.cos(phase)) * 0.05 * moving);
      // Levanta poeira quando a pata termina de vir para trás.
      if (moving > 0.5 && before > y && leg.y <= y)
        playSparks(this.scene, { x, y: y + 56 }, DUST_COLORS, 12, 0.35);
    });
    const now = this.scene.time.now;
    const sway = Math.sin(this.time / 620) * 0.05 * moving;
    this.head
      .setRotation(this.angle + sway)
      .setScale(1, this.stretch * (1 + Math.sin(now / 900) * 0.012));
    this.showFace(deltaMs, now);
  }

  private showFace(deltaMs: number, now: number): void {
    if (this.mood) {
      this.mood.left -= deltaMs;
      this.head.setFrame(FACES[this.mood.face]);
      if (this.mood.left <= 0) this.mood = undefined;
      return;
    }
    this.head.setFrame(now % BLINK.everyMs < BLINK.forMs ? FACES.blink : FACES.calm);
  }
}
