import * as Phaser from 'phaser';
import { ROLL_COOLDOWN } from '@/content/combat';
import { isInArc, rollDamage } from '@/core/combat/damage';
import type { Hit, Skill } from '@/core/combat/types';
import { directionFromVector } from '@/core/movement/direction';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { settingsStore } from '@/shared/stores/settingsStore';
import { isTouch } from '@/shared/stores/touchStore';
import { castEffect, type StrikeOptions } from '../combat/castSkill';
import { flash, floatText, playSlash, playSparks } from '../combat/combatEffects';
import { heroClass, heroMoveSpeed, heroVitals } from '../combat/heroVitals';
import type { Shots } from '../combat/Shots';
import type { Target } from '../combat/target';
import { AETHER } from '../effects/light';
import type { Hero } from '../entities/Hero';
import { CombatInput } from './CombatInput';
import { MoveInput } from './MoveInput';

const ROLL_MS = 260;
const ROLL_SPEED = 235;
const GHOST_EVERY = 45;
const SAFE_AFTER_HIT = 800;
/** Andar enquanto ataca fica mais lento. */
const ATTACK_SLOWDOWN = 0.45;
/** Tempo do gesto até o golpe sair. */
const WINDUP = 70;
const BODY_HEIGHT = 13;

type Slot = 'skillCooldown' | 'starCooldown';

interface ControllerOptions {
  hero: Hero;
  shots: Shots;
  targets: () => readonly Target[];
  /** Congela o mundo por um instante, para o golpe ter peso. */
  freeze: (ms: number) => void;
  onFall: () => void;
  /** Avisa que ele rolou ou usou a habilidade da classe. O treino conta. */
  onMove: (move: 'roll' | 'skill') => void;
}

/** Tudo o que o jogador faz com o personagem: andar, rolar, atacar e usar a habilidade. */
export class HeroController implements Target {
  readonly radius = 7;
  private readonly scene: Phaser.Scene;
  private readonly moveInput: MoveInput;
  private readonly input: CombatInput;
  private readonly job = heroClass();
  private readonly push = new Phaser.Math.Vector2();
  private rollDirection: Point = { x: 0, y: 1 };
  /** Última direção andada, com comprimento 1. */
  private heading: Point = { x: 0, y: 1 };
  private rolling = 0;
  private rollCooldown = 0;
  private attacking = 0;
  private attackCooldown = 0;
  private readonly cooldowns = { skillCooldown: 0, starCooldown: 0 };
  private safe = 0;
  private ghostIn = 0;
  /** No ar, nada acerta o jogador. */
  airborne = false;
  /** Amarrado por fios: anda ao contrário até rolar as vezes que faltam. */
  private threads: { rolls: number; onFree: () => void } | undefined;

  /** Quanto da velocidade sobra dentro da água. */
  wading = 1;

  constructor(private readonly options: ControllerOptions) {
    this.scene = options.hero.scene;
    this.moveInput = new MoveInput(this.scene);
    this.input = new CombatInput(this.scene, {
      origin: () => this.center,
      heading: () => this.heading,
      targets: options.targets,
    });
    options.hero.speedFactor = heroMoveSpeed();
  }

  get center(): Point {
    const { x, y } = this.options.hero;
    return { x, y: y - BODY_HEIGHT };
  }

  get alive(): boolean {
    return !heroVitals.isDown;
  }

  /** Só recargas e mira, para quando o jogador está no ar sem que o jogo pare. */
  float(deltaMs: number): void {
    this.input.update();
    this.input.presses();
    this.rolling = 0;
    this.cool(deltaMs);
    heroVitals.regenerate(deltaMs);
  }

  /** Roda sempre, para o cursor acompanhar o mouse até nas conversas. */
  idle(): void {
    this.input.update();
    this.input.presses();
  }

  update(deltaMs: number): void {
    this.input.update();
    this.cool(deltaMs);
    heroVitals.regenerate(deltaMs);
    const pressed = this.input.presses();
    const move = this.readMove();
    const length = Math.hypot(move.x, move.y);
    if (length) this.heading = { x: move.x / length, y: move.y / length };
    if (pressed.roll) this.startRoll(move);
    if (this.rolling > 0) {
      this.continueRoll(deltaMs);
      return;
    }
    if (pressed.skill && heroVitals.knowsSkill) this.cast('skillCooldown');
    if (pressed.star && heroVitals.knowsStarSkill) this.cast('starCooldown');
    if (this.input.isAttacking() && this.attackCooldown <= 0) this.attack();

    const { hero } = this.options;
    hero.speedFactor = heroMoveSpeed() * this.wading * (this.attacking > 0 ? ATTACK_SLOWDOWN : 1);
    hero.move(move.x, move.y, deltaMs);
    hero.x += (this.push.x * deltaMs) / 1000;
    hero.y += (this.push.y * deltaMs) / 1000;
    this.push.scale(Math.max(0, 1 - deltaMs / 90));
  }

