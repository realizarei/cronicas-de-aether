import type * as Phaser from 'phaser';
import { hydraReady, nayaReturns, supper } from '@/content/dialogues/chapterFour';
import { coralLabels } from '@/content/dialogues/coral';
import { MARESIA_GIFT, maresiaLines, marinaTalks, seaLabels } from '@/content/dialogues/maraveu';
import { DECKS, MARAVEU, MARAVEU_FLOOR, MARAVEU_PROPS } from '@/content/maps/maraveu';
import { maraveuNpcs } from '@/content/npcs/maraveu';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { gainItem, isBlessedByMaresia, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { Villager } from '../entities/Villager';
import { FOAM_COLORS, seaArt } from '../sea/art';
import { BreathGame } from '../sea/BreathGame';
import { FACE_FRAME } from '../sea/face';
import { HarborLife } from '../sea/HarborLife';
import { laughTogether } from '../sea/laughter';
import { haveSupper } from '../sea/Supper';
import { Swimmer } from '../sea/Swimmer';
import { Tide } from '../sea/Tide';
import { AdventureScene, type Arrival } from './AdventureScene';
import { isOnDeck, resolveMaraveuCollision } from './seaLayout';

const SWIM_SPEED = 0.8;
const PRAY_XP = 160;
const AQUA = 0x7be8dc;
const state = () => progressStore.getState().maraveu;

/** Maravéu: uma cidade de conveses, com uma praça que ora é chão, ora é mar. */
export class MaraveuScene extends AdventureScene {
  protected readonly area = MARAVEU;
  protected override readonly respawn = 'Maraveu';
  private tide!: Tide;
  private swimmer!: Swimmer;
  private shell!: Phaser.GameObjects.Image;
  private breath: BreathGame | undefined;
  private hasLost = false;
  private life!: HarborLife;
  /** Falta ela vir correndo. */
  private isNayaDue = false;

  constructor() {
    super('Maraveu');
  }

  override preload(): void {
    super.preload();
    const kinds = [
      'harbor',
      'water',
      'shell-open',
      'buoy',
      ...DECKS.map(({ name }) => `deck-${name}`),
      ...[...MARAVEU_FLOOR, ...MARAVEU_PROPS].map(({ kind }) => kind),
    ];
    for (const kind of new Set(kinds)) this.load.image(seaArt(kind), `assets/sea/${kind}.png`);
    for (const name of ['table', 'dish-full', 'dish-empty'])
      this.load.image(seaArt(name), `assets/sea/${name}.png`);
    HarborLife.preload(this);
    this.load.spritesheet(seaArt('maresia'), 'assets/sea/maresia.png', FACE_FRAME);
    for (const npc of maraveuNpcs) Villager.preload(this, npc);
  }

  protected spawnPoint(arrival: Arrival): Point {
    const { buoy, spawn } = MARAVEU;
    return arrival === 'returned' ? { x: buoy.x + 40, y: buoy.y + 4 } : spawn;
  }

  protected resolveCollision(point: Point): Point {
    return resolveMaraveuCollision(point);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    heroVitals.restore();
    this.breath = undefined;
    this.hasLost = false;
    this.isNayaDue = progressStore.getState().naya === 'friend';
    if (state() === 'unseen' || state() === 'adrift')
      progressStore.setState({ maraveu: 'arrived' });
    this.add.image(0, 0, seaArt('harbor')).setOrigin(0);
    for (const { kind, x, y } of MARAVEU_FLOOR)
      this.add.image(x, y, seaArt(kind)).setOrigin(0.5, 1).setDepth(0.3);
    for (const { name, left, right, bottom } of DECKS)
      this.add
        .image((left + right) / 2, bottom + 46, seaArt(`deck-${name}`))
        .setOrigin(0.5, 1)
        .setDepth(Tide.DEPTH + 0.2);
    for (const { kind, x, y } of MARAVEU_PROPS) {
      const image = this.add.image(x, y, seaArt(kind)).setOrigin(0.5, 1).setDepth(y);
      if (kind === 'shell') this.shell = image;
      if (kind === 'lantern')
        addGlow(this, x, y - 56, { radius: 44, alpha: 0.5, depth: y + 1, color: 0xffd27a });
    }
    this.placeBuoy();
    this.tide = new Tide(this, MARAVEU, 0, this.front);
    this.swimmer = new Swimmer(this, this.hero);
    this.life = new HarborLife(this, MARAVEU, this.front);
    for (const [x, y] of [
      [520, 612],
      [446, 118],
      [596, 118],
      [214, 352],
      [832, 352],
    ] as const)
      this.life.hang(x, y, y + 190);
    const { shell, buoy } = MARAVEU;
    const spot = { x: shell.x, y: shell.y + 14 };
    this.interactions = [
      ...maraveuNpcs.map((npc) => this.addVillager(npc, this.speechOf(npc.id))),
      {
        ...spot,
        label: seaLabels.dive,
        isActive: () => this.tide.level > 0.9 && state() === 'heard',
        run: () => this.dive(),
      },
      {
        ...spot,
        label: seaLabels.knock,
        isActive: () => this.tide.level <= 0.9 && state() === 'heard',
        run: () => this.talk('', maresiaLines.shut),
      },
      {
        x: 596,
        y: 176,
        label: seaLabels.back,
        isActive: () => state() === 'finished',
        run: async () => {
          playSound('wave');
          this.leaveTo('Ambarra', 'sailed');
        },
      },
      {
        ...buoy,
        label: coralLabels.travel,
        isActive: () => state() === 'finished',
        run: async () => {
          playSound('splash');
          this.leaveTo('Coral');
        },
      },
    ];
  }

  protected tick(deltaMs: number): void {
    if (this.isNayaDue) {
      this.isNayaDue = false;
      void this.meetNaya();
      return;
    }
    this.tide.update(deltaMs);
    this.life.update(deltaMs);
    const depth = isOnDeck(this.hero) ? 0 : this.tide.level;
    this.swimmer.update(deltaMs, depth);
    this.controller.wading = depth > 0.5 && !isBlessedByMaresia() ? SWIM_SPEED : 1;
    if (this.hero.y < MARAVEU.exitY) this.leaveTo('Reef', 'returned');
  }

  protected override settle(deltaMs: number): void {
    this.life?.update(Math.min(deltaMs, 50));
    if (this.breath && !this.breath.update(Math.min(deltaMs, 50))) this.breath = undefined;
  }

  /** A boia balança com a água e acende quando o caminho está aberto. */
  private placeBuoy(): void {
    const { x, y } = MARAVEU.buoy;
    const buoy = this.add.image(x, y, seaArt('buoy')).setOrigin(0.5, 1).setDepth(y);
    this.tweens.add({
      targets: buoy,
      angle: { from: -4, to: 4 },
      duration: 1700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    addGlow(this, x, y - 72, { radius: 40, alpha: 0.55, depth: y + 1, color: 0xffd27a });
  }

  private speechOf(id: string): ((usual: () => Promise<void>) => Promise<void>) | undefined {
    if (id === 'marina') return () => this.talkToMarina();
    return undefined;
  }

  private async talkToMarina(): Promise<void> {
    const now = state();
    if (now === 'unseen' || now === 'adrift') return;
    if (now === 'prayed') return this.celebrate();
    const { coral, hydra } = progressStore.getState();
    if (coral === 'told' && (hydra === 'unseen' || hydra === 'met')) {
      await this.tell(hydraReady);
      sessionStore.setState({ phase: 'playing' });
      playSound('wave');
      this.leaveTo('Hydra');
      return;
    }
    await this.talk('Capitã Marina', marinaTalks[now]);
    if (now === 'arrived') progressStore.setState({ maraveu: 'heard' });
  }

  /** Naya aparece correndo, e a cidade inteira ri da frase dela. */
  private async meetNaya(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    const naya = this.villagerOf('naya');
    if (!naya) return;
    const home = { x: naya.x, y: naya.y };
    const { hero } = this;
    await this.wait(500);
    naya.settleAt({ x: hero.x - 104, y: hero.y + 26 });
    playSound('notice');
    await naya.walkTo({ x: hero.x - 30, y: hero.y + 6 });
    naya.lookAt(hero);
    hero.face('left');
    await this.tell(nayaReturns.calls);
    sessionStore.setState({ phase: 'cutscene' });
    await laughTogether(this, [hero, naya], (ms) => this.wait(ms));
    await this.tell(nayaReturns.after);
    gainItem('mapa');
    playSound('shimmer');
    showNotice('Mapa novo da Naya', 'Do recife até Aurora.');
    progressStore.setState({ naya: 'found' });
    await this.wait(700);
    await naya.walkTo({ x: hero.x - 120, y: hero.y + 26 });
    naya.settleAt(home);
    sessionStore.setState({ phase: 'playing' });
  }

  private async celebrate(): Promise<void> {
    await this.tell(supper.invite);
    await haveSupper({
      scene: this,
      hero: this.hero,
      front: this.front,
      tell: (lines) => this.tell(lines),
      choose: (line, options) => this.choose(line, options),
      wait: (ms) => this.wait(ms),
      villager: (id) => this.villagerOf(id),
      look: (at) => {
        this.focus = at;
      },
    });
    progressStore.setState({ maraveu: 'finished' });
    sessionStore.setState({ phase: 'playing' });
  }

  /** Prende a respiração com a deusa, até alguém rir. */
  private async dive(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    const { shell } = MARAVEU;
    const { width, height } = this.scale;
    await this.hero.walkTo(shell.x, shell.y + 20);
    this.hero.face('up');
    playSound('splash');
    playSparks(this, { x: this.hero.x, y: this.hero.y - 8 }, FOAM_COLORS, 30, this.front);
    const deep = this.add
      .rectangle(0, 0, width, height, 0x1d5f96)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(this.front)
      .setAlpha(0);
    this.tweens.add({ targets: deep, alpha: 0.72, duration: 900 });
    this.shell.setTexture(seaArt('shell-open'));
    const glow = addGlow(this, shell.x, shell.y - 56, {
      radius: 120,
      alpha: 0.7,
      depth: this.front + 0.5,
      color: AQUA,
    });
    this.focus = { x: shell.x, y: shell.y - 20 };
    await this.wait(1100);
    await this.say(this.hasLost ? maresiaLines.again : maresiaLines.hello);
    let game: BreathGame | undefined;
    const won = await new Promise<boolean>((resolve) => {
      game = new BreathGame(this, { x: shell.x, y: shell.y - 40 }, this.front, resolve);
      this.breath = game;
      this.events.once('shutdown', () => game?.release());
    });
    game?.laugh();
    playSound(won ? 'notice' : 'pop');
    this.cameras.main.shake(300, 0.004);
    await this.wait(1100);
    await this.say(won ? maresiaLines.won : maresiaLines.lost);
    game?.leave();
    this.tweens.add({ targets: [deep, glow], alpha: 0, duration: 700 });
    await this.wait(800);
    deep.destroy();
    glow.destroy();
    this.shell.setTexture(seaArt('shell'));
    this.focus = undefined;
    this.hasLost = !won;
    if (won) {
      for (const radius of [70, 130])
        addPulse(this, this.hero.x, this.hero.y - 14, { radius, depth: this.front, color: AQUA });
      progressStore.setState({ maraveu: 'prayed' });
      this.reward(PRAY_XP);
    }
    sessionStore.setState({ phase: 'playing' });
    if (won) showNotice(MARESIA_GIFT.name, MARESIA_GIFT.description);
  }

  private async say(lines: readonly string[]): Promise<void> {
    await this.talk('Maresia', lines);
    sessionStore.setState({ phase: 'cutscene' });
  }
}
