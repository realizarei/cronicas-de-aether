import type * as Phaser from 'phaser';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { progressStore } from '@/shared/stores/progressStore';
import { floatText, playSparks } from '../combat/combatEffects';
import { addGlow } from '../effects/light';
import { brasaArt, HOUND_FRAME, LAVA_COLORS } from './art';

const FRAMES = {
  run: [0, 1, 2, 3, 4, 5, 6, 7],
  sit: [8, 9],
  bow: [10, 11],
  growl: [12, 13],
  lie: [14],
  bite: [15],
  stand: [16, 17],
};
export type HoundPose = keyof typeof FRAMES;
/** Ele sai quando o herói passa de `go` e só para em `stop`: a folga evita o senta e levanta. */
const LEASH = { stop: 40, go: 66, lost: 280 };
const PACE = 132;
/** Por segundo, quanto da distância ele tira: perto acompanha o passo, longe dispara. */
const CATCH_UP = 1.45;
/** Quanto chão ele cobre em uma passada inteira. */
const STRIDE = 52;
/** Quanto tempo parado até resolver sentar. */
const SIT_AFTER = 900;
/** Distância entre as pegadas do herói que ele segue. */
const PRINT = 8;
/** De quanto em quanto tempo ele resolve deitar no meio do caminho. */
const NAP = { every: 38000, lasts: 9000 };

const hasHound = () =>
  ['dog', 'bells', 'ordered', 'met', 'defeated', 'told'].includes(progressStore.getState().brasa);

/** Carvão, o cão de pedra e brasa: anda junto, abana o rabo e deita onde não deve. */
export class Hound {
  readonly sprite: Phaser.GameObjects.Sprite;
  private readonly glow: Phaser.GameObjects.Image;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private pose: HoundPose = 'sit';
  private time = 0;
  private napIn = NAP.every;
  private napping = 0;
  private busy = false;
  private running = false;
  private still = 0;
  private travelled = 0;
  private last: Point;
  /** Por onde o herói passou: o Carvão segue o rastro, sem cortar por dentro das paredes. */
  private trail: Point[] = [];

  static preload(scene: Phaser.Scene): void {
    scene.load.spritesheet(brasaArt('hound'), 'assets/brasa/hound.png', HOUND_FRAME);
    scene.load.image(brasaArt('bone'), 'assets/brasa/bone.png');
  }

  /** Nada, enquanto ele ainda espera na porta da forja. */
  static join(scene: Phaser.Scene, hero: Point): Hound | undefined {
    return hasHound() ? new Hound(scene, { x: hero.x + 34, y: hero.y + 4 }) : undefined;
  }

  constructor(
    private readonly scene: Phaser.Scene,
    at: Point,
  ) {
    this.last = { x: at.x, y: at.y };
    this.shadow = scene.add.ellipse(at.x, at.y, 44, 12, 0x0c0814, 0.35).setDepth(1);
    this.sprite = scene.add
      .sprite(at.x, at.y, brasaArt('hound'), FRAMES.sit[0])
      .setOrigin(0.5, 0.94);
    this.glow = addGlow(scene, at.x, at.y, {
      radius: 34,
      alpha: 0.3,
      depth: at.y,
      color: 0xff8a3c,
    });
    this.place();
  }

  get x(): number {
    return this.sprite.x;
  }

  get y(): number {
    return this.sprite.y;
  }

  get isNapping(): boolean {
    return this.napping > 0;
  }

  /** Uma cena manda nele. */
  act(pose: HoundPose | null, lookAt?: Point): void {
    this.busy = pose !== null;
    this.running = false;
    this.still = 0;
    this.trail = [];
    if (pose) this.pose = pose;
    if (lookAt) this.face(lookAt.x - this.x, 4);
    this.place();
  }

  settleAt({ x, y }: Point): void {
    this.sprite.setPosition(x, y);
    this.trail = [];
    this.place();
  }

  /** Só a respiração, para as cenas. */
  breathe(deltaMs: number): void {
    this.time += deltaMs;
    // Numa conversa ele para também, em vez de correr no lugar.
    if (!this.busy && this.pose === 'run') this.pose = 'stand';
    this.place();
  }

  runTo(to: Point, speed = PACE * 1.7): Promise<void> {
    this.busy = true;
    this.pose = 'run';
    this.sprite.setFlipX(to.x < this.x);
    const far = Math.hypot(to.x - this.x, to.y - this.y);
    return new Promise((resolve) => {
      this.scene.tweens.add({
        targets: this.sprite,
        x: to.x,
        y: to.y,
        duration: (far / speed) * 1000,
        onUpdate: () => this.place(),
        onComplete: () => {
          this.pose = 'stand';
          this.place();
          resolve();
        },
      });
    });
  }

  update(deltaMs: number, hero: Point, growlAt?: Point): void {
    this.time += deltaMs;
    if (this.busy) {
      this.place();
      return;
    }
    const far = Math.hypot(hero.x - this.x, hero.y - this.y);
    if (far > LEASH.lost) {
      this.napping = 0;
      this.settleAt({ x: hero.x + 34, y: hero.y + 4 });
    }
    this.follow(hero);
    this.rest(deltaMs, far);
    const foe = growlAt && Math.hypot(growlAt.x - this.x, growlAt.y - this.y) < 74;
    if (this.napping) this.pose = 'lie';
    else if (this.running) {
      this.pose = 'run';
      this.chase(deltaMs, hero);
    } else if (foe) {
      this.pose = 'growl';
      this.face(growlAt.x - this.x);
    } else this.pose = this.still < SIT_AFTER ? 'stand' : 'sit';
    this.place();
  }

