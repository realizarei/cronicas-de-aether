import type * as Phaser from 'phaser';
import { classCombat } from '@/content/combat';
import type { Hit } from '@/core/combat/types';
import { type Ellipse, keepInside, type Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { floatText, playSlash, playSparks, SQUASH } from '../combat/combatEffects';
import type { Shots } from '../combat/Shots';
import type { Target } from '../combat/target';
import { addGlow, GOLD } from '../effects/light';
import { headingTo, isInLane, warnLane } from '../effects/warnings';
import type { Hero } from '../entities/Hero';
import { CHEST, STALKER } from '../forest/Stalker';
import type { HeroController } from '../systems/HeroController';

/** Quadros de devourer.png. */
const WALK = 20;
const FACE = 23;
const TILT = [24, 25, 26, 27];
const BREATHE = [28, 29, 30, 31];
const GRAB = [32, 33, 34, 35];
const BOW = [36, 37, 38, 39];
const PACE = 40;
const AIM_MS = 720;
/** O segundo golpe vem logo atrás do primeiro: quem rolou acabou de gastar a rolada. */
const AGAIN_MS = 400;
const LOCK_MS = 170;
const REACH = 46;
const DARK = [0x08060d, 0x1f1a30, 0x35304c];
/** Golpes até ele cansar de esperar e a escuridão tomar tudo. */
const PATIENCE = 7;
const ENGULF_MS = 1900;

/** O golpe da classe de quem ele era: o aviso, o alcance e o tamanho. */
const COPY = { warnMs: 760, lockMs: 220, dashMs: 170, long: 190, half: 20, share: 0.24 };

type State = 'walk' | 'aim' | 'slam' | 'copy' | 'dash' | 'engulf' | 'still';

/** Um personagem abandonado: o corpo e a classe de quem ficou com a Estrela. */
export interface Guise {
  texture: string;
  job: keyof typeof classCombat;
}

interface World {
  scene: Phaser.Scene;
  hero: Hero;
  target: HeroController;
  floor: Ellipse;
  onBroken: () => void;
  /** Quem ficou com a Estrela num jogo anterior: a sombra tem o corpo dele. */
  wears?: Guise;
  shots?: Shots;
}

/** O Devorador de verdade. Nada o machuca, e ninguém ganha dele aqui. */
export class Devourer implements Target {
  readonly radius = 30;
  readonly alive = true;
  readonly position: { x: number; y: number };
  private readonly body: Phaser.GameObjects.Image;
  private readonly marks: Phaser.GameObjects.Graphics;
  private guise: Phaser.GameObjects.Sprite | undefined;
  private lights: { image: Phaser.GameObjects.Image; at: readonly [number, number] }[];
  private state: State = 'still';
  private timer = 0;
  private time = 0;
  private blows = 0;
  private isSecond = false;
  private hasCopied = false;
  private heading: Point = { x: 0, y: 1 };
  private origin: Point = { x: 0, y: 0 };
  private mark: Point = { x: 0, y: 0 };

  constructor(
    private readonly world: World,
    at: Point,
  ) {
    const { scene } = world;
    this.position = { ...at };
    this.marks = scene.add.graphics().setDepth(2);
    this.body = scene.add
      .image(at.x, at.y, STALKER.key, FACE)
      .setOrigin(0.5, 1)
      .setDepth(at.y)
      .setAlpha(0);
    this.lights = CHEST.map((spot) => ({
      at: spot,
      image: addGlow(scene, at.x, at.y, { radius: 9, alpha: 0, depth: at.y + 1, color: GOLD }),
    }));
    if (world.wears) {
      this.guise = scene.add
        .sprite(at.x, at.y, world.wears.texture, 0)
        .setOrigin(0.5, 1)
        .setScale(3)
        .setTint(0x9a8ec8)
        .setAlpha(0);
    }
    this.place();
  }

  get center(): Point {
    return { x: this.position.x, y: this.position.y - 40 };
  }

  /** Surge onde já estava, sem um som. */
  appear(ms: number): void {
    const { scene } = this.world;
    scene.tweens.add({ targets: this.body, alpha: 1, duration: ms });
    for (const { image } of this.lights)
      scene.tweens.add({ targets: image, alpha: 0.9, duration: ms, delay: ms * 0.6 });
  }

  attackHero(): void {
    this.enter('walk', 900);
  }

  hurt({ critical }: Hit): void {
    const { scene } = this.world;
    const { x, y } = this.center;
    floatText(scene, { x: x + (Math.random() - 0.5) * 24, y: y - 40 }, '0', '#8a84a8', critical);
    playSparks(scene, { x, y: y - 20 }, DARK, 10, this.position.y + 2);
  }

  update(deltaMs: number): void {
    this.time += deltaMs;
    this.timer -= deltaMs;
    this.marks.clear();
    if (this.state === 'walk') this.walk(deltaMs);
    else if (this.state === 'aim') this.aim();
    else if (this.state === 'slam') this.slam();
    else if (this.state === 'copy') this.copy();
    else if (this.state === 'dash') this.dash();
    else if (this.state === 'engulf') this.engulf();
    this.place();
  }

  /** Respira parado, no meio das cenas. */
  breathe(deltaMs: number): void {
    this.time += deltaMs;
    // Nas poses paradas, a mão que treme não pode ser puxada de volta.
    if (this.state === 'still' && Number(this.body.frame.name) !== FACE) return;
    this.place();
  }

  private enter(state: State, ms: number): void {
    this.state = state;
    this.timer = ms;
  }

  private walk(deltaMs: number): void {
    const { hero } = this.world;
    const [dx, dy] = [hero.x - this.position.x, hero.y - 14 - this.position.y];
    const long = Math.max(1, Math.hypot(dx, dy));
    const step = (PACE * deltaMs) / 1000;
    if (long > 40) {
      this.position.x += (dx / long) * step;
      this.position.y += (dy / long) * step;
    }
    this.body.setFlipX(dx > 0).setFrame(Math.floor(this.time / 95) % WALK);
    if (Math.floor(this.time / 950) !== Math.floor((this.time - deltaMs) / 950)) {
      this.world.scene.cameras.main.shake(150, 0.004);
      playSound('sink');
    }
    if (this.timer > 0) return;
    if (this.blows >= PATIENCE) {
      this.enter('engulf', ENGULF_MS);
      return;
    }
    this.isSecond = false;
    // Quem ele era ainda sabe lutar: um golpe da classe, depois um da escuridão.
    if (this.world.wears && !this.hasCopied) {
      this.hasCopied = true;
      this.body.setFrame(BREATHE[0] ?? FACE);
      this.enter('copy', COPY.warnMs);
      return;
    }
    this.hasCopied = false;
    this.startAim(AIM_MS);
  }

  private get attack() {
    return classCombat[this.world.wears?.job ?? 'guerreiro'].attack;
  }

  private copy(): void {
    const { hero, shots, target, wears } = this.world;
    const { attack } = this;
    if (this.timer > COPY.lockMs) this.heading = headingTo(this.position, hero);
    const share = 1 - Math.max(0, this.timer) / COPY.warnMs;
    const angle = Math.atan2(this.heading.y, this.heading.x);
    const turns = attack.kind === 'shot' ? [-0.3, 0, 0.3] : [0];
    for (const turn of turns)
      warnLane(
        this.marks,
        this.position,
        { x: Math.cos(angle + turn), y: Math.sin(angle + turn) },
        { long: COPY.long, half: attack.kind === 'shot' ? 9 : COPY.half },
        share,
      );
    if (this.timer > 0 || !wears) return;
    if (attack.kind !== 'shot') {
      this.origin = { ...this.position };
      playSound('glide');
      this.enter('dash', COPY.dashMs);
      return;
    }
    playSound('shoot');
    for (const turn of turns)
      shots?.fire(
        { ...attack.shot, speed: 220, range: 320, homing: false },
        { x: this.position.x, y: this.position.y - 14 },
        angle + turn,
        () => [target],
        (_, from) => {
          if (this.state !== 'still' && target.crush(COPY.share, from)) this.finish();
        },
        1.6,
      );
    this.enter('walk', 1300);
  }

  /** De perto, ele atravessa a faixa inteira com a arma na frente. */
  private dash(): void {
    const { hero, floor, scene, target, wears } = this.world;
    const share = 1 - Math.max(0, this.timer) / COPY.dashMs;
    const far = COPY.long * share;
    const to = {
      x: this.origin.x + this.heading.x * far,
      y: this.origin.y + this.heading.y * far,
    };
    Object.assign(this.position, keepInside(to, floor));
    if (this.timer > 0) return;
    const angle = Math.atan2(this.heading.y, this.heading.x);
    playSlash(scene, wears?.job ?? 'guerreiro', this.center, angle, this.position.y + 2, true, 2.6);
    scene.cameras.main.shake(180, 0.007);
    const isHit = isInLane(hero, this.origin, this.heading, { long: COPY.long, half: COPY.half });
    if (isHit && target.crush(COPY.share, this.position)) {
      this.finish();
      return;
    }
    this.enter('walk', 1300);
  }

  private startAim(ms: number): void {
    const { hero } = this.world;
    this.mark = { x: hero.x, y: hero.y };
    this.body.setFrame(BREATHE[0] ?? FACE);
    this.enter('aim', ms);
  }

  private aim(): void {
    const { hero, floor } = this.world;
    const isLocked = this.timer <= LOCK_MS;
    if (!isLocked) this.mark = keepInside({ x: hero.x, y: hero.y }, floor);
    this.shade(this.mark, REACH, isLocked ? 0.85 : 0.5);
    if (this.timer <= 0) this.enter('slam', 210);
  }

  private slam(): void {
    const share = 1 - Math.max(0, this.timer) / 210;
    this.body.setFrame(GRAB[Math.min(3, Math.floor(share * 4))] ?? FACE);
    // O corpo inteiro se lança até onde ele mirou.
    this.position.x += (this.mark.x - this.position.x) * share * 0.5;
    this.position.y += (this.mark.y - 8 - this.position.y) * share * 0.5;
    this.shade(this.mark, REACH, 0.9);
    if (this.timer > 0) return;
    const { scene, hero, target } = this.world;
    this.blows += 1;
    playSound('stomp');
    scene.cameras.main.shake(320, 0.013);
    playSparks(scene, this.mark, DARK, 34, this.mark.y + 20);
    const isHit =
      Math.hypot(hero.x - this.mark.x, (hero.y - this.mark.y) / SQUASH) < REACH &&
      target.crush(0.36, this.mark);
    if (isHit) {
      this.finish();
      return;
    }
    if (!this.isSecond) {
      this.isSecond = true;
      this.startAim(AGAIN_MS);
    } else this.enter('walk', 1000);
  }

  /** Acabou a paciência. Não existe lugar para onde rolar. */
  private engulf(): void {
    const share = 1 - Math.max(0, this.timer) / ENGULF_MS;
    this.body.setFrame(BREATHE[Math.floor(this.time / 160) % 4] ?? FACE);
    this.shade(this.position, 40 + share ** 2 * 420, 0.35 + share * 0.5);
    if (this.timer > 0) return;
    const { scene, target } = this.world;
    playSound('stomp');
    scene.cameras.main.shake(700, 0.018);
    target.crush(1, this.position, true);
    this.finish();
  }

  private finish(): void {
    this.enter('still', 0);
    this.marks.clear();
    this.world.onBroken();
  }

  private shade({ x, y }: Point, reach: number, alpha: number): void {
    this.marks
      .fillStyle(0x08060d, alpha)
      .fillEllipse(x, y, reach * 2, reach * 2 * SQUASH)
      .lineStyle(2, 0x6b5f9a, alpha)
      .strokeEllipse(x, y, reach * 2, reach * 2 * SQUASH);
  }

  /** Anda até um ponto, no passo dele. */
  async stepTo(to: Point, ms: number): Promise<void> {
    const from = { ...this.position };
    this.body.setFlipX(to.x > from.x);
    await this.run(ms, (t) => {
      this.position.x = from.x + (to.x - from.x) * t;
      this.position.y = from.y + (to.y - from.y) * t;
      this.body.setFrame(Math.floor((ms * t) / 85) % WALK);
      this.place();
    });
    this.body.setFlipX(false).setFrame(FACE);
  }

  closeHands(): Promise<void> {
    return this.show(GRAB, 170);
  }

  openHands(): Promise<void> {
    return this.show([...GRAB].reverse(), 150).then(() => {
      this.body.setFrame(FACE);
    });
  }

  /** Entorta a cabeça, como quem ouviu o próprio nome. */
  tilt(): Promise<void> {
    return this.show(TILT, 260);
  }

  bow(): Promise<void> {
    return this.show(BOW, 420);
  }

  /** Podia acabar ali. A mão treme e recua. */
  async hesitate(ms: number): Promise<void> {
    const { x } = this.position;
    await this.run(ms, (t) => {
      const shaken = Math.round(x + Math.sin(t * 90) * (0.6 + t * 1.6));
      this.body.setX(shaken);
      this.guise?.setX(shaken);
    });
    this.body.setX(x);
    this.guise?.setX(x);
    await this.show([...BOW].reverse(), 210);
    this.body.setFrame(FACE);
  }

  /** Uma luz a mais no peito, junto com as outras. */
  async swallowLight(from: Point): Promise<void> {
    const { scene } = this.world;
    const image = addGlow(scene, from.x, from.y - 10, {
      radius: 12,
      alpha: 1,
      depth: this.position.y + 2,
      color: GOLD,
    });
    const at = [1, -94] as const;
    await new Promise<void>((resolve) => {
      scene.tweens.add({
        targets: image,
        x: this.position.x + at[0],
        y: this.position.y + at[1],
        duration: 1500,
        ease: 'Sine.easeInOut',
        onComplete: () => resolve(),
      });
    });
    this.lights = [...this.lights, { image, at }];
    scene.tweens.add({ targets: image, scale: 1.7, duration: 240, yoyo: true, repeat: 1 });
  }

  async leave(to: Point): Promise<void> {
    const { scene } = this.world;
    const parts = [this.body, ...this.lights.map(({ image }) => image)];
    scene.tweens.add({ targets: parts, alpha: 0, delay: 1300, duration: 1700 });
    await this.stepTo(to, 3100);
    this.destroy();
  }

  private async show(frames: readonly number[], each: number): Promise<void> {
    for (const frame of frames) {
      this.body.setFrame(frame);
      await this.run(each, () => {});
    }
  }

  private run(ms: number, onStep: (t: number) => void): Promise<void> {
    return new Promise((resolve) => {
      this.world.scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: ms,
        onUpdate: (tween) => onStep(tween.getValue() ?? 1),
        onComplete: () => resolve(),
      });
    });
  }

  private place(): void {
    const { x, y } = this.position;
    this.body.setPosition(Math.round(x), Math.round(y)).setDepth(y);
    if (this.guise) {
      // O corpo de antes some, e fica o dele, enorme e apagado.
      this.guise.setPosition(Math.round(x), Math.round(y)).setDepth(y).setAlpha(this.body.alpha);
      this.body.setVisible(false);
    }
    const side = this.body.flipX ? -1 : 1;
    for (const { image, at } of this.lights)
      image.setPosition(x + at[0] * side, y + at[1]).setDepth(y + 1);
  }

  destroy(): void {
    this.guise?.destroy();
    for (const part of [this.body, this.marks, ...this.lights.map(({ image }) => image)])
      part.destroy();
  }
}