  /** Amarra o jogador. Quem está rolando escapa, e aí devolve falso. */
  tangle(rolls: number, onFree: () => void): boolean {
    if (this.rolling > 0 || !this.alive) return false;
    this.threads = { rolls, onFree };
    return true;
  }

  /** Solta sem contar como fuga. */
  release(): void {
    this.threads = undefined;
  }

  private readMove(): Point {
    const { x, y } = this.moveInput.read();
    return this.threads ? { x: -x, y: -y } : { x, y };
  }

  hurt({ damage, from, knockback }: Hit): void {
    if (this.airborne || this.safe > 0 || this.rolling > 0 || !this.alive) return;
    const { hero } = this.options;
    const taken = heroVitals.hurt(damage);
    playSound('hurt');
    if (isTouch() && settingsStore.getState().vibrate) navigator.vibrate?.(60);
    this.safe = SAFE_AFTER_HIT;
    this.push.set(hero.x - from.x, this.center.y - from.y).setLength(knockback);
    floatText(this.scene, { x: hero.x, y: hero.y - 42 }, `-${taken}`, '#ff8a7a');
    flash(hero, 0xff5a5a, 110);
    this.scene.cameras.main.shake(130, 0.006);
    this.options.freeze(50);
    if (!this.alive) {
      hero.setAlpha(1);
      this.options.onFall();
    }
  }

  private cool(deltaMs: number): void {
    const tick = (value: number) => Math.max(0, value - deltaMs);
    this.rollCooldown = tick(this.rollCooldown);
    this.attackCooldown = tick(this.attackCooldown);
    this.attacking = tick(this.attacking);
    this.safe = tick(this.safe);
    for (const slot of ['skillCooldown', 'starCooldown'] as const) {
      this.cooldowns[slot] = tick(this.cooldowns[slot]);
      heroVitals.setCooldown(
        slot,
        this.cooldowns[slot] / (this.skillOf(slot).cooldown * heroVitals.recharge * 1000),
      );
    }
    // Pisca enquanto não pode ser acertado de novo.
    this.options.hero.setAlpha(this.safe > 0 && Math.floor(this.safe / 80) % 2 ? 0.45 : 1);
  }

  private startRoll(move: Point): void {
    if (this.rollCooldown > 0 || this.rolling > 0) return;
    const angle =
      move.x || move.y ? Math.atan2(move.y, move.x) : this.angleTo(this.input.rollAim());
    this.rollDirection = { x: Math.cos(angle), y: Math.sin(angle) };
    this.rolling = ROLL_MS;
    this.rollCooldown = ROLL_COOLDOWN * heroVitals.agility;
    this.attacking = 0;
    this.ghostIn = 0;
    this.push.reset();
    this.struggle();
    playSound('roll');
    this.options.onMove('roll');
    const direction = directionFromVector(this.rollDirection.x, this.rollDirection.y);
    if (direction) this.options.hero.dash(direction);
    playSparks(
      this.scene,
      this.options.hero,
      [0xf3d6a2, 0xe3bb82, 0xffffff],
      8,
      this.options.hero.y - 1,
    );
  }

  private struggle(): void {
    const { threads } = this;
    if (!threads) return;
    threads.rolls -= 1;
    if (threads.rolls > 0) return;
    this.threads = undefined;
    threads.onFree();
  }

  private continueRoll(deltaMs: number): void {
    const { hero } = this.options;
    const speed = ROLL_SPEED * heroMoveSpeed() * (0.55 + (0.75 * this.rolling) / ROLL_MS);
    hero.x += (this.rollDirection.x * speed * deltaMs) / 1000;
    hero.y += (this.rollDirection.y * speed * deltaMs) / 1000;
    this.rolling = Math.max(0, this.rolling - deltaMs);
    this.ghostIn -= deltaMs;
    if (this.ghostIn > 0) return;
    this.ghostIn = GHOST_EVERY;
    this.leaveGhost();
  }

