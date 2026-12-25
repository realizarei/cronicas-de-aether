import * as Phaser from 'phaser';
import { runLines } from '@/content/dialogues/caravan';
import { CARAVAN } from '@/content/maps/caravan';
import { playSound } from '@/shared/audio/playSound';
import { codesFor } from '@/shared/stores/keysStore';
import { setTouchLayout } from '@/shared/stores/touchStore';
import { floatText, playSparks } from '../combat/combatEffects';
import { HeldKeys } from '../systems/HeldKeys';
import { caravanArt, MELON_COLORS } from './art';
import type { Turtle } from './Turtle';

export const MELONS = 15;
const SPEED = 118;
/** Quanto ela acelera a cada melancia. */
const EAGERNESS = 0.025;
/** Meia distância entre duas levas. */
const HALF_WAVE = 74;
const HURT_SPEED = 46;
const HURT_MS = 900;
const WAVE = { first: 700, every: 1250 };
const LANES = [-98, 0, 98];
const START_Y = CARAVAN.height + 30;
/** Aqui já está debaixo do casco. */
const END_Y = 700;
const BITE = 40;
const PRICK = 38;

interface Thing {
  kind: 'fruit' | 'thorns';
  image: Phaser.GameObjects.Image;
}

/** Guiar a cabeça da tartaruga: melancia na boca, espinho longe do nariz. */
export class MelonRun {
  eaten = 0;
  private things: Thing[] = [];
  private next = WAVE.first;
  private hurt = 0;
  private lastLane = 1;
  private readonly keys = new HeldKeys(window);

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly turtle: Turtle,
    private readonly front: number,
    private readonly onEnd: () => void,
  ) {
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.release());
    setTouchLayout('steer');
  }

  update(deltaMs: number): void {
    const side =
      Number(this.keys.has(...codesFor('right'))) - Number(this.keys.has(...codesFor('left')));
    this.turtle.steer(side);
    this.hurt = Math.max(0, this.hurt - deltaMs);
    this.turtle.speed = this.hurt ? HURT_SPEED : SPEED * (1 + this.eaten * EAGERNESS);
    this.next -= deltaMs * (this.turtle.speed / SPEED);
    if (this.next <= 0) this.spawn();
    const step = (this.turtle.speed * deltaMs) / 1000;
    this.things = this.things.filter((thing) => {
      thing.image.y -= step;
      return this.meet(thing);
    });
  }

  private release(): void {
    this.keys.destroy();
    setTouchLayout('hero');
  }

  /** Limpa a areia e solta a cabeça. */
  stop(): void {
    for (const { image } of this.things) image.destroy();
    this.things = [];
    this.release();
    this.turtle.steer(0);
  }

  /**
   * Uma melancia por leva, sempre em outra fileira. O espinho vem entre duas levas, na fileira
   * que sobra: só pega quem exagera na curva. Se ela fica no meio do caminho, não vem espinho.
   */
  private spawn(): void {
    const from = this.lastLane;
    const lane = (from + 1 + Math.floor(Math.random() * 2)) % LANES.length;
    this.next = WAVE.every;
    this.lastLane = lane;
    this.place('fruit', lane);
    if (!this.eaten) return;
    const spare = LANES.length - from - lane;
    if (spare !== 1) this.place('thorns', spare, HALF_WAVE);
    if (this.eaten > 4 && lane !== 1) this.place('thorns', 2 - lane);
  }

  private place(kind: Thing['kind'], lane: number, ahead = 0): void {
    const x = CARAVAN.neck.x + (LANES[lane] ?? 0);
    const image = this.scene.add.image(x, START_Y - ahead, caravanArt(kind)).setDepth(0.2);
    this.things.push({ kind, image });
  }

  /** Devolve falso quando a coisa saiu de cena. */
  private meet({ kind, image }: Thing): boolean {
    const { x, y } = this.turtle.mouth;
    const near = Math.hypot(image.x - x, image.y - y);
    if (kind === 'fruit' && near < BITE) {
      this.eat(image);
      return false;
    }
    if (kind === 'thorns' && near < PRICK && !this.hurt) {
      this.prick(x, y);
      image.destroy();
      return false;
    }
    if (image.y > END_Y) return true;
    image.destroy();
    return false;
  }

  private eat(image: Phaser.GameObjects.Image): void {
    this.eaten += 1;
    const { x, y } = image;
    image.destroy();
    this.turtle.feel('eat', 420);
    playSound('pop');
    playSparks(this.scene, { x, y }, MELON_COLORS, 16, this.front);
    floatText(this.scene, { x, y: y - 60 }, `${this.eaten}/${MELONS}`, '#ffe07a', true);
    if (this.eaten < MELONS) return;
    this.stop();
    this.onEnd();
  }

  private prick(x: number, y: number): void {
    this.hurt = HURT_MS;
    this.eaten = Math.max(0, this.eaten - 1);
    this.turtle.feel('hurt', HURT_MS);
    this.scene.cameras.main.shake(220, 0.006);
    playSound('hurt');
    const word = runLines.hurt[Math.floor(Math.random() * runLines.hurt.length)] ?? '';
    floatText(this.scene, { x, y: y - 60 }, word, '#ff8a7a', true);
  }
}
