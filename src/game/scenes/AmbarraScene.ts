import * as Phaser from 'phaser';
import {
  AMETH_GIFT,
  amethPrayer,
  dornaBack,
  kadirOnMine,
  kadirTalks,
  statueLines,
} from '@/content/dialogues/ambarra';
import { rainLines } from '@/content/dialogues/azhar';
import { samirOnStatue } from '@/content/dialogues/chapterThree';
import { nayaInvites, seaLabels } from '@/content/dialogues/maraveu';
import { barnabeTalks, oasisLabels } from '@/content/dialogues/oasis';
import {
  AMBARRA,
  AMBARRA_PROPS,
  CANOPIES,
  FALLEN_HOUSES,
  MIRRORS,
  SUN_BEAM,
} from '@/content/maps/ambarra';
import { ambarraNpcs } from '@/content/npcs/ambarra';
import { barnabe } from '@/content/npcs/oasis';
import type { Point } from '@/core/movement/ellipse';
import { type Mirror, traceBeam } from '@/core/puzzle/beam';
import { setSceneSong } from '@/shared/audio/music';
import { playBell, playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import {
  isAzharCalm,
  isBlessedByAmeth,
  isForgeAsleep,
  isMineOpen,
  progressStore,
} from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { Afternoon } from '../ambarra/Afternoon';
import { ambarraArt, SAND_COLORS } from '../ambarra/art';
import { Rain } from '../ambarra/Rain';
import { danceInRain } from '../ambarra/RainDance';
import { playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow, addPulse, GOLD } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { Villager } from '../entities/Villager';
import { mineArt } from '../mine/art';
import { oasisArt } from '../oasis/art';
import { openPanel } from '../systems/openPanel';
import { AdventureScene, type Arrival, type Interaction } from './AdventureScene';
import { MIRROR_FOOT, resolveAmbarraCollision } from './ambarraLayout';

const FIRE = 0xffab45;
const RAIN_XP = 200;
/** Dorna está na mina, do dia em que ela abre até a volta. */
const isDornaBelow = () => isMineOpen() && !isForgeAsleep();
/** Naya embarca para Maravéu e não volta. */
const hasSailed = () => progressStore.getState().maraveu !== 'unseen';
const awayFromCity = () => [...(isDornaBelow() ? ['dorna'] : []), ...(hasSailed() ? ['naya'] : [])];
const BEAM_RANGE = 190;
const CITY = { x: AMBARRA.width / 2, y: 660, rx: 440, ry: 380 };
const CANOPY = { half: 104, up: 64, down: 20, hidden: 0.2 };
const flip = (tilt: Mirror['tilt']) => (tilt === '/' ? '\\' : '/');
const mirrorArt = (tilt: Mirror['tilt']) => ambarraArt(tilt === '/' ? 'mirror-up' : 'mirror-down');
/** Uma nota mais alta a cada espelho que a luz alcança. */
const NOTES = [392, 440, 493.88, 587.33, 659.25, 783.99];

/** A tarde com Naya: depois da mina e antes do barco. */
const isTeaTime = () => {
  const { mine, tea, oasis } = progressStore.getState();
  return mine === 'told' && tea === 'before' && oasis === 'unseen';
};

/** Âmbarra, a cidade-bazar: panos sobre as ruas, um sultão falante e um templo que se abre com luz. */
export class AmbarraScene extends AdventureScene {
  protected readonly area = AMBARRA;
  private canopies: { image: Phaser.GameObjects.Image; x: number; y: number }[] = [];
  private mirrors: Mirror[] = [];
  private beam!: Phaser.GameObjects.Graphics;
  private sparkle!: Phaser.GameObjects.Image;
  private temple!: Phaser.GameObjects.Image;
  private solved = false;
  private hasHeardSamir = false;
  /** A festa da chuva, esperando o jogador poder andar. */
  private isRainDue = false;
  private cistern!: Phaser.GameObjects.Image;
  private rubble!: Phaser.GameObjects.Image;
  private time0 = 0;

  constructor() {
    super('Ambarra');
  }

  override preload(): void {
    super.preload();
    const kinds = new Set([...AMBARRA_PROPS, ...CANOPIES].map(({ kind }) => kind));
    for (const kind of [
      'carpet',
      'mannequin',
      'puddle',
      'house-dome-fallen',
      'house-tall-fallen',
      'house-flat-fallen',
      'city',
      'temple-lit',
      'cistern-full',
      'mirror-up',
      'mirror-down',
      ...kinds,
    ])
      this.load.image(ambarraArt(kind), `assets/ambarra/${kind}.png`);
    for (const kind of ['gate', 'gate-shut'])
      this.load.image(mineArt(kind), `assets/mine/${kind}.png`);
    this.load.image(oasisArt('sand-boat'), 'assets/oasis/sand-boat.png');
    for (const npc of [...ambarraNpcs, barnabe]) Villager.preload(this, npc);
  }

  protected spawnPoint(arrival: Arrival): Point {
    if (arrival === 'lowered') return { x: AMBARRA.plaza.x, y: AMBARRA.plaza.y + 68 };
    if (arrival === 'sailed') return { x: barnabe.x + 34, y: barnabe.y - 6 };
    if (arrival === 'returned') return { x: AMBARRA.mine.x, y: AMBARRA.mine.y + 22 };
    return AMBARRA.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return resolveAmbarraCollision(point, awayFromCity());
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    heroVitals.restore();
    const { ambarra } = progressStore.getState();
    if (ambarra === 'unseen' || ambarra === 'crossing')
      progressStore.setState({ ambarra: 'arrived' });
    this.solved = isBlessedByAmeth();
    this.add.image(0, 0, ambarraArt('city')).setOrigin(0);
    const fallen = FALLEN_HOUSES.slice(0, progressStore.getState().fallenHouses);
    for (const { kind, x, y } of AMBARRA_PROPS) {
      const look =
        kind === 'temple' && this.solved
          ? 'temple-lit'
          : kind === 'cistern' && progressStore.getState().azhar === 'told'
            ? 'cistern-full'
            : fallen.some((house) => house.x === x && house.y === y)
              ? `${kind}-fallen`
              : kind;
      const image = this.add.image(x, y, ambarraArt(look)).setOrigin(0.5, 1).setDepth(y);
      if (kind === 'temple') this.temple = image;
      if (kind === 'cistern') this.cistern = image;
      if (kind === 'brazier') this.addFire(x, y - 44, y);
      if (kind === 'stall-lamp')
        addGlow(this, x, y - 32, { radius: 44, alpha: 0.4, depth: y + 1, color: FIRE });
    }
    this.canopies = CANOPIES.map(({ kind, x, y }) => ({
      x,
      y,
      image: this.add
        .image(x, y, ambarraArt(kind))
        .setOrigin(0.5, 1)
        .setDepth(y + CANOPY.down),
    }));
    this.addMineGate();
    const { dock } = AMBARRA;
    this.add.image(dock.x, dock.y, oasisArt('sand-boat')).setOrigin(0.5, 1).setDepth(dock.y);
    const turning = this.addMirrors();
    this.interactions = [
      ...ambarraNpcs
        .filter(({ id }) => !awayFromCity().includes(id))
        .map((npc) => this.addVillager(npc, this.speechOf(npc.id))),
      this.addVillager(barnabe, () => this.talk(barnabe.name, barnabeTalks.ask)),
      ...turning,
      {
        x: dock.x + 34,
        y: dock.y - 26,
        label: oasisLabels.board,
        isActive: () => progressStore.getState().mine === 'told' && !isTeaTime(),
        run: async () => {
          playSound('wind');
          this.leaveTo('Oasis', 'sailed');
        },
      },
      {
        x: dock.x - 46,
        y: dock.y + 14,
        label: seaLabels.sail,
        isActive: () => progressStore.getState().maraveu === 'finished',
        run: async () => {
          playSound('wave');
          this.leaveTo('Maraveu', 'sailed');
        },
      },
      {
        x: AMBARRA.mine.x,
        y: AMBARRA.mine.y + 8,
        label: 'Descer para a mina',
        isActive: isMineOpen,
        run: async () => this.leaveTo('Mine'),
      },
      {
        x: AMBARRA.statue.x,
        y: AMBARRA.statue.y + 16,
        label: 'Olhar a estátua',
        run: async () => {
          await this.talk('Estátua', statueLines);
          await this.glimpse('statue');
        },
      },
    ];
    this.isRainDue = progressStore.getState().azhar === 'calm';
    if (progressStore.getState().azhar === 'told') new Rain(this, CITY, this.front, 0);
    this.createAir();
  }

  protected tick(deltaMs: number): void {
    if (this.isRainDue) {
      this.isRainDue = false;
      void this.welcomeRain();
      return;
    }
    if (this.hero.y > AMBARRA.exitY) this.leaveTo('Dunes', 'returned');
    this.settle(deltaMs);
  }

  protected override settle(deltaMs: number): void {
    this.time0 += deltaMs;
    this.sparkle.setAlpha(0.55 + Math.sin(this.time0 / 140) * 0.25);
    const { x, y } = this.hero;
    for (const canopy of this.canopies) {
      const under =
        Math.abs(x - canopy.x) < CANOPY.half &&
        y > canopy.y - CANOPY.up &&
        y < canopy.y + CANOPY.down;
      const wanted = under ? CANOPY.hidden : 1;
      canopy.image.alpha += (wanted - canopy.image.alpha) * Math.min(1, deltaMs / 110);
      canopy.image.y =
        canopy.y + Math.round(Math.sin(this.time0 / 900 + canopy.x + canopy.y) * 1.4);
    }
  }

  private speechOf(id: string): ((usual: () => Promise<void>) => Promise<void>) | undefined {
    if (id === 'kadir') return () => this.talkToKadir();
    if (id === 'dorna' && isForgeAsleep()) return () => this.talk('Mestra Dorna', dornaBack);
    if (id === 'naya' && progressStore.getState().azhar === 'told') return () => this.sail();
    if (id === 'naya') return (usual) => (isTeaTime() ? this.spendAfternoon() : usual());
    if (id === 'samir')
      return async (usual) => {
        if (this.hasHeardSamir) return usual();
        this.hasHeardSamir = true;
        await this.tell(samirOnStatue);
        sessionStore.setState({ phase: 'playing' });
      };
    if (id === 'luri')
      return async (usual) => {
        await usual();
        await openPanel('support');
      };
    return undefined;
  }

  private async talkToKadir(): Promise<void> {
    const { ambarra, mine } = progressStore.getState();
    if (ambarra === 'unseen' || ambarra === 'crossing') return;
    if (mine !== 'sealed') return this.talkAboutMine();
    await this.talk('Sultão Kadir', kadirTalks[ambarra]);
    if (ambarra === 'finished') this.openMine();
    if (ambarra === 'arrived') progressStore.setState({ ambarra: 'heard' });
    if (ambarra !== 'prayed') return;
    await this.tremble();
    progressStore.setState({ ambarra: 'finished' });
    await this.talk('Sultão Kadir', kadirTalks.finished);
    this.openMine();
  }

  /** Uma tarde à toa, e o convite no fim dela. */
  private async spendAfternoon(): Promise<void> {
    await new Afternoon({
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
    }).run();
    setSceneSong(this.song);
    sessionStore.setState({ phase: 'playing' });
    showNotice('Um convite para jantar', 'Embarque no barco de areia, perto do portão.');
  }

  private async talkAboutMine(): Promise<void> {
    const { mine } = progressStore.getState();
    if (isAzharCalm()) return this.talk('Sultão Kadir', rainLines.after);
    if (mine === 'told') return this.talk('Sultão Kadir', kadirOnMine.after);
    if (mine !== 'defeated') return this.talk('Sultão Kadir', kadirOnMine.waiting);
    await this.talk('Sultão Kadir', kadirOnMine.back);
    progressStore.setState({ mine: 'told' });
    showNotice('Uma tarde livre', 'A Naya está na praça.');
  }

  /** A mão de Azhar se abriu: chove em Âmbarra pela primeira vez em cem anos. */
  private async welcomeRain(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    const { plaza } = AMBARRA;
    const place = (id: string, dx: number, dy: number) => {
      const villager = this.villagerOf(id);
      villager?.settleAt({ x: plaza.x + dx, y: plaza.y + dy });
      villager?.lookAt(this.hero);
      return villager;
    };
    const nuri = place('nuri', 44, 84);
    await this.wait(900);
    this.hero.face('up');
    playSound('splash');
    playSparks(this, { x: plaza.x + 44, y: plaza.y + 60 }, [0xffffff, 0x9fdcf5], 6, this.front);
    await this.wait(700);
    await this.speak('Nuri', rainLines.drop);
    playSound('gate');
    new Rain(this, CITY, this.front, 2600);
    for (let i = 0; i < 5; i++) {
      playSound('splash');
      if (nuri) this.tweens.add({ targets: nuri, y: nuri.y - 10, duration: 170, yoyo: true });
      await this.wait(460);
    }
    for (const radius of [120, 200, 300])
      addPulse(this, plaza.x, plaza.y, { radius, depth: this.front, color: 0x9fdcf5 });
    this.cistern.setTexture(ambarraArt('cistern-full'));
    place('kadir', -48, 80);
    place('samir', -14, 116);
    await this.wait(1200);
    await this.speak('Sultão Kadir', [
      ...rainLines.kadir.slice(0, 1),
      rainLines.homes(progressStore.getState().fallenHouses),
      ...rainLines.kadir.slice(1),
    ]);
    await danceInRain({
      scene: this,
      hero: this.hero,
      front: this.front,
      tell: (lines) => this.tell(lines),
      wait: (ms) => this.wait(ms),
      villager: (id) => this.villagerOf(id),
      look: (at) => {
        this.focus = at;
      },
    });
    sessionStore.setState({ phase: 'cutscene' });
    const people = ambarraNpcs.filter(({ id }) => ['kadir', 'nuri', 'samir'].includes(id));
    // Quem vai acudir já está aqui; a lembrança traz cada um de volta para perto.
    for (const { id } of people) this.villagerOf(id)?.setVisible(false);
    await this.remember('water', people);
    progressStore.setState({ azhar: 'told' });
    this.reward(RAIN_XP);
    await openPanel('ending');
    sessionStore.setState({ phase: 'cutscene' });
    this.cameras.main.fadeOut(500, 13, 10, 34);
    await this.wait(550);
    this.scene.restart({ arrival: 'lowered' });
  }

  private async speak(name: string, lines: readonly string[]): Promise<void> {
    await this.talk(name, lines);
    sessionStore.setState({ phase: 'cutscene' });
  }

  /** Naya comprou um barco. Quase não vaza. */
  private async sail(): Promise<void> {
    await this.talk('Naya', nayaInvites);
    playSound('wave');
    this.leaveTo('Reef', 'sailed');
  }

  private addMineGate(): void {
    const { x, y } = AMBARRA.mine;
    this.add.image(x, y, mineArt('gate')).setOrigin(0.5, 1).setDepth(y);
    this.rubble = this.add
      .image(x, y + 2, mineArt('gate-shut'))
      .setOrigin(0.5, 1)
      .setDepth(y + 1)
      .setVisible(!isMineOpen());
    addGlow(this, x, y - 66, { radius: 40, alpha: 0.5, depth: y + 2, color: FIRE });
  }

  private openMine(): void {
    progressStore.setState({ mine: 'open' });
    this.rubble.setVisible(false);
    this.dismissVillager('dorna');
    showNotice('A mina abriu', 'Desça pela entrada a leste da rua do bazar.');
  }

  /** O chão sobe e desce, como se alguém respirasse lá embaixo. */
  private async tremble(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    playSound('stomp');
    this.cameras.main.shake(1500, 0.006);
    for (const x of [380, 500, 620]) playSparks(this, { x, y: 340 }, SAND_COLORS, 18, this.front);
    await this.wait(1700);
  }

  // Espelhos.

  private addMirrors(): Interaction[] {
    this.beam = this.add.graphics().setDepth(3).setBlendMode(Phaser.BlendModes.ADD);
    this.sparkle = addGlow(this, 0, 0, { radius: 34, alpha: 0.7, depth: 4, color: GOLD });
    const { lens } = SUN_BEAM;
    addGlow(this, lens.x, lens.y - 40, { radius: 40, alpha: 0.6, depth: lens.y + 1, color: GOLD });
    // Resolvido, cada espelho fica na posição certa, a contrária da inicial.
    this.mirrors = MIRRORS.map((mirror) =>
      this.solved ? { ...mirror, tilt: flip(mirror.tilt) } : { ...mirror },
    );
    this.drawBeam();
    return this.mirrors.map((mirror) => {
      const foot = mirror.y + MIRROR_FOOT;
      const image = this.add
        .image(mirror.x, foot, mirrorArt(mirror.tilt))
        .setOrigin(0.5, 1)
        .setDepth(foot);
      return {
        x: mirror.x,
        y: foot,
        label: 'Girar o espelho',
        isActive: () => !this.solved && progressStore.getState().ambarra === 'heard',
        run: () => this.turn(mirror, image),
      };
    });
  }

  private async turn(mirror: Mirror, image: Phaser.GameObjects.Image): Promise<void> {
    mirror.tilt = flip(mirror.tilt);
    image.setTexture(mirrorArt(mirror.tilt)).setScale(0.3, 1);
    this.tweens.add({ targets: image, scaleX: 1, duration: 260, ease: 'Back.easeOut' });
    const { path, arrived } = this.drawBeam();
    playBell(NOTES[Math.min(NOTES.length - 1, path.length - 2)] ?? 440);
    if (!arrived) return;
    this.solved = true;
    await this.openTemple();
  }

  private drawBeam() {
    const { lens, direction, door } = SUN_BEAM;
    const result = traceBeam(lens, direction, this.mirrors, door, BEAM_RANGE);
    this.beam.clear();
    for (const [width, alpha] of [
      [13, 0.16],
      [7, 0.32],
      [3, 0.95],
    ] as const) {
      this.beam.lineStyle(width, width === 3 ? 0xfffbd0 : 0xffc861, alpha).beginPath();
      result.path.forEach(({ x, y }, i) => {
        if (i) this.beam.lineTo(x, y);
        else this.beam.moveTo(x, y);
      });
      this.beam.strokePath();
    }
    const end = result.path.at(-1) ?? lens;
    this.sparkle.setPosition(end.x, end.y);
    return result;
  }

  /** A luz chega à porta, o templo acende e Ameth fala. */
  private async openTemple(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    const { x, y } = AMBARRA.temple;
    this.focus = { x, y: y - 60 };
    await this.wait(700);
    this.temple.setTexture(ambarraArt('temple-lit'));
    playSound('notice');
    this.cameras.main.flash(500, 255, 240, 190);
    const sun = addGlow(this, x, y - 118, { radius: 150, alpha: 0, depth: y + 2, color: GOLD });
    this.tweens.add({ targets: sun, alpha: 0.85, duration: 900 });
    for (const radius of [70, 130, 200]) {
      addPulse(this, x, y - 118, { radius, depth: this.front, color: GOLD });
      await this.wait(260);
    }
    await this.wait(700);
    await this.talk('Ameth', amethPrayer);
    sessionStore.setState({ phase: 'cutscene' });
    this.focus = undefined;
    this.tweens.add({ targets: sun, alpha: 0.35, duration: 900 });
    await this.wait(700);
    addPulse(this, this.hero.x, this.hero.y - 14, {
      radius: 110,
      depth: this.front,
      color: GOLD,
    });
    progressStore.setState({ ambarra: 'prayed' });
    sessionStore.setState({ phase: 'playing' });
    showNotice(AMETH_GIFT.name, AMETH_GIFT.description);
  }

  private addFire(x: number, y: number, depth: number): void {
    const fire = addGlow(this, x, y, { radius: 46, alpha: 0.5, depth: depth + 1, color: FIRE });
    this.tweens.add({
      targets: fire,
      alpha: 0.78,
      duration: 240,
      yoyo: true,
      repeat: -1,
      ease: 'Stepped',
      easeParams: [3],
    });
    this.add
      .particles(x, y + 6, pixelTexture(this), {
        x: { min: -7, max: 7 },
        speedY: { min: -34, max: -16 },
        lifespan: { min: 400, max: 900 },
        scale: { start: 2, end: 1 },
        tint: [0xfffbe0, 0xffe27a, 0xffab45],
        frequency: 70,
      })
      .setDepth(depth + 1);
  }

  private createAir(): void {
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: -30, max: AMBARRA.width },
        y: { min: 0, max: AMBARRA.height },
        speedX: { min: 6, max: 18 },
        speedY: { min: -7, max: 5 },
        lifespan: { min: 3000, max: 6000 },
        alpha: { values: [0, 1, 0.4, 1, 0] },
        scale: { min: 1, max: 2 },
        tint: [0xfffbd0, 0xffe29a, 0xf8c66e],
        frequency: 60,
        advance: 6000,
      })
      .setDepth(this.front);
  }
}
