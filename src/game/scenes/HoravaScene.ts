import type * as Phaser from 'phaser';
import {
  breakfast,
  clockLabels,
  falls,
  horaAfter,
  horaTalks,
  midnightLines,
  mimicLines,
  mornings,
  newDayTalks,
  ottoTalks,
  slip,
  townTalks,
  warnings,
} from '@/content/dialogues/chapterEight';
import { iceLabels } from '@/content/dialogues/chapterNine';
import { CLOCK_PROPS, HORAVA } from '@/content/maps/horava';
import { horavaNpcs, mimica } from '@/content/npcs/horava';
import type { DialogueLine } from '@/core/dialogue/types';
import type { Point } from '@/core/movement/ellipse';
import { cutMusic, setMuffled, setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { type ProgressState, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { Villager } from '../entities/Villager';
import { BRASS_COLORS, clockArt } from '../horava/art';
import { skyArt } from '../sky/art';
import { Partner } from '../systems/Partner';
import { AdventureScene } from './AdventureScene';
import { resolveClockCollision } from './clockLayout';

const step = () => progressStore.getState().horava;
const go = (horava: ProgressState['horava']) => progressStore.setState({ horava });
/** Quanto dura o terceiro dia, das oito às cinco. */
const DAY_MS = 90000;
const HOURS = { morning: 8, five: 17, midnight: 24 };
const REPEATED = ['unseen', 'first', 'second', 'third', 'fourth'];
const BOAT: Point = { x: 482, y: 872 };

/** Horavã, onde o mesmo dia se repete e só o jogador lembra. */
export class HoravaScene extends AdventureScene {
  protected readonly area = HORAVA;
  protected override readonly respawn = 'Horava';
  private partner: Partner | undefined;
  private isBusy = false;
  private hands!: Phaser.GameObjects.Graphics;
  private dusk!: Phaser.GameObjects.Rectangle;

  private hour = HOURS.morning;
  private hasWoken = false;
  private hasMetHora = false;
  private hasMetOtto = false;
  private warned = new Set<string>();
  private dayLeft = DAY_MS;
  /** Tempo até ela perceber o próprio erro. */
  private pretending: number | undefined;

  constructor() {
    super('Horava');
  }

  override preload(): void {
    super.preload();
    for (const kind of [...new Set(CLOCK_PROPS.map((prop) => prop.kind)), 'city', 'crates'])
      this.load.image(clockArt(kind), `assets/clock/${kind}.png`);
    this.load.image(skyArt('kite-boat'), 'assets/sky/kite-boat.png');
    Partner.preload(this);
    for (const npc of [...horavaNpcs, mimica]) Villager.preload(this, npc);
  }

  protected spawnPoint(): Point {
    return ['unmasked', 'mimic'].includes(step()) ? { x: 560, y: 660 } : HORAVA.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return resolveClockCollision(point, step() === 'third', this.people);
  }

  private get people(): readonly Point[] {
    return horavaNpcs.flatMap(({ id }) => this.villagerOf(id) ?? []);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    heroVitals.restore();
    this.isBusy = false;
    this.hasWoken = false;
    this.hasMetHora = false;
    this.hasMetOtto = false;
    this.warned = new Set();
    this.dayLeft = DAY_MS;
    this.pretending = undefined;

    this.hour = step() === 'told' ? 9 : step() === 'unmasked' ? 23 : HOURS.morning;
    this.events.once('shutdown', () => setMuffled(false));
    this.add.image(0, 0, clockArt('city')).setOrigin(0);
    for (const { kind, x, y } of CLOCK_PROPS) {
      this.add.image(x, y, clockArt(kind)).setOrigin(0.5, 1).setDepth(y);
      if (kind === 'gear-lamp')
        addGlow(this, x, y - 48, { radius: 56, alpha: 0.5, depth: y + 1, color: 0xffd66a });
      if (kind === 'gear-house' || kind === 'clock-shop')
        addGlow(this, x, y - 36, { radius: 64, alpha: 0.4, depth: y + 1, color: 0xffc070 });
    }
    const { dial, tower } = HORAVA;
    addGlow(this, dial.x, dial.y, { radius: 96, alpha: 0.5, depth: tower.y + 1, color: 0xffe8a0 });
    this.hands = this.add.graphics().setDepth(tower.y + 2);
    this.add.image(BOAT.x, BOAT.y, skyArt('kite-boat')).setOrigin(0.5, 1).setDepth(BOAT.y);
    this.dusk = this.add
      .rectangle(0, 0, HORAVA.width, HORAVA.height, 0xe0703c, 0)
      .setOrigin(0)
      .setDepth(this.front - 3);
    this.partner = Partner.join(this, this.hero, this.barks);
    this.buildTalks();
    if (step() === 'told') this.rain();
  }

  private buildTalks(): void {
    const now = step();
    const isNewDay = now === 'told';
    const people = horavaNpcs.filter(
      ({ id }) => id !== 'otto' || !['mimic', 'unmasked', 'calm', 'told'].includes(now),
    );
    const table = isNewDay ? newDayTalks : townTalks;
    this.interactions = [
      ...people.map((npc) => ({
        ...this.addVillager({ ...npc, talks: table[npc.id] ?? npc.talks }, (usual) =>
          this.speak(npc.id, usual),
        ),
        isSpent: () => npc.id === 'otto' && step() === 'first' && this.hasMetOtto,
      })),
      {
        x: 560,
        y: 596,
        label: clockLabels.mimic,
        isActive: () => step() === 'mimic',
        run: async () => {
          await this.tell(mimicLines.again);
          sessionStore.setState({ phase: 'playing' });
          this.leaveTo('Mimic');
        },
      },
      {
        x: HORAVA.tower.x,
        y: HORAVA.tower.y + 26,
        label: clockLabels.tower,
        isActive: () => step() === 'unmasked',
        run: async () => this.leaveTo('Midnight'),
      },
      {
        x: BOAT.x + 44,
        y: BOAT.y - 6,
        label: clockLabels.leave,
        // No meio de um dia que se repete, a balsa volta sempre para o cais.
        isActive: () => !REPEATED.includes(step()),
        run: async () => this.leaveTo('Altoraio'),
      },
      {
        x: BOAT.x + 60,
        y: BOAT.y - 40,
        label: iceLabels.travel,
        isActive: () => step() === 'told',
        run: async () => this.leaveTo('Cristalys'),
      },
      {
        x: 640,
        y: 316,
        label: clockLabels.breakfast,
        isActive: () => {
          const { promised, kept } = progressStore.getState();
          return step() === 'told' && promised.includes('hora') && !kept.includes('hora');
        },
        run: () => this.haveBreakfast(),
      },
    ];
  }

  protected tick(deltaMs: number): void {
    this.drawHands();
    this.partner?.update(deltaMs, this.hero, []);
    this.growlTarget = this.partner?.suspect;
    if (this.isBusy) return;
    if (!this.hasWoken) {
      this.hasWoken = true;
      if (REPEATED.includes(step())) void this.wake();
      else if (step() === 'unmasked') void this.meetHoraAtNight();
      return;
    }
    if (this.pretending !== undefined) {
      this.pretending -= deltaMs;
      if (this.pretending <= 0) {
        this.pretending = undefined;
        void this.unmask(false);
      }
      return;
    }
    if (step() !== 'third') return;
    this.dayLeft -= deltaMs;
    const k = 1 - Math.max(0, this.dayLeft) / DAY_MS;
    this.hour = HOURS.morning + (HOURS.five - HOURS.morning) * k;
    this.dusk.setAlpha(k * k * 0.24);
    if (this.dayLeft <= 0) void this.endThird(false);
  }

  protected override settle(): void {
    if (this.hands) this.drawHands();
  }

  private drawHands(): void {
    const { x, y } = HORAVA.dial;
    const hand = (turn: number, long: number, wide: number) => {
      const angle = turn * Math.PI * 2 - Math.PI / 2;
      this.hands
        .lineStyle(wide, 0x2c2440)
        .lineBetween(x, y, x + Math.cos(angle) * long, y + Math.sin(angle) * long);
    };
    this.hands.clear();
    hand((this.hour % 12) / 12, 20, 5);
    hand(this.hour % 1, 32, 3);
    this.hands.fillStyle(0xc8923c).fillCircle(x, y, 4);
  }

  private async tellOn(lines: readonly DialogueLine[]): Promise<void> {
    await this.tell(lines);
    sessionStore.setState({ phase: 'playing' });
  }

  /** Oito da manhã. De novo. */
  private async wake(): Promise<void> {
    this.isBusy = true;
    const now = step() === 'unseen' ? 'first' : step();
    go(now);
    sessionStore.setState({ phase: 'cutscene' });
    const { hero, partner } = this;
    hero.setPosition(HORAVA.spawn.x, HORAVA.spawn.y);
    partner?.hold(true);
    partner?.villager.settleAt(HORAVA.naya);
    partner?.villager.face('up');
    this.hound?.settleAt({ x: HORAVA.spawn.x - 24, y: HORAVA.spawn.y + 30 });
    this.hound?.act('sit', HORAVA.naya);
    hero.face('up');
    if (now === 'third')
      this.add
        .image(HORAVA.crates.x, HORAVA.crates.y + 22, clockArt('crates'))
        .setOrigin(0.5, 1)
        .setDepth(HORAVA.crates.y + 22);
    this.focus = { x: HORAVA.dial.x, y: HORAVA.dial.y + 60 };
    await this.wait(700);
    for (let i = 0; i < 3; i++) {
      playSound('stomp');
      playSound('shimmer');
      await this.wait(620);
    }
    this.focus = undefined;
    await this.wait(900);
    this.hound?.act(null);
    if (now === 'fourth') return this.slipUp();
    partner?.villager.lookAt(hero);
    await this.tell(mornings[now === 'second' ? 'second' : now === 'third' ? 'third' : 'first']);
    partner?.hold(false);
    sessionStore.setState({ phase: 'playing' });
    if (now === 'third')
      showNotice('Até as cinco', 'Avise o carro, a lâmpada e a torre. Depois, busque Otto.');
    this.isBusy = false;
  }

  private speak(id: string, usual: () => Promise<void>): Promise<void> {
    if (id === 'otto') return this.talkToOtto();
    if (id === 'hora') return this.talkToHora();
    const warning = warnings[id];
    if (step() === 'third' && warning && !this.warned.has(id)) return this.warn(id, warning);
    return usual();
  }

  private async warn(id: string, lines: readonly DialogueLine[]): Promise<void> {
    await this.tellOn(lines);
    this.warned.add(id);
    playSound('notice');
    const left = Object.keys(warnings).length - this.warned.size;
    showNotice(
      left ? `Faltam ${left}` : 'Tudo pronto',
      left ? 'O dia está passando.' : 'Leve Otto até o banco da praça.',
    );
  }

  private async talkToOtto(): Promise<void> {
    const now = step();
    if (now === 'first') {
      await this.tellOn(ottoTalks.first);
      this.hasMetOtto = true;
      if (this.hasMetHora) await this.firstFall();
      return;
    }
    if (now === 'second') {
      await this.tell(ottoTalks.second);
      return this.secondFall();
    }
    if (this.warned.size < Object.keys(warnings).length) return this.tellOn(ottoTalks.notYet);
    await this.tell(ottoTalks.third);
    await this.endThird(true);
  }

  private async talkToHora(): Promise<void> {
    const now = step();
    if (now === 'first') {
      await this.tellOn(horaTalks.first);
      this.hasMetHora = true;
      if (this.hasMetOtto) await this.firstFall();
      return;
    }
    return this.tellOn(now === 'told' ? horaAfter : horaTalks.second);
  }

  /** A tarde cai de uma vez. */
  private async passTime(to: number, ms: number, dusk: number): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    this.tweens.add({ targets: this, hour: to, duration: ms, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: this.dusk, alpha: dusk, duration: ms });
    await this.wait(ms);
  }

  private async firstFall(): Promise<void> {
    this.isBusy = true;
    const { tower } = HORAVA;
    this.focus = { x: tower.x, y: tower.y - 90 };
    await this.passTime(HOURS.five, 2600, 0.3);
    const otto = this.villagerOf('otto');
    otto?.settleAt({ x: tower.x + 58, y: tower.y - 178 });
    otto?.setDepth(this.front - 4);
    otto?.face('left');
    await this.wait(900);
    await this.tell(falls.first.slice(0, 1));
    sessionStore.setState({ phase: 'cutscene' });
    cutMusic();
    playSound('warn');
    if (otto) {
      this.tweens.add({ targets: otto, x: otto.x + 12, angle: 24, duration: 500 });
      await this.wait(520);
      this.tweens.add({ targets: otto, y: tower.y + 40, duration: 620, ease: 'Quad.easeIn' });
    }
    await this.wait(420);
    // A tela apaga antes do chão.
    this.cameras.main.fadeOut(120, 6, 4, 14);
    await this.wait(260);
    playSound('sink');
    await this.wait(900);
    await this.tell(falls.first.slice(1));
    await this.rewindDay('second');
  }

  private async secondFall(): Promise<void> {
    this.isBusy = true;
    const { shop } = HORAVA;
    this.moveVillager('otto', { x: shop.x, y: shop.y + 14 }, true);
    this.focus = { x: shop.x, y: shop.y - 20 };
    await this.passTime(HOURS.five, 2600, 0.3);
    this.villagerOf('otto')?.setVisible(false);
    playSound('click');
    await this.tell(falls.second);
    sessionStore.setState({ phase: 'cutscene' });
    cutMusic();
    this.cameras.main.shake(420, 0.012);
    playSound('gate');
    playSparks(this, { x: shop.x, y: shop.y - 40 }, BRASS_COLORS, 40, shop.y + 20);
    await this.wait(500);
    this.cameras.main.fadeOut(200, 6, 4, 14);
    await this.wait(1100);
    await this.talkInTheDark(horaTalks.tried);
    await this.rewindDay('third');
  }

  /** Deu tudo certo, e não adiantou. Ou não deu tempo. */
  private async endThird(isSafe: boolean): Promise<void> {
    if (this.isBusy) return;
    this.isBusy = true;
    sessionStore.setState({ phase: 'cutscene' });
    const { bench } = HORAVA;
    this.focus = { x: bench.x, y: bench.y - 10 };
    if (isSafe) {
      const otto = this.villagerOf('otto');
      await otto?.walkTo({ x: bench.x, y: bench.y + 6 });
      otto?.setDepth(bench.y + 8);
      this.hero.setPosition(bench.x + 44, bench.y + 14).face('left');
      await this.passTime(HOURS.five, 2400, 0.3);
      await this.tell(falls.third.slice(0, 2));
      sessionStore.setState({ phase: 'cutscene' });
      playSound('heart');
      cutMusic();
      await this.wait(1500);
      otto?.face('down');
      await this.tell(falls.third.slice(2));
    } else {
      cutMusic();
      await this.tell(falls.late);
    }
    this.cameras.main.fadeOut(700, 6, 4, 14);
    await this.wait(1200);
    await this.talkInTheDark(horaTalks.confesses);
    await this.rewindDay('fourth');
  }

  private async talkInTheDark(lines: readonly DialogueLine[]): Promise<void> {
    await this.tell(lines);
    sessionStore.setState({ phase: 'cutscene' });
  }

  /** Meia-noite: os ponteiros andam para trás, e a cidade esquece. */
  private async rewindDay(next: ProgressState['horava']): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    const { dial } = HORAVA;
    this.focus = { x: dial.x, y: dial.y + 50 };
    this.hour = 23.6;
    this.dusk.setFillStyle(0x140c3c).setAlpha(0.5);
    this.hero.setVisible(false);
    await this.wait(700);
    this.cameras.main.fadeIn(500, 6, 4, 14);
    await this.passTime(HOURS.midnight, 900, 0.5);
    playSound('stomp');
    await this.tell([falls.midnight]);
    sessionStore.setState({ phase: 'cutscene' });
    playSound('flicker');
    this.cameras.main.shake(1900, 0.004);
    this.tweens.add({ targets: this, hour: HOURS.morning, duration: 1900, ease: 'Quad.easeIn' });
    this.tweens.add({ targets: this.dusk, alpha: 0, duration: 1900 });
    await this.wait(1900);
    this.cameras.main.flash(400, 255, 244, 210);
    playSound('shimmer');
    await this.wait(260);
    this.hero.setVisible(true);
    go(next);
    this.scene.restart({ arrival: 'walked' });
  }

  /** Ninguém ali tem ontem. O jogo não toca nada, nem destaca a frase. */
  private async slipUp(): Promise<void> {
    cutMusic();
    const naya = this.partner?.villager;
    naya?.lookAt(this.hero);
    await this.wait(700);
    const answer = await this.choose(slip.line, slip.answers);
    if (answer === 0) {
      await this.tell(slip.accused);
      await this.unmask(true);
      return;
    }
    this.partner?.hold(false);
    this.isBusy = false;
    this.pretending = 5200;
    sessionStore.setState({ phase: 'playing' });
  }

  /** O sorriso continua. O resto do rosto cai. */
  private async unmask(isAccused: boolean): Promise<void> {
    this.isBusy = true;
    sessionStore.setState({ phase: 'cutscene' });
    const { partner, hero, hound } = this;
    if (!partner) return;
    partner.hold(true);
    const naya = partner.villager;
    naya.settleAt(this.resolveCollision({ x: hero.x + 46, y: hero.y - 2 }));
    naya.lookAt(hero);
    hero.face('right');
    hound?.settleAt({ x: hero.x - 34, y: hero.y + 10 });
    hound?.act('growl', naya);
    this.focus = { x: naya.x - 12, y: naya.y - 14 };
    if (!isAccused) await this.tell(slip.notices);
    await this.tell(slip.drops);
    sessionStore.setState({ phase: 'cutscene' });
    this.tweens.add({
      targets: this.cameras.main,
      zoom: 2.2,
      duration: 1500,
      ease: 'Sine.easeInOut',
    });
    await this.wait(1700);
    const mask = new Villager(this, { ...mimica, x: naya.x, y: naya.y });
    mask.lookAt(hero);
    mask.setVisible(false);
    // Os dois rostos disputam o mesmo lugar, até um só sobrar.
    for (const ms of [90, 70, 260, 60, 180, 50, 120]) {
      playSound('flicker');
      naya.setVisible(!naya.visible);
      mask.setVisible(!naya.visible);
      await this.wait(ms);
    }
    naya.leave();
    mask.setVisible(true);
    const shard = addGlow(this, mask.x, mask.y - 11, {
      radius: 12,
      alpha: 0.5,
      depth: mask.y + 2,
    });
    this.tweens.add({ targets: shard, alpha: 0.2, duration: 700, yoyo: true, repeat: -1 });
    playSound('heart');
    await this.wait(900);
    await this.tell(slip.truth);
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(800);
    await this.tell(mimicLines.enters);
    sessionStore.setState({ phase: 'cutscene' });
    progressStore.setState({ naya: 'gone', horava: 'mimic' });
    this.cameras.main.fadeOut(600, 6, 4, 14);
    await this.wait(800);
    this.cameras.main.setZoom(1);
    this.scene.start('Mimic', { arrival: 'walked' });
  }

  private async meetHoraAtNight(): Promise<void> {
    this.isBusy = true;
    sessionStore.setState({ phase: 'cutscene' });
    this.dusk.setFillStyle(0x140c3c).setAlpha(0.42);
    const hora = this.villagerOf('hora');
    const home = hora && { x: hora.x, y: hora.y };
    hora?.settleAt({ x: this.hero.x + 40, y: this.hero.y });
    hora?.face('left');
    this.hero.face('right');
    await this.wait(700);
    await this.tellOn(midnightLines.before);
    if (home) this.moveVillager('hora', home);
    showNotice('A torre', 'A Meia-Noite mora no relógio.');
    this.isBusy = false;
  }

  private async haveBreakfast(): Promise<void> {
    await this.tell(breakfast);
    progressStore.setState(({ kept }) => ({ kept: [...kept, 'hora'] }));
    this.reward(300);
    addPulse(this, this.hero.x, this.hero.y - 14, { radius: 80, depth: this.front });
    sessionStore.setState({ phase: 'playing' });
    setSceneSong(this.song);
  }

  /** Cem anos sem chover, e ninguém estava esperando. */
  private rain(): void {
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: -20, max: 520 },
        y: -8,
        speedY: { min: 220, max: 300 },
        speedX: { min: -30, max: -16 },
        lifespan: 1300,
        scaleX: 1,
        scaleY: { min: 4, max: 8 },
        alpha: { min: 0.25, max: 0.6 },
        tint: [0xbcd8f4, 0xffffff],
        frequency: 24,
        advance: 1500,
      })
      .setScrollFactor(0)
      .setDepth(this.front - 1);
  }
}
