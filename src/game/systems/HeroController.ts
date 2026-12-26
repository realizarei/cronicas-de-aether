import * as Phaser from 'phaser';
import { FURY } from '@/content/arena';
import { BOSS_WEIGHTS } from '@/content/bosses';
import { ROLL_COOLDOWN } from '@/content/combat';
import { CRAVING } from '@/content/losses';
import { SUPREME_MS, supremes } from '@/content/supremes';
import { blowShare, bossMight } from '@/core/combat/bossWeight';
import { COMBO, nextBlow, RIPOSTE } from '@/core/combat/combo';
import { isInArc, rollDamage } from '@/core/combat/damage';
import { GLIDE, HEAVY, heavyAt, JUMP, jumpHeight, SUN_BLOW, sunCharge } from '@/core/combat/moves';
import type { Hit, LastingEffect, Skill } from '@/core/combat/types';
import { directionFromVector } from '@/core/movement/direction';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { heroStore } from '@/shared/stores/heroStore';
import {
  canGlide,
  canRewind,
  canStandAgain,
  hasReflection,
  hasSeaBreath,
  hasSupreme,
  isStripped,
  knowsSunBlow,
  lostLights,
  progressStore,
} from '@/shared/stores/progressStore';
import { settingsStore } from '@/shared/stores/settingsStore';
import { isTouch } from '@/shared/stores/touchStore';
import { rematchState } from '../arena/rematchState';
import { castEffect, type StrikeOptions } from '../combat/castSkill';
import { flash, floatText, playSlash, playSparks, playSunPillar } from '../combat/combatEffects';
import { noteHabit } from '../combat/habits';
import { heroClass, heroMoveSpeed, heroVitals } from '../combat/heroVitals';
import { Lasting } from '../combat/Lasting';
import type { Shots } from '../combat/Shots';
import type { Target } from '../combat/target';
import { AETHER, addGlow, addPulse, GOLD } from '../effects/light';
import type { Hero } from '../entities/Hero';
import { skyArt } from '../sky/art';
import { CombatInput } from './CombatInput';
import { ALLY, MirrorAlly } from './MirrorAlly';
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

const HABIT = {
  skillCooldown: 'skill',
  starCooldown: 'star',
  bondCooldown: 'bond',
  forgeCooldown: 'forge',
} as const;
/** Quanto o prêmio de Horavã faz voltar. */
const REWIND_MS = 2000;
/** Quanto da vida volta quando a Morte finge que não viu. */
const STAND = { share: 0.45, safeMs: 2200 };
const PETALS = [0xe0457b, 0xf59ab5, 0x3fb8af, 0xf08a4b];
const SUN = [0xffffff, 0xfff3b0, GOLD, 0xff9a3c];

/** hollow é apertar uma habilidade que não responde mais. */
export type HeroMove = 'roll' | 'skill' | 'heavy' | 'slam' | 'hollow' | 'swing';
/** O que um fio pode tirar do jogador: esquerda e direita, cima e baixo ou a mão da arma. */
export type Cord = 'sides' | 'depth' | 'hand';

type Slot = keyof typeof HABIT;