  /** Guarda as pegadas do herói e decide se é hora de sair ou de parar. */
  private follow(hero: Point): void {
    const print = this.trail.at(-1);
    if (!print || Math.hypot(hero.x - print.x, hero.y - print.y) > PRINT)
      this.trail.push({ x: hero.x, y: hero.y });
    const far = Math.hypot(hero.x - this.x, hero.y - this.y);
    if (far > LEASH.go) this.running = true;
    else if (far < LEASH.stop) {
      this.running = false;
      this.trail = [];
    }
  }

  /** Só cochila com o herói parado por perto, e acorda se ele for embora. */
  private rest(deltaMs: number, far: number): void {
    this.still = this.running ? 0 : this.still + deltaMs;
    this.napIn -= deltaMs;
    this.napping = far > 120 ? 0 : Math.max(0, this.napping - deltaMs);
    // No meio de uma luta, nem ele dorme.
    if (bossStore.getState().name !== null) this.napping = 0;
    else if (this.napIn <= 0 && this.still >= SIT_AFTER) this.lieDown();
  }

  private lieDown(): void {
    this.napIn = NAP.every;
    this.napping = NAP.lasts;
  }

  /** Corre de pegada em pegada, mais rápido quanto mais ficou para trás. */
  private chase(deltaMs: number, hero: Point): void {
    const behind = Math.hypot(hero.x - this.x, hero.y - this.y) + this.trail.length;
    let step = (Math.min(PACE * 2, behind * CATCH_UP) * deltaMs) / 1000;
    const from = this.x;
    let { x, y } = this.sprite;
    while (step > 0 && this.trail[0]) {
      const [dx, dy] = [this.trail[0].x - x, this.trail[0].y - y];
      const gap = Math.hypot(dx, dy);
      const part = gap > step ? step / gap : 1;
      x += dx * part;
      y += dy * part;
      step -= gap;
      if (part === 1) this.trail.shift();
    }
    this.sprite.setPosition(x, y);
    // Olha para onde o herói está; andando reto para cima ou para baixo, não vira.
    if (Math.abs(x - from) > 0.01) this.face(hero.x - x);
  }

  private face(dx: number, slack = 14): void {
    if (Math.abs(dx) > slack) this.sprite.setFlipX(dx < 0);
  }

  async pet(): Promise<void> {
    this.napping = 0;
    this.act('sit');
    playSound('heal');
    for (let i = 0; i < 4; i++) {
      floatText(
        this.scene,
        { x: this.x + (i % 2 ? 10 : -10), y: this.y - 48 },
        '♥',
        '#ff8a7a',
        true,
      );
      playSparks(this.scene, { x: this.x - 20, y: this.y - 22 }, LAVA_COLORS, 6, this.y + 4);
      await this.wait(260);
    }
    this.act(null);
  }

  /** Vai, busca e volta com cara de quem fez uma coisa enorme. */
  async fetch(hero: Point, resolve: (point: Point) => Point): Promise<void> {
    this.napping = 0;
    this.act('bow', hero);
    const side = this.sprite.flipX ? -1 : 1;
    const to = resolve({ x: hero.x + side * 120, y: hero.y + 22 });
    const bone = this.scene.add.image(hero.x, hero.y - 24, brasaArt('bone')).setDepth(to.y + 1);
    this.scene.tweens.add({ targets: bone, x: to.x, y: to.y - 4, angle: 720, duration: 620 });
    playSound('roll');
    await this.wait(420);
    await this.runTo(to);
    bone.setVisible(false);
    playSound('pop');
    await this.runTo({ x: hero.x + side * 34, y: hero.y + 4 });
    bone.destroy();
    this.act('bow', hero);
    await this.wait(500);
    this.act(null);
  }

  destroy(): void {
    for (const part of [this.sprite, this.glow, this.shadow]) part.destroy();
  }

  private wait(ms: number): Promise<void> {
    return new Promise((done) => this.scene.time.delayedCall(ms, done));
  }

  private place(): void {
    const frames = FRAMES[this.pose];
    const { x, y } = this.sprite;
    const moved = Math.hypot(x - this.last.x, y - this.last.y);
    this.last = { x, y };
    // Na corrida, quem manda nas patas é o chão percorrido: assim ele não patina.
    if (moved < STRIDE) this.travelled += moved;
    const beat =
      this.pose === 'run'
        ? (this.travelled / STRIDE) * frames.length
        : this.time / (this.pose === 'stand' ? 320 : this.pose === 'growl' ? 200 : 130);
    this.sprite.setFrame(frames[Math.floor(beat) % frames.length] ?? 0).setDepth(y);
    this.shadow.setPosition(x, y - 1);
    this.glow.setPosition(x, y - 22).setDepth(y - 1);
  }
}
