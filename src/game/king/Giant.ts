import type * as Phaser from 'phaser';
import { KING, KING_FRAME, KING_PACE, KING_POSES, poseTop } from '@/content/king';
import { MENHIRS, THRONE } from '@/content/maps/throne';
import type { Hit, Shot } from '@/core/combat/types';
import { type Ellipse, keepInside, type Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { flash, floatText, playSparks, SQUASH } from '../combat/combatEffects';
import { heroClass } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { pixelTexture } from '../effects/textures';
import { Crown } from './Crown';
import { type Act, type Fight, GOO_COLORS, KING_ART, showDamage } from './fight';

const FRAMES = {
  idle: { start: 0, end: 3, frameRate: 5, repeat: -1 },
  windup: { start: 4, end: 5, frameRate: 8, repeat: 0 },
  air: { start: 6, end: 7, frameRate: 6, repeat: 0 },
  land: { start: 8, end: 9, frameRate: 7, repeat: 0 },
  spit: { start: 10, end: 11, frameRate: 7, repeat: -1 },
  inhale: { start: 12, end: 13, frameRate: 9, repeat: -1 },
} as const;

const GLOB: Shot = { look: 'gosma', speed: 100, range: 330, radius: 6 };
/** Onde os pés do Rei podem ficar: longe da borda, para ele não entrar na mata. */
const REACH: Ellipse = { ...THRONE.arena, rx: THRONE.arena.rx - 46, ry: THRONE.arena.ry - 40 };
const SKY = 330;
const RISE_MS = 420;
const CRUSH = 50;
const HOP_CRUSH = CRUSH - 6;
const INHALE_MS = 2900;

const ROLL = { aimMs: 820, speed: 250, maxMs: 1700, crackMs: 3000, reach: 56 };
/** Rachado, ele sente mais cada golpe. */
const CRACKED_DAMAGE = 1.6;

type State =
  | 'aimRoll'
  | 'roll'
  | 'cracked'
  | 'rest'
  | 'windup'
  | 'rise'
  | 'hover'
  | 'fall'
  | 'hop'
  | 'spit'
  | 'inhale'
  | 'over';

/** Primeiro ato: o Rei inteiro. Pula para fora da tela, cai com tudo e cospe leques de gosma. */
export class Giant implements Act, Target {
  readonly radius = 44;
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private readonly crown: Crown;
  /** Onde ele vai cair, desenhado no chão. */
  private readonly mark: Phaser.GameObjects.Graphics;
  private readonly pace = KING_PACE[heroClass().attack.kind === 'melee' ? 'near' : 'far'];
  private readonly ground: { x: number; y: number };
  private breath: Phaser.GameObjects.Particles.ParticleEmitter | undefined;
  private state: State = 'rest';
  private timer = 900;
  private lift = 0;
  /** Para onde a rolada vai. */
  private heading = 0;
  private hopFrom: Point = { x: 0, y: 0 };
  private hopTo: Point = { x: 0, y: 0 };
  private left = 0;
  private turn = 0;
  private hungry = false;

  constructor(
    private readonly fight: Fight,
    at: Point,
    /** Chamado quando o jogador é sugado até a boca. */
    private readonly onSwallow: () => void,
  ) {
    const { scene } = fight;
    this.ground = { x: at.x, y: at.y };
    this.shadow = scene.add.ellipse(at.x, at.y, 112, 34, 0x16302f, 0.5).setDepth(1);
    this.sprite = scene.add
      .sprite(at.x, at.y, KING_ART.king)
      .setOrigin(0.5, 1 - KING_FRAME.floor / KING_FRAME.height);
    this.crown = new Crown(scene, KING_ART.crown, at);
    this.mark = scene.add.graphics().setDepth(2);
    for (const [name, { start, end, frameRate, repeat }] of Object.entries(FRAMES)) {
      const key = `${KING_ART.king}-${name}`;
      if (scene.anims.exists(key)) continue;
      const frames = scene.anims.generateFrameNumbers(KING_ART.king, { start, end });
      scene.anims.create({ key, frames, frameRate, repeat });
    }
    this.animate('idle');
    this.place();
  }

  get center(): Point {
    return { x: this.ground.x, y: this.ground.y - 38 };
  }

  get alive(): boolean {
    return this.state !== 'over' && this.lift < 40;
  }

  get mouth(): Point {
    return { x: this.ground.x, y: this.ground.y - 26 };
  }

  targets(): readonly Target[] {
    return [this];
  }

  /** Cai do céu. Usado na apresentação, com o jogo parado. */
  fallFromSky(onLand: () => void): void {
    this.lift = SKY;
    this.animate('air');
    this.place();
    this.shadow.setScale(0.1);
    this.fight.scene.tweens.add({ targets: this.shadow, scale: 1, duration: 1000 });
    this.fight.scene.tweens.addCounter({
      from: SKY,
      to: 0,
      delay: 820,
      duration: 230,
      ease: 'Quad.easeIn',
      onUpdate: (tween) => {
        this.lift = tween.getValue() ?? 0;
        this.place(false);
      },
      onComplete: () => {
        this.lift = 0;
        this.animate('land');
        this.splash(26);
        onLand();
      },
    });
  }

  roar(): void {
    this.animate('inhale');
  }

  calm(): void {
    this.enter('rest', 700);
  }

  update(deltaMs: number): void {
    this.timer -= deltaMs;
    this.act(deltaMs);
    this.showLanding();
    this.place();
    if (this.lift < 6) this.pushHeroOut();
  }

  /** Enquanto o jogo está parado, só a coroa acompanha o corpo. */
  settle(deltaMs: number): void {
    this.place(true, deltaMs);
  }

  hurt(raw: Hit): void {
    if (!this.alive) return;
    const isCracked = this.state === 'cracked';
    const hit = isCracked ? { ...raw, damage: Math.round(raw.damage * CRACKED_DAMAGE) } : raw;
    const { x, y } = this.center;
    showDamage(this.fight, hit, x, y - 34, this.ground.y + 2);
    flash(this.sprite, 0xffffff, 60);
    if (this.fight.wound(hit.damage, KING.swallowAt)) this.hungry = true;
  }

  private act(deltaMs: number): void {
    switch (this.state) {
      case 'rest':
        if (this.timer <= 0) this.choose();
        break;
      case 'windup':
        if (this.timer <= 0) this.enter('rise', RISE_MS);
        break;
      case 'rise':
        this.lift = SKY * (1 - Math.max(0, this.timer) / RISE_MS) ** 1.6;
        if (this.timer <= 0) this.enter('hover', this.pace.hoverMs);
        break;
      case 'hover':
        if (this.timer > this.pace.lockMs) this.follow(deltaMs);
        if (this.timer <= 0) this.enter('fall', this.pace.fallMs);
        break;
      case 'fall':
        this.lift = SKY * Math.max(0, this.timer / this.pace.fallMs);
        if (this.timer <= 0) this.crash();
        break;
      case 'hop':
        this.hop();
        break;
      case 'spit':
        if (this.timer <= 0) this.spit();
        break;
      case 'inhale':
        this.inhale(deltaMs);
        break;
      case 'aimRoll':
        this.aimRoll();
        break;
      case 'roll':
        this.roll(deltaMs);
        break;
      case 'cracked':
        if (this.timer <= 0) this.enter('rest', 500);
        break;
      case 'over':
        break;
    }
  }

  private enter(state: State, ms: number): void {
    this.state = state;
    this.timer = ms;
    const looks: Partial<Record<State, keyof typeof FRAMES>> = {
      rest: 'idle',
      windup: 'windup',
      rise: 'air',
      spit: 'spit',
      inhale: 'inhale',
    };
    const look = looks[state];
    if (look) this.animate(look);
  }

  /** Alterna os golpes numa ordem que dá para aprender. */
  private choose(): void {
    if (this.hungry) {
      this.startInhale();
      return;
    }
    const step = this.turn++ % 4;
    if (step === 1) {
      this.enter('aimRoll', ROLL.aimMs);
      this.animate('windup');
      playSound('warn');
    } else if (step === 0) this.enter('windup', this.pace.windupMs);
    else if (step === 2) {
      this.left = 4;
      this.enter('spit', 520);
    } else {
      this.left = this.pace.hops;
      this.startHop();
    }
  }

  private follow(deltaMs: number): void {
    const { hero } = this.fight;
    const share = Math.min(1, deltaMs / 170);
    this.moveTo({
      x: this.ground.x + (hero.x - this.ground.x) * share,
      y: this.ground.y + (hero.y - this.ground.y) * share,
    });
  }

  /** Mira o jogador até o último instante, com o caminho riscado no chão. */
  private aimRoll(): void {
    const { hero } = this.fight;
    if (this.timer > 260) this.heading = Math.atan2(hero.y - this.ground.y, hero.x - this.ground.x);
    if (this.timer > 0) return;
    this.enter('roll', ROLL.maxMs);
    this.animate('air');
  }

  /** Rola reto. Numa pedra, racha; na borda, só para. */
  private roll(deltaMs: number): void {
    const { scene, hero, target } = this.fight;
    const step = (ROLL.speed * deltaMs) / 1000;
    const next = {
      x: this.ground.x + Math.cos(this.heading) * step,
      y: this.ground.y + Math.sin(this.heading) * step * SQUASH,
    };
    this.moveTo(next);
    this.sprite.setAngle(this.sprite.angle + (Math.cos(this.heading) < 0 ? -1 : 1) * deltaMs * 0.8);
    if (Math.random() < 0.4) playSparks(scene, this.ground, GOO_COLORS, 3, this.ground.y + 2);
    const { x, y } = this.ground;
    if (Math.hypot(hero.x - x, (hero.y - y) / SQUASH) < ROLL.reach - 8)
      target.hurt({
        damage: Math.round(KING.damage.crush * this.pace.crush),
        critical: false,
        from: { x, y },
        knockback: 260,
      });
    const rock = MENHIRS.find((spot) => {
      const ahead = (spot.x - x) * Math.cos(this.heading) + (spot.y - y) * Math.sin(this.heading);
      return ahead > 0 && Math.hypot(spot.x - x, (spot.y - y) / SQUASH) < ROLL.reach;
    });
    const isStuck = Math.hypot(next.x - x, next.y - y) > 0.6;
    if (!rock && !isStuck && this.timer > 0) return;
    this.sprite.setAngle(0);
    this.splash(rock ? 30 : 12);
    if (!rock) {
      this.enter('rest', 800);
      return;
    }
    this.state = 'cracked';
    this.timer = ROLL.crackMs;
    this.animate('land');
    playSound('critical');
    floatText(scene, { x, y: y - 84 }, 'Rachou!', '#ffe0a0', true);
    playSparks(scene, { x: rock.x, y: rock.y - 24 }, [0xffffff, 0xffd166, 0x8f94ac], 40, y + 60);
  }

  private crash(): void {
    this.lift = 0;
    this.enter('rest', this.pace.crashRestMs);
    this.animate('land');
    this.splash(22);
    this.crush(CRUSH);
    this.idleSoon();
  }

  private startHop(): void {
    const { hero } = this.fight;
    const [dx, dy] = [hero.x - this.ground.x, hero.y - this.ground.y];
    const share = Math.min(1, 74 / Math.max(1, Math.hypot(dx, dy)));
    this.hopFrom = { ...this.ground };
    this.hopTo = { x: this.ground.x + dx * share, y: this.ground.y + dy * share };
    this.state = 'hop';
    playSound('warn');
    this.timer = this.pace.hopAimMs + this.pace.hopAirMs;
    this.animate('windup');
  }

  /** Um pulinho: primeiro se encolhe, com a marca no chão, e depois salta até ela. */
  private hop(): void {
    const t = Math.min(1, Math.max(0, 1 - this.timer / this.pace.hopAirMs));
    if (t > 0) {
      if (this.lift === 0) this.animate('air');
      this.lift = Math.max(0.01, Math.sin(t * Math.PI) * 34);
      this.moveTo({
        x: this.hopFrom.x + (this.hopTo.x - this.hopFrom.x) * t,
        y: this.hopFrom.y + (this.hopTo.y - this.hopFrom.y) * t,
      });
    }
    if (this.timer > 0) return;
    this.lift = 0;
    this.splash(10);
    this.crush(HOP_CRUSH);
    this.left -= 1;
    if (this.left > 0) this.startHop();
    else {
      this.enter('rest', this.pace.hopRestMs);
      this.animate('land');
      this.idleSoon();
    }
  }

  private spit(): void {
    const { shots, target } = this.fight;
    const from = this.mouth;
    const aim = Math.atan2(target.center.y - from.y, target.center.x - from.x);
    // Os leques se alternam: o vão de um fica onde passou o outro.
    const shift = this.left % 2 ? 0 : 0.17;
    for (let i = -3; i <= 3; i++)
      shots.fire(
        GLOB,
        from,
        aim + shift + i * 0.34,
        () => [target],
        (hero, origin) =>
          hero.hurt({ damage: KING.damage.glob, critical: false, from: origin, knockback: 90 }),
      );
    this.left -= 1;
    this.timer = 540;
    if (this.left <= 0) this.enter('rest', 1100);
  }

  private startInhale(): void {
    this.enter('inhale', INHALE_MS);
    const { scene } = this.fight;
    const { x, y } = this.mouth;
    this.breath = scene.add
      .particles(0, 0, pixelTexture(scene), {
        x: { min: x - 230, max: x + 230 },
        y: { min: y - 130, max: y + 150 },
        moveToX: x,
        moveToY: y,
        lifespan: 620,
        scale: { start: 3, end: 1 },
        tint: [0xf0ffc4, 0xa6f4ee, 0x9cc765],
        quantity: 3,
        frequency: 16,
      })
      .setDepth(THRONE.height);
  }

  /** O vento cresce até não dar mais para fugir. */
  private inhale(deltaMs: number): void {
    const { hero, scene } = this.fight;
    const { x, y } = this.mouth;
    const share = 1 - Math.max(0, this.timer) / INHALE_MS;
    const [dx, dy] = [x - hero.x, y + 24 - hero.y];
    const distance = Math.hypot(dx, dy);
    const pull = (20 + 260 * share ** 2) * (deltaMs / 1000);
    hero.x += (dx / Math.max(1, distance)) * Math.min(pull, distance);
    hero.y += (dy / Math.max(1, distance)) * Math.min(pull, distance);
    scene.cameras.main.shake(60, 0.001 + share * 0.003);
    if (distance > 52 && this.timer > -1500) return;
    this.state = 'over';
    this.breath?.destroy();
    this.onSwallow();
  }

  private crush(reach: number): void {
    const { hero, target } = this.fight;
    if (Math.hypot(hero.x - this.ground.x, (hero.y - this.ground.y) / SQUASH) > reach) return;
    const { x, y } = this.ground;
    const damage = Math.round(KING.damage.crush * this.pace.crush);
    target.hurt({ damage, critical: false, from: { x, y }, knockback: 260 });
  }

  /** Um círculo que se fecha até ele aterrissar. Fora dele, ninguém é esmagado. */
  private showLanding(): void {
    this.mark.clear();
    if (this.state === 'aimRoll') {
      const { x, y } = this.ground;
      const share = 1 - Math.max(0, this.timer) / ROLL.aimMs;
      for (let i = 1; i <= 7; i++) {
        const far = 40 + i * 32;
        if (i / 7 > share + 0.3) continue;
        this.mark
          .fillStyle(0xff6a5a, 0.42)
          .fillEllipse(
            x + Math.cos(this.heading) * far,
            y + Math.sin(this.heading) * far * SQUASH,
            54,
            32,
          );
      }
    }
    const { hoverMs, lockMs, fallMs, hopAimMs, hopAirMs } = this.pace;
    const landing = {
      hover: { at: this.ground, left: (this.timer + fallMs) / (hoverMs + fallMs), reach: CRUSH },
      fall: { at: this.ground, left: this.timer / (hoverMs + fallMs), reach: CRUSH },
      hop: { at: this.hopTo, left: this.timer / (hopAimMs + hopAirMs), reach: HOP_CRUSH },
    }[this.state as string];
    if (!landing) return;
    const { x, y } = landing.at;
    const locked = this.state !== 'hover' || this.timer <= lockMs;
    const color = locked ? 0xff6a5a : 0xffd98a;
    const size = landing.reach * 2;
    const closing = size * (1 + Math.max(0, landing.left) * 0.9);
    this.mark
      .fillStyle(color, locked ? 0.3 : 0.14)
      .fillEllipse(x, y, size, size * SQUASH)
      .lineStyle(2, color, 0.95)
      .strokeEllipse(x, y, size, size * SQUASH)
      .lineStyle(1, color, 0.7)
      .strokeEllipse(x, y, closing, closing * SQUASH);
  }

  /** Ninguém fica em pé dentro do Rei. */
  private pushHeroOut(): void {
    if (this.state === 'inhale' || this.state === 'over') return;
    const { hero } = this.fight;
    const dx = hero.x - this.ground.x;
    const dy = (hero.y - this.ground.y + 6) / 0.5;
    const distance = Math.hypot(dx, dy);
    if (distance >= 50 || distance === 0) return;
    hero.x = this.ground.x + (dx / distance) * 50;
    hero.y = this.ground.y - 6 + (dy / distance) * 25;
  }

  private splash(count: number): void {
    const { scene } = this.fight;
    playSound('stomp');
    scene.cameras.main.shake(count * 11, count * 0.00045);
    for (const side of [-1, 1])
      playSparks(
        scene,
        { x: this.ground.x + side * 40, y: this.ground.y },
        GOO_COLORS,
        count,
        this.ground.y + 4,
      );
  }

  private idleSoon(): void {
    this.fight.scene.time.delayedCall(330, () => {
      if (this.state === 'rest') this.animate('idle');
    });
  }

  private moveTo(point: Point): void {
    Object.assign(this.ground, keepInside(point, REACH));
  }

  private place(moveCrown = true, deltaMs = 16): void {
    const x = Math.round(this.ground.x);
    const y = Math.round(this.ground.y);
    const far = Math.min(1, this.lift / SKY);
    this.shadow.setPosition(x, y).setScale(1 - far * 0.35);
    this.sprite.setPosition(x, y - Math.round(this.lift)).setDepth(y);
    // Quem está atrás do Rei continua visível.
    const { hero } = this.fight;
    const hidden = hero.y < y && y - hero.y < 80 && Math.abs(hero.x - x) < 62 && this.lift < 60;
    this.sprite.setAlpha(hidden ? 0.62 : 1);
    this.crown.image.setAlpha(hidden ? 0.62 : 1);
    const pose = KING_POSES[Number(this.sprite.frame.name)];
    const top = { x, y: this.sprite.y - poseTop(pose?.[1] ?? 40) + 7 };
    this.crown.rest(top, y + 1, moveCrown ? deltaMs : 1000);
  }

  private animate(name: keyof typeof FRAMES): void {
    this.sprite.play(`${KING_ART.king}-${name}`, true);
  }

  destroy(): void {
    this.breath?.destroy();
    this.crown.destroy();
    for (const part of [this.sprite, this.shadow, this.mark]) part.destroy();
  }
}
