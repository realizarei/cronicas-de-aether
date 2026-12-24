import type * as Phaser from 'phaser';
import {
  brunnaTalks,
  iceLabels,
  iceTalks,
  reflexLines,
  sharedMap,
  statueLines,
} from '@/content/dialogues/chapterNine';
import { vesperLines } from '@/content/dialogues/chapterTen';
import { CRISTALYS, ICE_PROPS } from '@/content/maps/cristalys';
import { BEDS } from '@/content/maps/dream';
import { cristalysNpcs } from '@/content/npcs/cristalys';
import { scarredVesper } from '@/content/npcs/mine';
import type { DialogueLine } from '@/core/dialogue/types';
import type { Point } from '@/core/movement/ellipse';
import { cutMusic, setMuffled, setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { type ProgressState, progressStore, promise } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { Villager } from '../entities/Villager';
import { ICE_COLORS, iceArt } from '../ice/art';
import { skyArt } from '../sky/art';
import type { HeroMove } from '../systems/HeroController';
import { Partner } from '../systems/Partner';
import { AdventureScene, type Arrival } from './AdventureScene';
import { resolveIceCollision } from './iceLayout';

const step = () => progressStore.getState().cristalys;
const go = (cristalys: ProgressState['cristalys']) => progressStore.setState({ cristalys });
const isShut = () => ['unseen', 'statue'].includes(step());
const BOAT: Point = { x: 486, y: 890 };
/** Dentro da cidade, a Jarl fica na porta do salão. */
const BRUNNA_HOME: Point = { x: 570, y: 312 };
const TENT = BEDS.Cristalys as Point;
const LIGHTS = [0xffe27a, 0x9fe8ff, 0xffffff, 0x74e4f8, 0xffb070];
const hasJustWoken = () => progressStore.getState().soniria === 'woke';

/** Cristalys, de fora para dentro. */
export class CristalysScene extends AdventureScene {
  protected readonly area = CRISTALYS;
  protected override readonly respawn = 'Cristalys';
  private partner: Partner | undefined;
  private isBusy = false;
  private gate!: Phaser.GameObjects.Image;
  /** Vésper já correu, e falta o herói tentar. */
  private isTrying = false;

  constructor() {
    super('Cristalys');
  }

  override preload(): void {
    super.preload();
    for (const kind of new Set(ICE_PROPS.map((prop) => prop.kind)))
      this.load.image(iceArt(kind), `assets/ice/${kind}.png`);
    for (const name of ['city', 'gate', 'gate-open', 'hatch'])
      this.load.image(iceArt(name), `assets/ice/${name}.png`);
    this.load.image(skyArt('kite-boat'), 'assets/sky/kite-boat.png');
    Partner.preload(this);
    Villager.preload(this, scarredVesper);
    for (const npc of cristalysNpcs) Villager.preload(this, npc);
  }

  protected spawnPoint(arrival: Arrival): Point {
    if (hasJustWoken()) return { x: TENT.x, y: TENT.y + 30 };
    if (step() === 'known') return { x: CRISTALYS.camp.x - 46, y: CRISTALYS.camp.y + 8 };
    if (arrival === 'returned') return { x: CRISTALYS.hatch.x - 60, y: CRISTALYS.hatch.y + 34 };
    if (arrival === 'fallen' && !isShut()) return { x: 640, y: 380 };
    return CRISTALYS.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return resolveIceCollision(point, isShut(), this.people);
  }

  private get people(): readonly Point[] {
    return cristalysNpcs.flatMap(({ id }) => this.villagerOf(id) ?? []);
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
    this.isTrying = false;
    this.events.once('shutdown', () => setMuffled(false));
    this.add.image(0, 0, iceArt('city')).setOrigin(0);
    for (const { kind, x, y } of ICE_PROPS) {
      this.add.image(x, y, iceArt(kind)).setOrigin(0.5, 1).setDepth(y);
      if (kind === 'blue-fire')
        addGlow(this, x, y - 40, { radius: 66, alpha: 0.6, depth: y + 1, color: 0x74e4f8 });
      if (kind === 'ice-house')
        addGlow(this, x, y - 20, { radius: 48, alpha: 0.5, depth: y + 1, color: 0xffb070 });
      if (kind === 'jarl-hall')
        addGlow(this, x, y - 44, { radius: 110, alpha: 0.35, depth: y + 1, color: 0x9fe8ff });
    }
    const { gate, hatch } = CRISTALYS;
    this.gate = this.add
      .image(gate.x, gate.y, iceArt(isShut() ? 'gate' : 'gate-open'))
      .setOrigin(0.5, 1)
      // Aberto, passa-se por baixo dele.
      .setDepth(isShut() ? gate.y : gate.y - 60);
    this.add.image(hatch.x, hatch.y, iceArt('hatch')).setDepth(1);
    this.add.image(BOAT.x, BOAT.y, skyArt('kite-boat')).setOrigin(0.5, 1).setDepth(BOAT.y);
    this.partner = Partner.join(this, this.hero, this.barks);
    this.buildTalks();
    this.snow();
  }

  private buildTalks(): void {
    const { statue, hatch, lake } = CRISTALYS;
    this.interactions = [
      ...cristalysNpcs.map((npc) => {
        const at = npc.id === 'brunna' && !isShut() ? BRUNNA_HOME : npc;
        return this.addVillager(
          { ...npc, x: at.x, y: at.y, talks: iceTalks[npc.id] ?? npc.talks },
          npc.id === 'brunna' ? () => this.talkToBrunna() : undefined,
        );
      }),
      {
        x: statue.x,
        y: statue.y + 8,
        label: iceLabels.statue,
        run: () => this.lookAtStatue(),
      },
      {
        x: hatch.x,
        y: hatch.y + 20,
        label: iceLabels.hatch,
        isActive: () => ['inside', 'guardian', 'freed'].includes(step()),
        run: async () => this.leaveTo('Prison'),
      },
      {
        x: lake.x,
        y: lake.y + 20,
        label: iceLabels.lake,
        isActive: () => step() === 'mirror',
        run: async () => this.leaveTo('Mirror'),
      },
      {
        x: CRISTALYS.camp.x + 40,
        y: CRISTALYS.camp.y + 10,
        label: iceLabels.map,
        isActive: () => {
          const { promised, kept } = progressStore.getState();
          return step() === 'told' && promised.includes('naya') && !kept.includes('naya');
        },
        run: () => this.drawTogether(),
      },
      {
        x: BOAT.x + 44,
        y: BOAT.y - 12,
        label: iceLabels.leave,
        run: async () => this.leaveTo('Horava'),
      },
    ].map((item) => ({
      ...item,
      // Recém-acordado, não se vai a lugar nenhum.
      isActive: () => !hasJustWoken() && (item.isActive?.() ?? true),
    }));
  }

  protected tick(deltaMs: number): void {
    this.partner?.update(deltaMs, this.hero, []);
    this.growlTarget = this.partner?.suspect;
    if (step() === 'known' && !this.isBusy) void this.shareMap();
    if (hasJustWoken() && !this.isBusy) void this.wake();
  }

  private async tellOn(lines: readonly DialogueLine[]): Promise<void> {
    await this.tell(lines);
    sessionStore.setState({ phase: 'playing' });
  }

  private async talkToBrunna(): Promise<void> {
    const now = step();
    if (now === 'unseen') {
      playSound('gate');
      this.cameras.main.shake(260, 0.006);
      await this.tellOn(brunnaTalks.locks);
      go('statue');
      return;
    }
    if (now === 'statue') return this.tellOn(brunnaTalks.locks.slice(1));
    if (now === 'inside' || now === 'guardian') return this.tellOn(brunnaTalks.hatch);
    if (now === 'found') {
      await this.tellOn(brunnaTalks.freed);
      go('mirror');
      return;
    }
    if (now === 'mirror') return this.tellOn(brunnaTalks.freed.slice(1));
    return this.tellOn(now === 'told' ? brunnaTalks.told : brunnaTalks.hatch);
  }

  /** É uma estátua de gelo. Não é estátua. */
  private async lookAtStatue(): Promise<void> {
    const { statue, gate } = CRISTALYS;
    const isFirst = step() === 'statue';
    if (isFirst) {
      sessionStore.setState({ phase: 'cutscene' });
      setMuffled(true);
      this.focus = { x: statue.x, y: statue.y - 46 };
      this.tweens.add({
        targets: this.cameras.main,
        zoom: 2,
        duration: 1700,
        ease: 'Sine.easeInOut',
      });
      await this.wait(2100);
    }
    await this.tell(statueLines);
    if (!isFirst) {
      sessionStore.setState({ phase: 'playing' });
      return;
    }
    sessionStore.setState({ phase: 'cutscene' });
    // Uma respiração, por dentro do gelo.
    const breath = this.add
      .ellipse(statue.x, statue.y - 58, 9, 6, 0xffffff, 0.8)
      .setDepth(statue.y + 1);
    this.tweens.add({ targets: breath, scale: 2.2, alpha: 0, duration: 1900 });
    playSound('heart');
    await this.wait(2100);
    breath.destroy();
    setMuffled(false);
    this.tweens.add({ targets: this.cameras.main, zoom: 1, duration: 900 });
    const brunna = this.villagerOf('brunna');
    await brunna?.walkTo({ x: this.hero.x + 40, y: this.hero.y });
    brunna?.lookAt(this.hero);
    this.focus = undefined;
    await this.tell(brunnaTalks.looked);
    sessionStore.setState({ phase: 'cutscene' });
    this.focus = { x: gate.x, y: gate.y - 20 };
    await this.wait(700);
    playSound('gate');
    this.cameras.main.shake(900, 0.008);
    playSparks(this, { x: gate.x, y: gate.y - 50 }, ICE_COLORS, 50, gate.y + 2);
    this.gate.setTexture(iceArt('gate-open')).setDepth(gate.y - 60);
    go('inside');
    await this.wait(1100);
    this.moveVillager('brunna', BRUNNA_HOME);
    this.focus = undefined;
    this.reward(140);
    sessionStore.setState({ phase: 'playing' });
  }

  /** Naquela noite. Depois, o lago. */
  private async shareMap(): Promise<void> {
    this.isBusy = true;
    sessionStore.setState({ phase: 'cutscene' });
    const { hero, partner } = this;
    const { camp } = CRISTALYS;
    const night = this.add
      .rectangle(0, 0, CRISTALYS.width, CRISTALYS.height, 0x0a0c34, 0.5)
      .setOrigin(0)
      .setDepth(this.front - 3);
    const fire = this.add
      .image(camp.x, camp.y + 8, iceArt('blue-fire'))
      .setOrigin(0.5, 1)
      .setDepth(camp.y + 8);
    const glow = addGlow(this, camp.x, camp.y - 30, {
      radius: 120,
      alpha: 0.7,
      depth: this.front - 2,
      color: 0x74e4f8,
    });
    partner?.hold(true);
    const naya = partner?.villager;
    naya?.settleAt({ x: camp.x + 46, y: camp.y + 8 });
    naya?.face('left');
    hero.face('right');
    this.hound?.settleAt({ x: camp.x + 86, y: camp.y + 18 });
    this.hound?.act('lie', camp);
    this.focus = { x: camp.x, y: camp.y + 26 };
    setSceneSong('truth');
    await this.wait(2200);
    await this.tell(sharedMap.offers);
    sessionStore.setState({ phase: 'cutscene' });
    const sheet = this.add
      .rectangle(camp.x + 30, camp.y + 18, 20, 14, 0xfffaf0)
      .setStrokeStyle(1, 0xc8a878)
      .setDepth(camp.y + 40);
    this.tweens.add({ targets: sheet, x: camp.x - 26, duration: 900, ease: 'Sine.easeOut' });
    await this.wait(1200);
    await this.tell(sharedMap.asks);
    if ((await this.choose(sharedMap.promise, sharedMap.answers)) === 0) promise('naya');
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(1300);
    this.cameras.main.fadeOut(900, 6, 6, 24);
    await this.wait(1100);
    for (const part of [fire, glow, sheet]) part.destroy();
    await this.lastWords();
    night.destroy();
    partner?.hold(false);
    this.hound?.act(null);
    this.focus = undefined;
    sessionStore.setState({ phase: 'playing' });
    this.isBusy = false;
  }

  /** Vésper leva tudo. */
  private async wake(): Promise<void> {
    this.isBusy = true;
    sessionStore.setState({ phase: 'cutscene' });
    const { hero } = this;
    cutMusic();
    hero.setPosition(TENT.x, TENT.y + 30).setAngle(90);
    const vesper = new Villager(this, { ...scarredVesper, x: TENT.x + 58, y: TENT.y + 34 });
    vesper.lookAt(hero);
    const lights = LIGHTS.map((color, i) =>
      addGlow(this, vesper.x - 10 + i * 5, vesper.y - 16 - (i % 2) * 5, {
        radius: 14,
        alpha: 0.95,
        depth: vesper.y + 1,
        color,
      }),
    );
    this.focus = { x: TENT.x + 28, y: TENT.y + 20 };
    await this.wait(1400);
    await this.tell(vesperLines.wakes);
    sessionStore.setState({ phase: 'cutscene' });
    this.tweens.add({ targets: hero, angle: 0, duration: 900, ease: 'Back.easeOut' });
    await this.wait(1100);
    hero.face('right');
    setSceneSong('truth');
    await this.tell(vesperLines.cries.slice(0, 1));
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(700);
    await this.tell(vesperLines.cries.slice(1));
    sessionStore.setState({ phase: 'cutscene' });
    for (const light of lights)
      this.tweens.add({ targets: light, x: light.x + 260, y: light.y + 170, duration: 2000 });
    playSound('shimmer');
    this.focus = undefined;
    await vesper.walkTo({ x: vesper.x + 260, y: vesper.y + 170 });
    vesper.leave();
    for (const light of lights) light.destroy();
    setSceneSong(this.song);
    this.isTrying = true;
    sessionStore.setState({ phase: 'playing' });
  }

  protected override onHeroMove(move: HeroMove): void {
    if (move === 'hollow' && this.isTrying) void this.nothingAnswers();
  }

  /** O jogador tenta, e nada responde. */
  private async nothingAnswers(): Promise<void> {
    this.isTrying = false;
    sessionStore.setState({ phase: 'cutscene' });
    cutMusic();
    playSound('heart');
    await this.wait(900);
    await this.tell(vesperLines.hollow);
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(700);
    progressStore.setState({ soniria: 'told' });
    showNotice(vesperLines.prize.title, vesperLines.prize.text);
    await this.wait(4200);
    setSceneSong(this.song);
    // A barraca agora leva a outros lugares.
    this.scene.restart({ arrival: 'walked', inBed: true });
  }

  /** O Reflexo está virando água. Ainda ri. */
  private async lastWords(): Promise<void> {
    const { hero, partner } = this;
    const { lake } = CRISTALYS;
    cutMusic();
    partner?.villager.settleAt({ x: lake.x + 150, y: lake.y + 40 });
    this.hound?.settleAt({ x: lake.x + 116, y: lake.y + 52 });
    hero.setPosition(lake.x + 46, lake.y + 20).face('left');
    const pool = this.add.ellipse(lake.x - 6, lake.y + 22, 62, 22, 0x4290c8, 0.75).setDepth(2);
    const other = this.add
      .image(lake.x - 6, lake.y + 24, hero.texture.key, 0)
      .setOrigin(0.5, 1)
      .setTint(0x8fd8ff)
      .setAlpha(0.75)
      .setDepth(lake.y + 24);
    this.focus = { x: lake.x + 20, y: lake.y + 30 };
    this.cameras.main.fadeIn(900, 6, 6, 24);
    this.tweens.add({ targets: other, scaleY: 0.55, duration: 7000 });
    this.tweens.add({ targets: pool, scale: 1.6, duration: 7000 });
    await this.wait(1700);
    await this.tell(reflexLines.hook.slice(0, 1));
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(1000);
    await this.tell(reflexLines.hook.slice(1));
    sessionStore.setState({ phase: 'cutscene' });
    playSound('sink');
    this.tweens.add({ targets: [other, pool], alpha: 0, scaleX: 1.8, scaleY: 0.05, duration: 900 });
    await this.wait(1600);
    go('told');
    playSound('skill');
    for (const radius of [50, 100])
      addPulse(this, hero.x, hero.y - 14, { radius, depth: this.front, color: 0x74c4ea });
    showNotice(reflexLines.prize.title, reflexLines.prize.text);
    await this.wait(4200);
    other.destroy();
    pool.destroy();
    setSceneSong(this.song);
  }

  /** A primeira piada desde o gelo. */
  private async drawTogether(): Promise<void> {
    this.partner?.villager.lookAt(this.hero);
    await this.tell(sharedMap.draws);
    progressStore.setState(({ kept }) => ({ kept: [...kept, 'naya'] }));
    this.reward(340);
    addPulse(this, this.hero.x, this.hero.y - 14, { radius: 80, depth: this.front });
    sessionStore.setState({ phase: 'playing' });
  }

  private snow(): void {
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: -40, max: 520 },
        y: -8,
        speedY: { min: 18, max: 48 },
        speedX: { min: -26, max: 10 },
        lifespan: 9000,
        scale: { min: 1, max: 2.4 },
        alpha: { min: 0.4, max: 1 },
        tint: [0xffffff, 0xd8ecff],
        frequency: 60,
        advance: 9000,
      })
      .setScrollFactor(0)
      .setDepth(this.front - 1);
  }
}