interface ControllerOptions {
  hero: Hero;
  shots: Shots;
  targets: () => readonly Target[];
  /** Congela o mundo por um instante, para o golpe ter peso. */
  freeze: (ms: number) => void;
  onFall: () => void;
  /** Avisa o que ele acabou de fazer. O treino conta. */
  /** `word` é o pedido para escrever a palavra de Páginara. */
  onMove: (move: HeroMove | 'word') => void;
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
  private hasRolledAgain = false;
  private attacking = 0;
  private attackCooldown = 0;
  private readonly cooldowns = {
    skillCooldown: 0,
    starCooldown: 0,
    bondCooldown: 0,
    forgeCooldown: 0,
  };
  /** O que a terceira habilidade deixa ligado. */
  private readonly lasting: Lasting;
  private safe = 0;
  /** O escudo de vidro de Vitrália ainda não foi usado nesta luta. */
  private glassReady = true;
  /** O prêmio de Ossália ainda não foi usado nesta luta. */
  private standReady = true;
  private supremeIn = 0;
  /** Golpe atual da sequência e há quanto tempo a recarga dele acabou. */
  private blow = 0;
  private pause = 0;
  /** Tempo que resta para devolver em dobro depois de uma rolada na hora. */
  private riposte = 0;
  private hasDodged = false;
  /** Quanto antes do golpe a rolada ainda conta como na hora. */
  dodgeWindow = RIPOSTE.windowMs;
  /** Numa luta em que perder não é morrer, o que acontece no lugar da queda. */
  mercy: (() => void) | undefined;
  /** Tempo que resta da força de "Só mais um pouco". */
  private frenzy = 0;
  private ghostIn = 0;
  /** No ar, nada acerta o jogador. */
  airborne = false;
  /** Fios amarrados nele agora. */
  private readonly cords = new Set<Cord>();
  /** Tempo que resta da poção do guia, que desfaz a troca dos comandos. */
  private potion = 0;
  private twitchIn = 0;
  /** Quanto já segurou do golpe pesado, ou nada se não está segurando. */
  private charge: number | undefined;
  /** Carga do segundo nível, de 0 a 1. */
  private sun = 0;
  private heavyCooldown = 0;
  private chargeGlow: Phaser.GameObjects.Image | undefined;
  private jumping = 0;
  private jumpCooldown = 0;
  /** Quanto ainda dá para planar neste pulo, e a pipa que segura. */
  private glide = 0;
  /** Os últimos segundos, para voltar uma vez por luta. */
  private past: { ago: number; x: number; y: number; health: number }[] = [];
  private hasRewound = false;
  private ally: MirrorAlly | undefined;
  private allyIn = 0;
  private kite: Phaser.GameObjects.Image | undefined;
  /** Caindo de propósito, com a arma na frente. */
  private slamming = 0;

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
    this.lasting = new Lasting({
      scene: this.scene,
      hero: options.hero,
      shots: options.shots,
      targets: options.targets,
      aim: () => this.input.aim(),
      strike: (target, from, strike) => this.strike(target, from, strike),
      heal: (share) => this.heal(heroVitals.stats.maxHealth * share),
      protect: (ms) => {
        this.safe = Math.max(this.safe, ms);
      },
    });
  }

  get center(): Point {
    const { x, y } = this.options.hero;
    return { x, y: y - BODY_HEIGHT };
  }

  /** Para onde o corpo está virado, com comprimento 1. */
  get facing(): Point {
    return this.heading;
  }

  get alive(): boolean {
    return !heroVitals.isDown;
  }

  /** Ninguém acerta o herói por este tempo. */
  shield(ms: number): void {
    this.safe = Math.max(this.safe, ms);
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
    this.lasting.update(deltaMs);
    heroVitals.regenerate(deltaMs);
    this.remember(deltaMs);
    const pressed = this.input.presses();
    if (pressed.rewind) this.rewind();
    if (pressed.mirror) this.callAlly();
    if (pressed.word) this.options.onMove('word');
    if (pressed.supreme) this.unleash();
    this.guideAlly(deltaMs);
    const move = this.readMove();
    const length = Math.hypot(move.x, move.y);
    if (length) this.heading = { x: move.x / length, y: move.y / length };
    if (this.isInAir) {
      this.fly(move, deltaMs);
      return;
    }
    if (pressed.jump && this.jump()) return;
    if (pressed.roll) this.startRoll(move);
    if (this.rolling > 0) {
      this.continueRoll(deltaMs);
      return;
    }
    if (pressed.crave) this.crave();
    const wanted = pressed.skill || pressed.star || pressed.bond || pressed.forge;
    if (wanted && lostLights(progressStore.getState())) this.options.onMove('hollow');
    if (pressed.skill && heroVitals.knowsSkill) this.cast('skillCooldown');
    if (pressed.star && heroVitals.knowsStarSkill) this.cast('starCooldown');
    if (pressed.bond && heroVitals.knowsBondSkill) this.cast('bondCooldown');
    if (pressed.forge && heroVitals.knowsForgeSkill) this.cast('forgeCooldown');
    this.twitch(deltaMs);
    if (!isStripped(progressStore.getState(), 'word')) this.holdHeavy(deltaMs);
    else this.dropCharge();
    const isBusy = this.charge !== undefined;
    const isBare = isStripped(progressStore.getState(), 'attack');
    if (!isBusy && !isBare && this.input.isAttacking() && this.attackCooldown <= 0) this.attack();

    const { hero } = this.options;
    hero.speedFactor =
      heroMoveSpeed() *
      this.wading *
      (isBusy ? HEAVY.slowdown : this.attacking > 0 ? ATTACK_SLOWDOWN : 1);
    hero.move(move.x, move.y, deltaMs);
    hero.x += (this.push.x * deltaMs) / 1000;
    hero.y += (this.push.y * deltaMs) / 1000;
    this.push.scale(Math.max(0, 1 - deltaMs / 90));
  }

  /** Amarra o jogador. */
  bind(cords: readonly Cord[]): void {
    for (const cord of cords) this.cords.add(cord);
    this.twitchIn = 900;
  }

  /** Corta um fio e devolve o comando dele. Devolve qual era. */
  cutCord(): Cord | undefined {
    const [cord] = this.cords;
    if (cord) this.cords.delete(cord);
    return cord;
  }

  get cordCount(): number {
    return this.cords.size;
  }

  /** Rolando ou no ar, nenhum fio pega. */
  get canBeCaught(): boolean {
    return this.alive && this.rolling <= 0 && !this.isInAir;
  }

  /** Solta todos de uma vez. */
  release(): void {
    this.cords.clear();
    this.potion = 0;
  }

  /** A poção do guia inverte o que já estava invertido: por um tempo, tudo volta ao normal. */
  drinkPotion(ms: number): void {
    this.potion = ms;
  }

  /** Parte da poção que ainda resta, em milissegundos. */
  get potionLeft(): number {
    return this.potion;
  }

  private isTwisted(cord: Cord): boolean {
    return this.potion <= 0 && this.cords.has(cord);
  }

  private readMove(): Point {
    const { x, y } = this.moveInput.read();
    return { x: this.isTwisted('sides') ? -x : x, y: this.isTwisted('depth') ? -y : y };
  }

  /** Com a mão amarrada, a arma às vezes ataca sozinha. */
  private twitch(deltaMs: number): void {
    if (!this.isTwisted('hand')) return;
    this.twitchIn -= deltaMs;
    if (this.twitchIn > 0 || this.attackCooldown > 0) return;
    this.twitchIn = 1100 + Math.random() * 1300;
    const { x, y } = this.options.hero;
    floatText(this.scene, { x, y: y - 44 }, '!', '#ff9fb4', true);
    this.attack(Math.random() * Math.PI * 2);
  }

  /** Fora de luta, o escudo de vidro se refaz. */
  renewGlass(): void {
    this.glassReady = true;
  }

  renewStand(): void {
    this.standReady = true;
  }

  /** Prêmio de Ossália: a Morte finge que não viu, uma vez por luta. */
  private standUp(): void {
    this.standReady = false;
    this.safe = STAND.safeMs;
    heroVitals.heal(heroVitals.stats.maxHealth * STAND.share);
    const { hero } = this.options;
    playSound('bell');
    this.scene.cameras.main.flash(420, 63, 184, 175);
    for (const radius of [60, 130])
      addPulse(this.scene, hero.x, hero.y - 14, { radius, depth: hero.y + 60, color: 0x3fb8af });
    playSparks(this.scene, { x: hero.x, y: hero.y - 14 }, PETALS, 34, hero.y + 60);
    floatText(this.scene, { x: hero.x, y: hero.y - 48 }, 'Ainda não!', '#9ff0e6', true);
    this.options.freeze(220);
  }

  /** O golpe supremo de Trincália, no ponto mirado ou em volta do herói. */
  private unleash(): void {
    const supreme = supremes[progressStore.getState().supreme];
    if (!supreme || this.supremeIn > 0 || !hasSupreme(progressStore.getState())) return;
    this.supremeIn = supreme.cooldownMs;
    this.dropCharge();
    const angle = this.gesture(420, undefined, 3);
    this.safe = Math.max(this.safe, 700);
    playSound('critical');
    this.scene.cameras.main.shake(700, 0.012);
    this.scene.cameras.main.flash(260, 255, 236, 214);
    const aim = this.input.aim();
    for (const [i, effect] of supreme.effects.entries())
      this.scene.time.delayedCall(i * supreme.everyMs, () => {
        if (!this.alive) return;
        castEffect(effect, {
          scene: this.scene,
          shots: this.options.shots,
          feet: () => ({ x: this.options.hero.x, y: this.options.hero.y }),
          hand: this.hand(angle),
          aim: { x: aim.x + (supreme.scatter[i]?.x ?? 0), y: aim.y + (supreme.scatter[i]?.y ?? 0) },
          angle,
          targets: this.options.targets,
          strike: (target, from, options) => this.strike(target, from, options),
          heal: (share) => this.heal(heroVitals.stats.maxHealth * share),
          last: (lasting) => this.lasting.start(lasting),
        });
        this.scene.cameras.main.shake(140, 0.01);
      });
  }

  /** Prêmio de Vitrália: o primeiro golpe de cada luta volta para quem deu. */
  private returnBlow(from: Point): void {
    this.glassReady = false;
    this.safe = SAFE_AFTER_HIT;
    const far = ({ center }: Target) => Math.hypot(center.x - from.x, center.y - from.y);
    const [foe] = this.options
      .targets()
      .filter(({ alive }) => alive)
      .sort((a, b) => far(a) - far(b));
    const { hero } = this.options;
    playSound('shatter');
    addPulse(this.scene, hero.x, hero.y - 14, { radius: 40, depth: hero.y + 40, color: AETHER });
    floatText(this.scene, { x: hero.x, y: hero.y - 46 }, 'Voltou!', '#c9fff8', true);
    const { damage } = this.job.attack;
    // Só no quadro seguinte: quem bateu ainda está no meio do próprio golpe, e não pode sumir ali.
    this.scene.time.delayedCall(0, () => {
      if (foe?.alive) this.strike(foe, this.center, { damage: damage * 6, knockback: 60 });
    });
  }

  /** A luta de chefe que está acontecendo, se houver. */
  private get rivalWeight() {
    return bossStore.getState().name ? BOSS_WEIGHTS[this.scene.scene.key] : undefined;
  }

  /** Quanto do golpe do herói entra nesta luta. */
  private get entering(): number {
    const boss = this.rivalWeight;
    const fury = rematchState.rule === 'furia' ? FURY.give : 1;
    return boss ? fury * blowShare(heroStore.getState().level, boss.level, boss.give) : 1;
  }

  /** O dano que chega, com o peso desta luta. */
  private weigh(damage: number): number {
    const boss = this.rivalWeight;
    if (!boss) return damage;
    const { level } = heroStore.getState();
    // Por um fio: qualquer golpe derruba, sem escudo nem segunda chance.
    if (rematchState.rule === 'fio') return heroVitals.stats.maxHealth * 9;
    const fury = rematchState.rule === 'furia' ? FURY.might : 1;
    return (
      fury * damage * bossMight(level, boss.writtenFor ?? boss.level, boss.might, boss.isShare)
    );
  }

  hurt({ damage: written, from, knockback }: Hit): void {
    const damage = this.weigh(written);
    if (this.rolling > 0) this.dodge();
    if (this.airborne || this.isInAir || this.safe > 0 || this.rolling > 0 || !this.alive) return;
    const isThread = rematchState.rule === 'fio';
    if (!isThread && this.lasting.block(from)) return;
    const { vitralia, finale } = progressStore.getState();
    // Na última luta não há prêmio nenhum entre os dois.
    if (!isThread && this.glassReady && vitralia === 'told' && finale !== 'face') {
      this.returnBlow(from);
      return;
    }
    this.dropCharge();
    const { hero } = this.options;
    if (this.mercy && damage * heroVitals.stats.damageTaken >= heroVitals.health) {
      heroVitals.crush(1);
      playSound('hurt');
      this.mercy();
      return;
    }
    const taken = heroVitals.hurt(damage);
    playSound('hurt');
    if (isTouch() && settingsStore.getState().vibrate) navigator.vibrate?.(60);
    this.safe = SAFE_AFTER_HIT;
    this.push.set(hero.x - from.x, this.center.y - from.y).setLength(knockback);
    floatText(this.scene, { x: hero.x, y: hero.y - 42 }, `-${taken}`, '#ff8a7a');
    flash(hero, 0xff5a5a, 110);
    if (this.attacking <= 0) hero.flinch();
    this.scene.cameras.main.shake(130, 0.006);
    this.options.freeze(50);
    if (!this.alive && !isThread && this.standReady && canStandAgain(progressStore.getState())) {
      this.standUp();
      return;
    }
    if (!this.alive) {
      hero.setAlpha(1);
      this.options.onFall();
    }
  }

  /** Escapou na hora agora há pouco, e ainda não devolveu. */
  get hasRiposte(): boolean {
    return this.riposte > 0;
  }

  /** Algo de fora dá um efeito que dura, como uma armadura apanhada do chão. */
  bestow(effect: LastingEffect): void {
    this.lasting.start(effect);
  }

  /** Para o que ficou no chão batendo sozinho, antes de um momento que é escolha do jogador. */
  dropZones(): void {
    this.lasting.dropZones();
  }

  /** Golpe de quem não dá para vencer: tira parte da vida cheia e nunca mata. */
  crush(share: number, from: Point, isCertain = false): boolean {
    if (!isCertain && (this.isInAir || this.safe > 0 || this.rolling > 0)) return false;
    const { hero } = this.options;
    this.dropCharge();
    playSound('hurt');
    if (this.isInAir) hero.touchDown();
    this.jumping = 0;
    this.slamming = 0;
    this.flyKite(false);
    hero.lift = 0;
    this.safe = SAFE_AFTER_HIT;
    this.push.set(hero.x - from.x, hero.y - from.y).setLength(240);
    flash(hero, 0xff5a5a, 160);
    this.options.freeze(110);
    return heroVitals.crush(share);
  }

  /** O golpe passou raspando. Quem rolou no último instante ganha a brecha. */
  private dodge(): void {
    if (this.hasDodged || ROLL_MS - this.rolling > this.dodgeWindow) return;
    this.hasDodged = true;
    this.riposte = RIPOSTE.readyMs;
    this.rollCooldown = 0;
    const { hero } = this.options;
    playSound('shimmer');
    floatText(this.scene, { x: hero.x, y: hero.y - 46 }, 'Na hora!', '#ffe0a0', true);
    addPulse(this.scene, hero.x, hero.y - 14, { radius: 46, depth: hero.y + 40, color: GOLD });
    this.options.freeze(95);
  }

  /** Vida de volta e força em dobro. Funciona sempre. O jogo não diz o que custou. */
  private crave(): void {
    const { stats, health } = heroVitals;
    const progress = progressStore.getState();
    if (progress.king !== 'defeated' || lostLights(progress) || !this.alive) return;
    if (health / stats.maxHealth > CRAVING.below) return;
    progressStore.setState(({ cravings }) => ({ cravings: cravings + 1 }));
    heroVitals.heal(stats.maxHealth * CRAVING.heal);
    this.frenzy = CRAVING.seconds * 1000;
    this.safe = SAFE_AFTER_HIT;
    const { hero } = this.options;
    playSound('heart');
    this.scene.cameras.main.shake(420, 0.004);
    for (const radius of [60, 130])
      addPulse(this.scene, hero.x, hero.y - 14, { radius, depth: hero.y + 60, color: 0xc2333a });
    this.options.freeze(140);
  }

  /** Guarda onde o jogador esteve. O botão só acende em luta de chefe. */
  private remember(deltaMs: number): void {
    const isReady =
      !this.hasRewound && bossStore.getState().name !== null && canRewind(progressStore.getState());
    if (heroStore.getState().canRewind !== isReady) heroStore.setState({ canRewind: isReady });
    if (!isReady) return;
    const { x, y } = this.options.hero;
    for (const spot of this.past) spot.ago += deltaMs;
    this.past = this.past.filter(({ ago }) => ago <= REWIND_MS);
    this.past.push({ ago: 0, x, y, health: heroVitals.health });
  }

  /** O reflexo sai do espelho e luta junto por um tempo. */
  private callAlly(): void {
    if (this.allyIn > 0 || !hasReflection(progressStore.getState())) return;
    this.allyIn = ALLY.cooldownMs;
    this.ally = new MirrorAlly(
      this.scene,
      this.options.hero,
      () => this.options.targets(),
      (target, from) => this.strike(target, from, { damage: ALLY.damage, knockback: 40 }),
    );
  }

  private guideAlly(deltaMs: number): void {
    this.allyIn = Math.max(0, this.allyIn - deltaMs);
    const share = this.allyIn / ALLY.cooldownMs;
    if (heroStore.getState().mirrorCooldown !== share)
      heroStore.setState({ mirrorCooldown: share });
    if (this.ally && !this.ally.update(deltaMs)) this.ally = undefined;
  }

  /** O herói acabou de voltar no tempo: quem luta igual volta também. */
  onRewind: (() => void) | undefined;

  /** Dois segundos atrás: o mesmo lugar e a vida que ainda tinha. */
  private rewind(): void {
    const [then] = this.past;
    if (!then || this.hasRewound || !this.alive || !heroStore.getState().canRewind) return;
    this.hasRewound = true;
    this.onRewind?.();
    heroStore.setState({ canRewind: false });
    const { hero } = this.options;
    this.dropCharge();
    this.push.reset();
    for (const [i, spot] of this.past.entries())
      if (i % 9 === 0) {
        const ghost = this.scene.add
          .image(spot.x, spot.y, hero.texture.key, hero.frame.name)
          .setOrigin(0.5, 1)
          .setDepth(spot.y)
          .setAlpha(0.7)
          .setTint(GOLD);
        this.scene.tweens.add({
          targets: ghost,
          alpha: 0,
          duration: 700,
          delay: (this.past.length - i) * 5,
          onComplete: () => ghost.destroy(),
        });
      }
    hero.setPosition(then.x, then.y);
    heroVitals.heal(Math.max(0, then.health - heroVitals.health));
    this.safe = SAFE_AFTER_HIT;
    this.past = [];
    playSound('flicker');
    playSound('shimmer');
    this.scene.cameras.main.flash(260, 255, 226, 150);
    addPulse(this.scene, hero.x, hero.y - 14, { radius: 90, depth: hero.y + 60, color: GOLD });
    this.options.freeze(180);
  }

  private get power(): number {
    const frenzy = this.frenzy > 0 ? CRAVING.power : 1;
    return frenzy * (this.riposte > 0 ? RIPOSTE.damage : 1) * this.lasting.factor;
  }

  private cool(deltaMs: number): void {
    const tick = (value: number) => Math.max(0, value - deltaMs);
    this.rollCooldown = tick(this.rollCooldown);
    this.attackCooldown = tick(this.attackCooldown);
    this.attacking = tick(this.attacking);
    this.safe = tick(this.safe);
    this.riposte = tick(this.riposte);
    this.frenzy = tick(this.frenzy);
    this.potion = tick(this.potion);
    this.heavyCooldown = tick(this.heavyCooldown);
    this.jumpCooldown = tick(this.jumpCooldown);
    this.supremeIn = tick(this.supremeIn);
    const supremeShare = Math.ceil((this.supremeIn / SUPREME_MS) * 24) / 24;
    if (heroStore.getState().supremeCooldown !== supremeShare)
      heroStore.setState({ supremeCooldown: supremeShare });
    if (this.attackCooldown <= 0) this.pause += deltaMs;
    for (const slot of [
      'skillCooldown',
      'starCooldown',
      'bondCooldown',
      'forgeCooldown',
    ] as const) {
      this.cooldowns[slot] = tick(this.cooldowns[slot]);
      heroVitals.setCooldown(
        slot,
        this.cooldowns[slot] / (this.skillOf(slot).cooldown * heroVitals.recharge * 1000),
      );
    }
    // Pisca enquanto não pode ser acertado de novo.
    this.options.hero.setAlpha(this.safe > 0 && Math.floor(this.safe / 80) % 2 ? 0.45 : 1);
  }

  /** O fôlego da Hidra deixa emendar uma segunda rolada. */
  private get canRollAgain(): boolean {
    const isFresh = this.rollCooldown > 0 && !this.hasRolledAgain;
    return isFresh && this.rolling < ROLL_MS * 0.4 && hasSeaBreath(progressStore.getState());
  }

  private startRoll(move: Point): void {
    const isAgain = this.canRollAgain;
    if (!isAgain && (this.rollCooldown > 0 || this.rolling > 0)) return;
    this.hasRolledAgain = isAgain;
    this.dropCharge();
    const angle =
      move.x || move.y ? Math.atan2(move.y, move.x) : this.angleTo(this.input.rollAim());
    this.rollDirection = { x: Math.cos(angle), y: Math.sin(angle) };
    this.rolling = ROLL_MS;
    this.hasDodged = false;
    this.rollCooldown = ROLL_COOLDOWN * heroVitals.agility;
    this.attacking = 0;
    this.ghostIn = 0;
    this.push.reset();
    playSound('roll');
    this.options.onMove('roll');
    const direction = directionFromVector(this.rollDirection.x, this.rollDirection.y);
    if (direction) this.options.hero.dash(direction, ROLL_MS);
    playSparks(
      this.scene,
      this.options.hero,
      [0xf3d6a2, 0xe3bb82, 0xffffff],
      8,
      this.options.hero.y - 1,
    );
  }

  get isInAir(): boolean {
    return this.jumping > 0 || this.slamming > 0;
  }

  private jump(): boolean {
    if (this.jumpCooldown > 0 || this.rolling > 0 || this.airborne) return false;
    this.dropCharge();
    this.jumping = JUMP.ms;
    this.glide = canGlide(progressStore.getState()) ? GLIDE.ms : 0;
    this.attacking = 0;
    this.push.reset();
    playSound('roll');
    const { hero } = this.options;
    playSparks(this.scene, hero, [0xf3d6a2, 0xffffff], 6, hero.y - 1);
    return true;
  }

  /** No ar: anda, e o ataque vira uma queda com a arma na frente. */
  private fly(move: Point, deltaMs: number): void {
    const { hero } = this.options;
    if (this.slamming > 0) {
      this.slamming -= deltaMs;
      hero.plunge();
      hero.lift = JUMP.height * Math.max(0, this.slamming / JUMP.slamMs);
      if (this.slamming <= 0) this.land(true);
      return;
    }
    const isHeld = this.glide > 0 && this.jumping <= JUMP.ms / 2 && this.input.isGliding();
    if (isHeld) this.glide -= deltaMs;
    else this.jumping -= deltaMs;
    this.flyKite(isHeld);
    if (this.input.isAttacking() || this.input.isCharging()) {
      this.flyKite(false);
      this.jumping = 0;
      this.slamming = JUMP.slamMs;
      return;
    }
    hero.speedFactor = heroMoveSpeed() * this.wading * (isHeld ? GLIDE.speed : JUMP.speed);
    hero.move(move.x, move.y, deltaMs);
    const share = 1 - Math.max(0, this.jumping) / JUMP.ms;
    hero.soar(share);
    hero.lift = jumpHeight(share);
    if (this.jumping <= 0) this.land(false);
  }

  /** A pipa que segura quem plana. */
  private flyKite(isOpen: boolean): void {
    const { hero } = this.options;
    if (!isOpen) {
      this.kite?.destroy();
      this.kite = undefined;
      return;
    }
    if (!this.kite) playSound('roll');
    this.kite ??= this.scene.add.image(0, 0, skyArt('kites'), 1).setScale(1.5);
    this.kite
      .setPosition(Math.round(hero.x), Math.round(hero.y) - 64)
      .setAngle(Math.sin(this.glide / 130) * 7)
      .setDepth(hero.y + 40);
  }

  private land(isSlam: boolean): void {
    const { hero } = this.options;
    this.flyKite(false);
    this.jumping = 0;
    this.slamming = 0;
    hero.lift = 0;
    hero.touchDown(isSlam);
    this.jumpCooldown = JUMP.cooldownMs;
    const feet = { x: hero.x, y: hero.y };
    playSparks(this.scene, feet, [0xf3d6a2, 0xe3bb82], isSlam ? 26 : 7, hero.y + 1);
    if (!isSlam) return;
    playSound('stomp');
    this.scene.cameras.main.shake(170, 0.008);
    addPulse(this.scene, hero.x, hero.y - 4, {
      radius: JUMP.slamReach + 14,
      depth: 3,
      color: GOLD,
    });
    this.attackCooldown = 260;
    // O chão protege quem caiu com vontade, só por um instante.
    this.safe = Math.max(this.safe, 220);
    this.options.onMove('slam');
    const { slamReach, slamDamage, slamKnockback } = JUMP;
    for (const target of this.options.targets())
      if (
        target.alive &&
        Math.hypot(target.center.x - feet.x, target.center.y - feet.y) < slamReach + target.radius
      )
        this.strike(target, feet, {
          damage: this.job.attack.damage * slamDamage,
          knockback: slamKnockback,
        });
  }

  /** Segurar o botão direito carrega, soltar bate. */
  private holdHeavy(deltaMs: number): void {
    const { hero } = this.options;
    if (this.input.isCharging()) {
      if (this.charge === undefined) {
        if (this.heavyCooldown > 0 || this.attackCooldown > 0) return;
        this.charge = 0;
        this.chargeGlow = addGlow(this.scene, hero.x, hero.y - 16, {
          radius: 34,
          alpha: 0,
          depth: hero.y + 1,
          color: GOLD,
        });
      }
      const aim = this.angleTo(this.input.aim());
      hero.brace(directionFromVector(Math.cos(aim), Math.sin(aim)) ?? 'down');
      const wasFull = this.charge >= HEAVY.chargeMs;
      this.charge += deltaMs;
      const share = Math.min(1, this.charge / HEAVY.chargeMs);
      const hadSun = this.sun >= 1;
      this.sun = knowsSunBlow(progressStore.getState()) ? sunCharge(this.charge) : 0;
      if (this.sun > 0) this.gatherSun(!hadSun && this.sun >= 1);
      this.chargeGlow
        ?.setPosition(hero.x, hero.y - 16)
        .setDepth(hero.y + 1)
        .setScale(0.5 + share * 0.7 + this.sun * 0.9)
        .setAlpha(share * (share < 1 ? 0.6 : 0.8 + Math.sin(this.charge / 45) * 0.2));
      if (!wasFull && share >= 1) {
        playSound('shimmer');
        addPulse(this.scene, hero.x, hero.y - 14, { radius: 40, depth: hero.y + 2, color: GOLD });
      }
      return;
    }
    if (this.charge === undefined) return;
    const share = Math.min(1, this.charge / HEAVY.chargeMs);
    const isSun = this.sun >= 1;
    this.dropCharge();
    this.heavy(share, isSun);
  }

  /** A luz é puxada para dentro, e estoura quando o segundo nível está pronto. */
  private gatherSun(isReady: boolean): void {
    const { hero } = this.options;
    if (Math.random() < 0.25 + this.sun * 0.4) {
      const angle = Math.random() * Math.PI * 2;
      const far = 30 + this.sun * 16;
      const spark = this.scene.add
        .rectangle(hero.x + Math.cos(angle) * far, hero.y - 14 + Math.sin(angle) * far, 2, 2)
        .setFillStyle(SUN[Math.floor(Math.random() * SUN.length)])
        .setDepth(hero.y + 2);
      this.scene.tweens.add({
        targets: spark,
        x: hero.x,
        y: hero.y - 14,
        duration: 220,
        ease: 'Quad.easeIn',
        onComplete: () => spark.destroy(),
      });
    }
    if (!isReady) return;
    playSound('critical');
    this.scene.cameras.main.shake(140, 0.004);
    for (const radius of [44, 76])
      addPulse(this.scene, hero.x, hero.y - 14, { radius, depth: hero.y + 2, color: GOLD });
    playSparks(this.scene, { x: hero.x, y: hero.y - 14 }, SUN, 26, hero.y + 3);
  }

  /** Clarões andando em linha reta a partir do herói. */
  private sunBlow(angle: number): void {
    const { attack } = this.job;
    const feet = { x: this.options.hero.x, y: this.options.hero.y };
    const hit = new Set<Target>();
    playSound('skill');
    for (let i = 0; i < SUN_BLOW.bursts; i++) {
      const far = SUN_BLOW.first + i * SUN_BLOW.step;
      const at = { x: feet.x + Math.cos(angle) * far, y: feet.y + Math.sin(angle) * far };
      this.scene.time.delayedCall(i * SUN_BLOW.everyMs, () => {
        const depth = at.y + 30;
        playSunPillar(this.scene, at, 0.8 + i * 0.12);
        addPulse(this.scene, at.x, at.y - 6, { radius: 70 + i * 8, depth, color: GOLD });
        playSparks(this.scene, { x: at.x, y: at.y - 6 }, SUN, 30, depth);
        this.scene.cameras.main.shake(110, 0.009);
        for (const target of this.options.targets()) {
          if (!target.alive || hit.has(target)) continue;
          const { x, y } = target.center;
          if (Math.hypot(x - at.x, y - at.y) > SUN_BLOW.radius + target.radius) continue;
          hit.add(target);
          this.strike(target, feet, {
            damage: attack.damage * SUN_BLOW.damage,
            knockback: attack.knockback * SUN_BLOW.knockback,
          });
        }
      });
    }
  }

  private dropCharge(): void {
    this.options.hero.relax();
    this.charge = undefined;
    this.sun = 0;
    this.chargeGlow?.destroy();
    this.chargeGlow = undefined;
  }

  private heavy(share: number, isSun: boolean): void {
    const { attack } = this.job;
    const { hero, shots, targets } = this.options;
    const angle = this.gesture(300, undefined, 3);
    this.heavyCooldown = HEAVY.cooldownMs;
    this.attackCooldown = 380;
    this.blow = 0;
    const options = {
      damage: attack.damage * heavyAt(HEAVY.damage, share),
      knockback: attack.knockback * heavyAt(HEAVY.knockback, share),
    };
    this.options.onMove('heavy');
    if (isSun) this.sunBlow(angle);
    this.scene.cameras.main.shake(120 + share * 120, 0.004 + share * 0.006);
    const strike = (target: Target, from: Point) => {
      this.strike(target, from, options);
      this.options.freeze(60 + share * 70);
    };
    if (attack.kind === 'shot') {
      playSound('skill');
      // De longe, um tiro grande que atravessa. Com a carga cheia, vira um leque.
      const heavyShot = {
        ...attack.shot,
        pierce: true,
        radius: attack.shot.radius + 5,
        homing: false,
      };
      // O leque cobre mais espaço, mas cada alvo só leva um dos tiros.
      const struck = new Set<Target>();
      const strikeOnce = (target: Target, from: Point) => {
        if (struck.has(target)) return;
        struck.add(target);
        strike(target, from);
      };
      for (const turn of share >= 1 ? [-0.2, 0, 0.2] : [0])
        shots.fire(
          heavyShot,
          this.hand(angle + turn),
          angle + turn,
          targets,
          strikeOnce,
          1.5 + share * 0.5,
        );
      this.push.set(-Math.cos(angle), -Math.sin(angle)).setLength(60 + share * 90);
      return;
    }
    playSound('slash');
    const lunge = heavyAt(HEAVY.lunge, share);
    this.push.set(Math.cos(angle), Math.sin(angle)).setLength(lunge * 11);
    const from = {
      x: this.center.x + Math.cos(angle) * lunge * 0.5,
      y: this.center.y + Math.sin(angle) * lunge * 0.5,
    };
    playSlash(this.scene, this.job.id, from, angle, hero.y + 1, true, 1.5 + share * 0.5);
    const reach = attack.reach * (1.3 + share * 0.4) + lunge * 0.5;
    const arc = Math.min(320, attack.arc + 60 + share * 80);
    const origin = this.center;
    for (const target of targets())
      if (target.alive && isInArc(target.center, target.radius, { origin, angle, arc, reach }))
        strike(target, origin);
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
  private gesture(ms: number, forced?: number, blow = 1): number {
    const angle = forced ?? this.angleTo(this.input.aim());
    const direction = directionFromVector(Math.cos(angle), Math.sin(angle));
    if (direction) this.options.hero.strike(direction, ms, blow);
    this.attacking = ms;
    return angle;
  }

  private attack(forced?: number): void {
    const { attack } = this.job;
    const cooldown = attack.cooldown / (heroVitals.stats.haste * this.lasting.haste);
    this.blow = nextBlow(this.blow, this.pause);
    this.options.onMove('swing');
    this.pause = 0;
    const isLast = this.blow === COMBO.length;
    this.attackCooldown = cooldown * (isLast ? 1.25 : 1);
    const angle = this.gesture(Math.min(320, cooldown * 0.85), forced, this.blow);
    this.scene.time.delayedCall(WINDUP, () => {
      if (!this.alive || this.rolling > 0) return;
      const damage = attack.damage * (isLast ? COMBO.damage : 1);
      const knockback = attack.knockback * (isLast ? COMBO.knockback : 1);
      const strike = (target: Target, from: Point) => {
        this.strike(target, from, { damage, knockback });
        if (!isLast) return;
        this.scene.cameras.main.shake(110, 0.005);
        this.options.freeze(80);
      };
      playSound(attack.kind === 'shot' ? 'shoot' : 'slash');
      if (attack.kind === 'shot') {
        this.options.shots.fire(attack.shot, this.hand(angle), angle, this.options.targets, strike);
        return;
      }
      const origin = this.center;
      const behind = Math.sin(angle) < -0.3;
      playSlash(
        this.scene,
        this.job.id,
        origin,
        angle,
        this.options.hero.y + (behind ? -1 : 1),
        isLast,
      );
      const { arc, reach } = attack;
      for (const target of this.options.targets())
        if (target.alive && isInArc(target.center, target.radius, { origin, angle, arc, reach }))
          strike(target, origin);
    });
  }

  private skillOf(slot: Slot): Skill {
    const { skill, starSkill, bondSkill, forgeSkill } = this.job;
    return {
      skillCooldown: skill,
      starCooldown: starSkill,
      bondCooldown: bondSkill,
      forgeCooldown: forgeSkill,
    }[slot];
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
    noteHabit(HABIT[slot]);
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
        last: (lasting) => this.lasting.start(lasting),
      });
  }

  private hand(angle: number): Point {
    const { x, y } = this.center;
    return { x: x + Math.cos(angle) * 14, y: y + Math.sin(angle) * 11 };
  }

  private strike(target: Target, from: Point, { damage, knockback, stun }: StrikeOptions): void {
    const { stats } = heroVitals;
    const roll = rollDamage(stats, damage * this.power * this.entering);
    if (this.riposte > 0) {
      this.riposte = 0;
      roll.critical = true;
    }
    playSound(roll.critical ? 'critical' : 'hit');
    target.hurt({ ...roll, from, knockback, ...(stun ? { stun } : {}) });
    const drain = stats.lifesteal + this.lasting.lifesteal;
    if (drain) heroVitals.heal(roll.damage * drain);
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