  private leaveGhost(): void {
    const { hero } = this.options;
    const ghost = this.scene.add
      .image(Math.round(hero.x), Math.round(hero.y), hero.texture.key, hero.frame.name)
      .setOrigin(0.5, 1)
      .setDepth(hero.y - 1)
      .setAlpha(0.55)
      .setTint(AETHER)
      .setTintMode(Phaser.TintModes.FILL);
    this.scene.tweens.add({
      targets: ghost,
      alpha: 0,
      duration: 240,
      onComplete: () => ghost.destroy(),
    });
  }

  private angleTo(point: Point): number {
    const { x, y } = this.center;
    return Math.atan2(point.y - y, point.x - x);
  }

  /** Vira para o cursor e faz o gesto. Devolve o ângulo da mira. */
  private gesture(ms: number): number {
    const angle = this.angleTo(this.input.aim());
    const direction = directionFromVector(Math.cos(angle), Math.sin(angle));
    if (direction) this.options.hero.strike(direction, ms);
    this.attacking = ms;
    return angle;
  }

  private attack(): void {
    const { attack } = this.job;
    const cooldown = attack.cooldown / heroVitals.stats.haste;
    this.attackCooldown = cooldown;
    const angle = this.gesture(Math.min(320, cooldown * 0.85));
    this.scene.time.delayedCall(WINDUP, () => {
      if (!this.alive || this.rolling > 0) return;
      const { damage, knockback } = attack;
      const strike = (target: Target, from: Point) =>
        this.strike(target, from, { damage, knockback });
      playSound(attack.kind === 'shot' ? 'shoot' : 'slash');
      if (attack.kind === 'shot') {
        this.options.shots.fire(attack.shot, this.hand(angle), angle, this.options.targets, strike);
        return;
      }
      const origin = this.center;
      const behind = Math.sin(angle) < -0.3;
      playSlash(this.scene, this.job.id, origin, angle, this.options.hero.y + (behind ? -1 : 1));
      const { arc, reach } = attack;
      for (const target of this.options.targets())
        if (target.alive && isInArc(target.center, target.radius, { origin, angle, arc, reach }))
          strike(target, origin);
    });
  }

  private skillOf(slot: Slot): Skill {
    return slot === 'skillCooldown' ? this.job.skill : this.job.starSkill;
  }

  private cast(slot: Slot): void {
    const skill = this.skillOf(slot);
    if (this.cooldowns[slot] > 0) return;
    if (!heroVitals.spendMana(skill.mana)) {
      floatText(this.scene, { x: this.center.x, y: this.center.y - 22 }, 'Sem mana', '#8fb4ff');
      return;
    }
    this.cooldowns[slot] = skill.cooldown * heroVitals.recharge * 1000;
    if (slot === 'skillCooldown') this.options.onMove('skill');
    const angle = this.gesture(320);
    playSound('skill');
    for (const effect of skill.effects)
      castEffect(effect, {
        scene: this.scene,
        shots: this.options.shots,
        feet: () => ({ x: this.options.hero.x, y: this.options.hero.y }),
        hand: this.hand(angle),
        aim: this.input.aim(),
        angle,
        targets: this.options.targets,
        strike: (target, from, options) => this.strike(target, from, options),
        heal: (share) => this.heal(heroVitals.stats.maxHealth * share),
      });
  }

  private hand(angle: number): Point {
    const { x, y } = this.center;
    return { x: x + Math.cos(angle) * 14, y: y + Math.sin(angle) * 11 };
  }

  private strike(target: Target, from: Point, { damage, knockback, stun }: StrikeOptions): void {
    const { stats } = heroVitals;
    const roll = rollDamage(stats, damage);
    playSound(roll.critical ? 'critical' : 'hit');
    target.hurt({ ...roll, from, knockback, ...(stun ? { stun } : {}) });
    if (stats.lifesteal) heroVitals.heal(roll.damage * stats.lifesteal);
    this.options.freeze(roll.critical || damage > 1.3 ? 55 : 28);
  }

  private heal(amount: number): void {
    const healed = heroVitals.heal(amount);
    const { x, y } = this.options.hero;
    if (healed <= 0) return;
    playSound('heal');
    floatText(this.scene, { x, y: y - 34 }, `+${healed}`, '#9dff8a');
  }
}
