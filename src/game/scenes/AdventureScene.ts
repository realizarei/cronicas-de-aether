import * as Phaser from 'phaser';
import { SWEET_NAMES } from '@/content/dialogues/banquet';
import { wordAsk, wordOptions } from '@/content/dialogues/chapterEleven';
import { GUIDE, HERO } from '@/content/dialogues/chapterOne';
import { brasaLabels, houndChoices, houndLines } from '@/content/dialogues/chapterSix';
import { dreamLabels, sleeping, travel } from '@/content/dialogues/chapterTen';
import { firstCraving } from '@/content/dialogues/craving';
import {
  awakenings,
  faintLines,
  type GlimpseId,
  glimpses,
  type MemoryId,
  TRAVELER,
} from '@/content/dialogues/memories';
import { returnVisits } from '@/content/dialogues/returns';
import { guideName, guides } from '@/content/guides';
import { hasLost, nameAs } from '@/content/losses';
import { BEDS } from '@/content/maps/dream';
import type { Npc } from '@/content/npcs/types';
import { type SongId, sceneSongs } from '@/content/songs';
import type { DialogueLine } from '@/core/dialogue/types';
import { nearestWithin } from '@/core/movement/arc';
import { directionFromVector } from '@/core/movement/direction';
import type { Point } from '@/core/movement/ellipse';
import { setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { commands } from '@/shared/commands';
import { dueInterlude } from '@/shared/interludes';
import { dueCamp } from '@/shared/roadStops';
import type { SaveArea } from '@/shared/save';
import { bossStore } from '@/shared/stores/bossStore';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { heroStore } from '@/shared/stores/heroStore';
import { interactionStore } from '@/shared/stores/interactionStore';
import { panelStore } from '@/shared/stores/panelStore';
import { playerStore } from '@/shared/stores/playerStore';
import { canWrite, keep, keepMemory, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { isRematch, leadsAway, loseRematch, noteMove, watchRematch } from '../arena/rematch';
import { Hound } from '../brasa/Hound';
import { playSparks, preloadCombat } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import { Shots } from '../combat/Shots';
import type { Target } from '../combat/target';
import { dreamArt, loadDreamArt } from '../dream/art';
import { Darkness, type Daylight } from '../effects/Darkness';
import { DAWN } from '../effects/dawn';
import { addPulse, GOLD } from '../effects/light';
import { Wind } from '../effects/Wind';
import { Guide } from '../entities/Guide';
import { Hero, SOUL_BODY } from '../entities/Hero';
import { playerBody } from '../entities/heroBody';
import { Villager } from '../entities/Villager';
import { preloadKites } from '../sky/art';
import { askChoice, cancelChoice } from '../systems/askChoice';
import { Barks } from '../systems/Barks';
import { Companion } from '../systems/Companion';
import { fillNames } from '../systems/fillNames';
import { awaitsVoice, isQuietPlace, isVoiceDue } from '../systems/firstVoice';
import { GoalMarker } from '../systems/GoalMarker';
import { HeroController, type HeroMove } from '../systems/HeroController';
import { cancelDialogue, playDialogue } from '../systems/playDialogue';
import { saveOnArrival } from '../systems/saveGame';
import type { CampRequest } from './CampScene';
import type { InterludeRequest } from './InterludeScene';
import type { MemoryRequest } from './MemoryScene';

const REACH = 42;
const CAMERA_OFFSET_Y = -14;
/** Espera antes de aceitar comandos, para a tecla que fecha a conversa não virar rolamento. */
const SETTLE_MS = 120;

/** Como o jogador chegou: nascendo, andando de outra área, voltando de uma mais funda trazido de volta pela Estrela caindo do alto ou descendo por um cipó de barco de areia ou posto no chão pela mão de um gigante. */
export type Arrival =
  'born' | 'walked' | 'returned' | 'fallen' | 'flown' | 'slid' | 'sailed' | 'lowered';

/** Altura de um pulo de cogumelo, e de quando ele joga para outra área. */
const TRAVEL_PAGE = 4;
const RETURN_XP = 120;
const LEAP_HEIGHT = 76;
const SKY_HEIGHT = 230;
const VAULT_MS = 560;
const DUST = [0xfff2d6, 0xe3bb82];
/** Caído de lado. */
const LYING = 90;
const BLACKOUT = [6, 4, 15] as const;
/** Onde fica quem acode o herói desmaiado. */
const AROUND: readonly Point[] = [
  { x: -30, y: 6 },
  { x: 44, y: 4 },
  { x: 14, y: -28 },
  { x: 10, y: 30 },
];

/** O nome do guia escolhido, mesmo onde ele não anda junto. */
function chosenGuide(): string {
  const { guide } = progressStore.getState();
  const kind = guides.find(({ id }) => id === guide);
  return kind ? guideName(kind) : '';
}

export interface Area {
  name: string;
  width: number;
  height: number;
}

export interface Interaction extends Point {
  label: string;
  /** Id do morador, quando é uma conversa. */
  who?: string;
  /** Deixe de fora quando valer sempre. */
  isActive?: () => boolean;
  /** Ainda dá para usar, mas a história já não precisa: a setinha segue adiante. */
  isSpent?: () => boolean;
  run: () => Promise<void>;
}

/** Depois do incêndio, a vila de antes não existe mais. */
const stillThere = (scene: string): string =>
  scene === 'Village' && progressStore.getState().aurora !== 'whole' ? 'Ashes' : scene;

/** Quanto tempo parado até ele assobiar. */
const WHISTLE_MS = 11_000;
/** Inimigo a menos disso não deixa a voz falar. */
const FOE_NEAR = 190;
/** Cenas em que o Carvão não entra, ou em que alguém manda nele. */
const NO_HOUND = new Set([
  'Reliquary',
  'Voyage',
  'Shore',
  'Lodge',
  'Hydra',
  'Skyfall',
  'Dream',
  'Nightmare',
  'Eraser',
  'Reaper',
  'Generals',
  'Ballroom',
  'Collapse',
  'Resto',
  'Beds',
  'Seraph',
  'StarDoor',
  'Shadow',
  'Traveler',
  'House',
  'DarkWalk',
]);

/** Base das cenas em que se anda, conversa e luta. Cada área monta o próprio mundo. */
export abstract class AdventureScene extends Phaser.Scene {
  protected hero!: Hero;
  protected shots!: Shots;
  protected controller!: HeroController;
  protected interactions: Interaction[] = [];
  /** O guia da deusa. */
  protected companion: Companion | undefined;
  /** Falas soltas, que não param o jogo. */
  protected readonly barks = new Barks();
  private heroShadow!: Phaser.GameObjects.Ellipse;
  private near: Interaction | undefined;
  private marker!: GoalMarker;
  /** O vento nas plantas. */
  protected wind!: Wind;
  private darkness: Darkness | undefined;
  private readonly villagers = new Map<string, Villager>();
  private readonly greeted = new Set<string>();
  /** O cachorro, depois que ele resolveu vir junto. */
  protected hound: Hound | undefined;
  /** Alguém de quem ele não gosta. */
  protected growlTarget: Point | undefined;
  private frozen = 0;
  /** No ar, a sombra some e o personagem passa por cima de tudo. */
  private airborne = false;
  /** Pulo que acontece com a luta correndo. */
  private vaulting: { from: Point; to: Point; time: number; onLand: () => void } | undefined;
  private settling = 0;
  /** Há quanto tempo não acontece nada, para a voz poder falar. */
  private calm = 0;
  /** Posição do jogador em pixels inteiros: seguir o valor fracionário faria a câmera tremer. */
  private readonly cameraTarget = new Phaser.Math.Vector2();

  /** Ponto que a câmera mostra no lugar do jogador. */
  protected focus: Point | undefined;
  /** Cena onde o jogador acorda ao perder. */
  protected readonly respawn: string = 'Village';
  private gliding = false;
  /** A palavra desta luta já foi escrita. */
  private wordUsed = false;
  private stillAt: Point = { x: 0, y: 0 };
  private stillMs = 0;
  private hasWhistled = false;
  /** A cena nem chegou a abrir: um interlúdio veio antes. */
  private isAway = false;

  protected abstract readonly area: Area;
  protected abstract spawnPoint(arrival: Arrival): Point;
  protected abstract resolveCollision(point: Point): Point;
  /** Diz se um projétil para naquele ponto do chão. */
  protected abstract blocksShot(point: Point): boolean;
  protected abstract targets(): readonly Target[];
  /** Monta cenário, moradores e inimigos. O jogador já existe. */
  protected abstract buildWorld(): void;
  /** Roda a cada quadro em que o jogador está no controle. */
  protected abstract tick(deltaMs: number): void;

  /** Profundidade à frente de todo o cenário. */
  protected get front(): number {
    return this.area.height * 2;
  }

  preload(): void {
    Hound.preload(this);
    Hero.preload(this);
    preloadCombat(this);
    preloadKites(this);
    Guide.preload(this);
    if (BEDS[this.scene.key]) loadDreamArt(this, ['tent']);
  }

  create(data: { arrival?: Arrival; inBed?: boolean }): void {
    const { arrival = 'walked', inBed = false } = data;
    // Uma revanche acaba quando a história levaria para outro lugar.
    if (leadsAway(this.scene.key) && this.scene.key !== 'Arena') {
      this.isAway = true;
      this.scene.start('Arena', { arrival: 'returned' });
      return;
    }
    // Na estrada entre dois reinos, às vezes, outra coisa acontece primeiro.
    const due = dueInterlude(this.scene.key, progressStore.getState());
    const camp = dueCamp(this.scene.key, progressStore.getState());
    this.isAway = due !== undefined || camp !== undefined;
    if (camp) {
      const request: CampRequest = { id: camp, next: this.scene.key, data };
      this.scene.start('Camp', request);
      return;
    }
    if (due) {
      const request: InterludeRequest = { id: due, next: this.scene.key, data };
      this.scene.start('Interlude', request);
      return;
    }
    this.frozen = 0;
    this.airborne = false;
    this.calm = 0;
    this.vaulting = undefined;
    this.near = undefined;
    this.focus = undefined;
    this.gliding = false;
    this.wordUsed = false;
    this.stillMs = 0;
    this.hasWhistled = false;
    this.interactions = [];
    this.villagers.clear();
    this.greeted.clear();
    // Quem viaja dormindo acorda ao lado da barraca.
    const bed = inBed ? BEDS[this.scene.key] : undefined;
    const { x, y } = bed ? { x: bed.x, y: bed.y + 22 } : this.spawnPoint(arrival);
    this.heroShadow = this.add.ellipse(x, y, 17, 6, 0x241b45, 0.4).setDepth(1);
    this.hero = new Hero(this, x, y);
    this.hero.wearBody(playerBody(this));
    this.shots = new Shots(this, (point) => this.blocksShot(point));
    this.controller = new HeroController({
      hero: this.hero,
      shots: this.shots,
      targets: () => this.targets(),
      freeze: (ms) => {
        this.frozen = Math.max(this.frozen, ms);
      },
      onFall: () => this.fall(),
      onMove: (move) => {
        noteMove(move);
        if (move === 'word') void this.writeWord();
        else this.onHeroMove(move);
      },
    });
    this.buildWorld();
    watchRematch(this);
    this.addBed();
    this.growlTarget = undefined;
    this.hound = NO_HOUND.has(this.scene.key) ? undefined : Hound.join(this, this.hero);
    this.wind = new Wind(this);
    this.darkness = Darkness.create(this, this.front);
    this.companion = Companion.create(this, this.hero, this.barks);
    setSceneSong(this.song);
    // A fogueira não é um lugar: quem sai do jogo ali volta de onde veio.
    if (this.scene.key !== 'Camp' && !isRematch()) saveOnArrival(this.scene.key as SaveArea);

    this.marker = new GoalMarker(this, this.front);
    const offPause = commands.on('game:pause', () => this.pause());
    const offLook = commands.on('look:changed', () => this.hero.wearBody(playerBody(this)));
    const offInteract = commands.on('interact', () => {
      if (sessionStore.getState().phase === 'playing') void this.near?.run();
    });
    const cleanUp = () => {
      offInteract();
      offPause();
      offLook();
      this.marker.destroy();
      cancelDialogue();
      this.barks.hush();
      cancelChoice();
      interactionStore.setState({ label: null });
      sessionStore.setState({ area: null });
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanUp);
    this.events.once(Phaser.Scenes.Events.DESTROY, cleanUp);
    this.arrive(arrival);
  }

  override update(_time: number, delta: number): void {
    if (this.isAway) return;
    const playing = sessionStore.getState().phase === 'playing';
    this.settling = playing ? Math.max(0, this.settling - delta) : SETTLE_MS;
    if (this.frozen > 0) this.frozen -= delta;
    else if (playing && this.settling <= 0) this.play(delta);
    else {
      this.controller.idle();
      this.settle(delta);
    }

    const x = Math.round(this.hero.x);
    const y = Math.round(this.hero.y);
    this.hero.setDepth(this.airborne ? this.front : y);
    // Quem apertou demais a tecla tem a sombra um passo atrás.
    if (hasLost('sombra', progressStore.getState().cravings)) {
      const { x: sx, y: sy } = this.heroShadow;
      this.heroShadow.setPosition(sx + (x - sx) * 0.07, sy + (y - sy) * 0.07);
    } else this.heroShadow.setPosition(x, y);
    this.heroShadow.setVisible(!this.airborne && this.hasGround);
    if (playing) this.barks.update(delta);
    const target = playing || this.pointsAlways ? this.guideTarget() : undefined;
    this.companion?.update(delta, { x, y }, playing, target);
    if (playing) this.hound?.update(delta, this.followed, this.growlTarget);
    else this.hound?.breathe(delta);
    this.moveCamera(this.focus ?? { x, y: y + CAMERA_OFFSET_Y });
    this.wind.update(delta, { x, y });
    this.darkness?.update(delta, { x, y }, this.targets(), this.shots.points, this.daylight);
    const free = sessionStore.getState().phase === 'playing';
    this.updateInteraction(free);
    if (free) this.marker.update(this.interactions, this.hero);
    else this.marker.hide();
  }

  /** Para tudo, inclusive golpes no ar, até a pausa fechar. A música continua. */
  private pause(): void {
    if (sessionStore.getState().phase !== 'playing' || panelStore.getState().panel) return;
    sessionStore.setState({ phase: 'paused' });
    panelStore.setState({ panel: 'pause' });
    this.scene.pause();
    const close = () => {
      offClose();
      offQuit();
      panelStore.setState({ panel: null });
    };
    const offClose = commands.on('panel:close', () => {
      close();
      this.scene.resume();
      sessionStore.setState({ phase: 'playing' });
    });
    const offQuit = commands.on('game:quit', () => {
      close();
      this.scene.start('Title');
    });
  }

  /** A setinha também aparece com o jogador parado, no meio de uma cena. */
  protected get pointsAlways(): boolean {
    return false;
  }

  /** Para onde a setinha do guia aponta. */
  protected guideTarget(): Point | undefined {
    return undefined;
  }

  /** Música do lugar, neste ponto da história. */
  protected get song(): SongId | undefined {
    return sceneSongs[this.scene.key];
  }

  /** Quem anda junto vai até aqui. */
  protected get followed(): Point {
    return { x: Math.round(this.hero.x), y: Math.round(this.hero.y) };
  }

  /** Falso onde não há chão nenhum, e por isso nenhuma sombra. */
  protected get hasGround(): boolean {
    return true;
  }

  /** A hora do dia. Deixe assim onde ela não muda. */
  protected get daylight(): Daylight | undefined {
    return undefined;
  }

  /** O que o jogador acabou de fazer. */
  protected onHeroMove(_move: HeroMove): void {}

  /** Roda enquanto o jogador não está no controle. */
  protected settle(_deltaMs: number): void {}

  /** A barraca onde se dorme: para sonhar, em Cristalys, e depois para viajar. */
  private addBed(): void {
    const bed = BEDS[this.scene.key];
    if (!bed) return;
    const scene = this.scene.key;
    const { soniria, cristalys } = progressStore.getState();
    const isCamp = scene === 'Cristalys' && ['mirror', 'known', 'told'].includes(cristalys);
    if (!isCamp && soniria !== 'told') return;
    this.add.image(bed.x, bed.y, dreamArt('tent')).setOrigin(0.5, 1).setDepth(bed.y);
    const canSleep = () => {
      const now = progressStore.getState();
      if (now.soniria === 'told') return true;
      return scene === 'Cristalys' && now.cristalys === 'told' && now.soniria !== 'woke';
    };
    this.interactions.push({
      x: bed.x,
      y: bed.y + 10,
      label: soniria === 'told' ? dreamLabels.travel : dreamLabels.sleep,
      isActive: canSleep,
      run: () => (progressStore.getState().soniria === 'told' ? this.travelAsleep() : this.sleep()),
    });
  }

  /** O reino dos sonhos deixa. */
  private async sleep(): Promise<void> {
    const answer = await this.choose(sleeping.asks, sleeping.answers);
    if (answer !== 0) {
      sessionStore.setState({ phase: 'playing' });
      return;
    }
    sessionStore.setState({ phase: 'cutscene' });
    this.cameras.main.fadeOut(1200, ...BLACKOUT);
    await this.wait(1300);
    for (const text of sleeping.captions) {
      cutsceneStore.setState({ active: true, canSkip: false, subtitle: { text, isCaption: true } });
      await this.wait(3000);
    }
    cutsceneStore.setState({ active: false, subtitle: null });
    const { soniria, guidePoints, heroPoints } = progressStore.getState();
    // Quem já tinha entrado no pesadelo volta direto para ele.
    const isDeeper = ['rooms', 'small', 'door'].includes(soniria);
    if (!isDeeper)
      progressStore.setState({
        soniria: 'dream',
        dream: { guide: guidePoints, hero: heroPoints },
      });
    this.scene.start(isDeeper ? 'Nightmare' : 'Dream', { arrival: 'walked' });
  }

  /** Dormir em qualquer cama para viajar. */
  private async travelAsleep(): Promise<void> {
    // Cada reino novo só aparece depois que o anterior terminou.
    const { paginara, vitralia, ossalia, trincalia, umbravel, oca, lumen } =
      progressStore.getState();
    const isOpen: Record<string, boolean> = {
      Vitralia: paginara === 'told',
      Ossalia: vitralia === 'told',
      Trincalia: ossalia === 'told',
      Umbravel: trincalia === 'told',
      Oca: umbravel === 'told',
      Lumen: oca === 'told',
      Eve: lumen === 'told',
      Ashes: lumen !== 'told',
    };
    const places = travel.places.filter(
      ({ scene }) => scene !== this.scene.key && (isOpen[scene] ?? true),
    );
    // Em páginas, para as respostas caberem na tela do celular.
    let place: (typeof places)[number] | undefined;
    for (let from = 0; ; ) {
      const page = places.slice(from, from + TRAVEL_PAGE);
      const hasMore = places.length > TRAVEL_PAGE;
      const extra = hasMore ? [travel.more, travel.stay] : [travel.stay];
      const answer = await this.choose(travel.asks, [...page.map(({ name }) => name), ...extra]);
      place = page[answer];
      if (place || !hasMore || answer !== page.length) break;
      from = from + TRAVEL_PAGE >= places.length ? 0 : from + TRAVEL_PAGE;
    }
    if (!place) {
      sessionStore.setState({ phase: 'playing' });
      return;
    }
    sessionStore.setState({ phase: 'cutscene' });
    this.cameras.main.fadeOut(900, ...BLACKOUT);
    await this.wait(1000);
    // Ir para Aurora, com a porta no céu, já é a véspera.
    if (place.scene === 'Eve' && progressStore.getState().finale === 'unseen')
      progressStore.setState({ finale: 'eve' });
    this.scene.start(place.scene, { arrival: 'walked', inBed: true });
  }

  /** Segue o jogador sem atraso, mas desliza ao ir e voltar de um ponto da história. */
  private moveCamera({ x, y }: Point): void {
    if (this.focus) this.gliding = true;
    if (!this.gliding) {
      this.cameraTarget.set(x, y);
      return;
    }
    const [dx, dy] = [x - this.cameraTarget.x, y - this.cameraTarget.y];
    const step = (gap: number) =>
      Math.sign(gap) * Math.min(Math.abs(gap), Math.ceil(Math.abs(gap) * 0.1));
    this.cameraTarget.set(this.cameraTarget.x + step(dx), this.cameraTarget.y + step(dy));
    if (!this.focus && Math.hypot(dx, dy) < 2) this.gliding = false;
  }

  /** Leva a câmera de uma vez para outra parte da mesma cena. */
  protected showArea({
    x,
    y,
    width,
    height,
  }: {
    x: number;
    y: number;
    width: number;
    height: number;
  }): void {
    this.cameras.main.setBounds(x, y, width, height);
    this.gliding = false;
    this.cameraTarget.set(this.hero.x, this.hero.y + CAMERA_OFFSET_Y);
    this.cameras.main.centerOn(this.cameraTarget.x, this.cameraTarget.y);
  }

  /** Um cogumelo arremessa o jogador até outro ponto da área. */
  protected async leap(to: Point): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    const { x, y } = this.hero;
    this.hero.face(directionFromVector(to.x - x, to.y - y) ?? 'up');
    await this.fly(780, (k) => ({
      x: x + (to.x - x) * k,
      y: y + (to.y - y) * k - Math.sin(Math.PI * k) * LEAP_HEIGHT,
    }));
    this.land();
    sessionStore.setState({ phase: 'playing' });
  }

  /** O mesmo pulo, mas sem parar a luta em volta. */
  protected vault(to: Point, onLand: () => void): void {
    const { x, y } = this.hero;
    this.vaulting = { from: { x, y }, to, time: 0, onLand };
    this.airborne = true;
    this.controller.airborne = true;
    this.hero.face(directionFromVector(to.x - x, to.y - y) ?? 'up');
  }

  protected get isVaulting(): boolean {
    return this.vaulting !== undefined;
  }

  private continueVault(deltaMs: number): void {
    const { vaulting } = this;
    if (!vaulting) return;
    this.controller.float(deltaMs);
    vaulting.time += deltaMs;
    const k = Math.min(1, vaulting.time / VAULT_MS);
    const { from, to, onLand } = vaulting;
    this.hero.setPosition(
      from.x + (to.x - from.x) * k,
      from.y + (to.y - from.y) * k - Math.sin(Math.PI * k) * LEAP_HEIGHT,
    );
    if (k < 1) return;
    this.vaulting = undefined;
    this.controller.airborne = false;
    this.land();
    onLand();
  }

  /** Um cogumelo joga o jogador para o alto, até sair em outra área. */
  protected flyTo(scene: string): void {
    sessionStore.setState({ phase: 'cutscene' });
    const { x, y } = this.hero;
    this.cameras.main.fadeOut(520, 13, 10, 34);
    void this.fly(560, (k) => ({ x, y: y - k * SKY_HEIGHT }));
    this.time.delayedCall(620, () => this.scene.start(scene, { arrival: 'flown' }));
  }

  private async fly(ms: number, place: (k: number) => Point): Promise<void> {
    this.airborne = true;
    await new Promise<void>((resolve) => {
      this.tweens.addCounter({
        from: 0,
        to: 1,
        duration: ms,
        onUpdate: (tween) => {
          const { x, y } = place(tween.getValue() ?? 1);
          this.hero.setPosition(x, y);
        },
        onComplete: () => resolve(),
      });
    });
  }

  private land(): void {
    this.airborne = false;
    playSparks(this, { x: this.hero.x, y: this.hero.y - 2 }, DUST, 9, this.hero.y + 1);
  }

  /** Soma experiência, com uma onda dourada ao subir de nível. */
  protected reward(xp: number): void {
    if (isRematch()) return;
    if (heroVitals.gainXp(xp))
      addPulse(this, this.hero.x, this.hero.y - 14, {
        radius: 110,
        depth: this.front,
        color: GOLD,
      });
  }

  /**
   * O herói sente a cabeça doer, desmaia e lembra de um pedaço da vida do Viajante. Acorda no
   * chão, com `people` em volta ou sozinho, e sempre se levanta falando. A área dorme enquanto isso e continua do mesmo ponto.
   */
  protected async remember(
    memory: MemoryId,
    people: readonly Npc[],
    /** O que se ouve enquanto o herói ainda está no chão. */
    calls: readonly DialogueLine[] = [],
  ): Promise<void> {
    await this.faint();
    await this.watchMemory(memory);
    keepMemory(memory);
    setSceneSong(this.song);
    const awakening = awakenings[memory];
    const helpers = people.map((npc, i) => {
      const side = AROUND[i % AROUND.length] ?? { x: 0, y: 0 };
      const spot = this.resolveCollision({ x: this.hero.x + side.x, y: this.hero.y + side.y });
      const villager = new Villager(this, { ...npc, ...spot });
      villager.lookAt(this.hero);
      return villager;
    });
    await this.openEyes();
    // Sem ninguém para acudir, ele fica um tempo no chão.
    if (!helpers.length) await this.wait(1200);
    for (const { id, text } of awakening?.helpers ?? []) {
      const helper = helpers.find(({ npc }) => npc.id === id);
      if (helper) await this.sayInScene(helper.npc.name, [text]);
    }
    if (calls.length) await this.tell(calls);
    await this.standUp();
    await this.sayInScene(playerStore.getState().name ?? 'Você', awakening?.reply ?? []);
  }

  /** Uma frase do Viajante atravessa a cabeça do herói. Cada uma acontece uma vez só. */
  protected async glimpse(id: GlimpseId): Promise<void> {
    if (progressStore.getState().memories.includes(id)) return;
    sessionStore.setState({ phase: 'cutscene' });
    playSound('flicker');
    const camera = this.cameras.main;
    camera.shake(260, 0.002);
    camera.flash(900, 201, 255, 248);
    const text = glimpses[id];
    cutsceneStore.setState({
      active: true,
      canSkip: false,
      subtitle: { text, voice: TRAVELER },
    });
    await this.wait(1500 + text.length * 50);
    camera.flash(500, 201, 255, 248);
    cutsceneStore.setState({ active: false, subtitle: null });
    keepMemory(id);
    sessionStore.setState({ phase: 'playing' });
  }

  /** Fala no meio de uma cena, sem devolver o controle ao jogador. */
  private async sayInScene(speaker: string, texts: readonly string[]): Promise<void> {
    if (texts.length) await this.talk(speaker, texts);
    sessionStore.setState({ phase: 'cutscene' });
  }

  private async faint(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    const camera = this.cameras.main;
    this.hero.face('down');
    playSound('flicker');
    camera.shake(500, 0.002);
    await this.sayInScene(playerStore.getState().name ?? 'Você', faintLines);
    // Cambaleia para os lados e cai.
    this.tweens.add({
      targets: this.hero,
      angle: { from: -9, to: 9 },
      duration: 260,
      yoyo: true,
      repeat: 1,
      ease: 'Sine.easeInOut',
    });
    await this.wait(1080);
    this.tweens.add({ targets: this.hero, angle: LYING, duration: 380, ease: 'Quad.easeIn' });
    await this.wait(380);
    playSound('sink');
    playSparks(this, this.hero, DUST, 8, this.hero.y + 1);
    camera.fadeOut(900, ...BLACKOUT);
    await this.wait(1100);
  }

  private async watchMemory(memory: MemoryId): Promise<void> {
    await new Promise<void>((resolve) => {
      const request: MemoryRequest = {
        memory,
        onEnd: () => {
          this.scene.stop('Memory');
          this.scene.wake();
          resolve();
        },
      };
      this.scene.launch('Memory', request);
      this.scene.sleep();
    });
  }

  /** Pisca duas vezes antes de enxergar direito. */
  private async openEyes(): Promise<void> {
    const camera = this.cameras.main;
    for (const [open, close] of [
      [320, 260],
      [480, 200],
    ] as const) {
      camera.fadeIn(open, ...BLACKOUT);
      await this.wait(open + 80);
      camera.fadeOut(close, ...BLACKOUT);
      await this.wait(close + 60);
    }
    camera.fadeIn(900, ...BLACKOUT);
    await this.wait(950);
  }

  private async standUp(): Promise<void> {
    this.tweens.add({ targets: this.hero, angle: 0, duration: 420, ease: 'Back.easeOut' });
    playSparks(this, this.hero, DUST, 5, this.hero.y + 1);
    await this.wait(520);
  }

  protected wait(ms: number): Promise<void> {
    return new Promise((resolve) => this.time.delayedCall(ms, resolve));
  }

  private play(delta: number): void {
    // Um quadro muito longo, ao voltar para a aba, atravessaria paredes.
    const step = Math.min(delta, 50);
    if (this.vaulting) this.continueVault(step);
    else {
      this.controller.update(step);
      const { x, y } = this.resolveCollision(this.hero);
      this.hero.setPosition(x, y);
    }
    this.shots.update(step);
    this.tick(step);
    this.hearVoice(step);
    this.whistleAlone(step);
    this.offerWord();
  }

  /** Parado e sozinho, ele assobia. Uma vez por lugar, até a tecla levar a música embora. */
  private whistleAlone(deltaMs: number): void {
    const { x, y } = this.hero;
    const inFight = bossStore.getState().name !== null || this.isNearFoe;
    const isStill = x === this.stillAt.x && y === this.stillAt.y && !inFight;
    this.stillAt = { x, y };
    this.stillMs = isStill ? this.stillMs + deltaMs : 0;
    if (this.stillMs < WHISTLE_MS || this.hasWhistled) return;
    this.hasWhistled = true;
    if (!hasLost('musica', progressStore.getState().cravings)) playSound('whistle');
  }

  /** A palavra volta quando não há mais luta por perto. */
  private offerWord(): void {
    const inFight = bossStore.getState().name !== null || this.isNearFoe;
    if (!inFight) {
      this.wordUsed = false;
      this.controller.renewGlass();
      this.controller.renewStand();
    }
    const canWord = inFight && !this.wordUsed && canWrite(progressStore.getState());
    if (heroStore.getState().canWord !== canWord) heroStore.setState({ canWord });
  }

  /** Uma vez por luta, o que o herói escreve acontece. */
  private async writeWord(): Promise<void> {
    if (!heroStore.getState().canWord) return;
    const answer = await this.choose(wordAsk, wordOptions);
    sessionStore.setState({ phase: 'playing' });
    const word = wordOptions[answer];
    if (word !== 'Fogo' && word !== 'Calma' && word !== 'Vida') return;
    this.wordUsed = true;
    heroStore.setState({ canWord: false });
    playSound('scratch');
    if (word === 'Vida') {
      heroVitals.restore();
      return;
    }
    if (word === 'Calma') {
      this.shots.clear();
      this.controller.shield(4000);
    }
    const hit =
      word === 'Fogo' ? { damage: 1200, critical: true } : { damage: 0, critical: false, stun: 4 };
    for (const target of this.targets())
      if (target.alive) target.hurt({ ...hit, from: this.hero, knockback: 0 });
  }

  /**
   * O jogo para e explica a tecla "Só mais um pouco": na primeira vez com a vida no fim ou, para
   * quem nunca chegou perto de cair, num momento calmo da viagem.
   */
  private hearVoice(deltaMs: number): void {
    const progress = progressStore.getState();
    const { health, stats, isDown } = heroVitals;
    if (!awaitsVoice(progress) || isDown || !this.canHearVoice) return;
    if (sessionStore.getState().phase !== 'playing') return;
    const isCalm =
      isQuietPlace(progress, this.scene.key) && !this.airborne && !this.vaulting && !this.isNearFoe;
    this.calm = isCalm ? this.calm + deltaMs : 0;
    if (isVoiceDue(health / stats.maxHealth, this.calm)) void this.explainVoice();
  }

  private get isNearFoe(): boolean {
    const { x, y } = this.hero;
    return this.targets().some(
      ({ alive, center }) => alive && Math.hypot(center.x - x, center.y - y) < FOE_NEAR,
    );
  }

  /** Falso onde nem a voz ajudaria. */
  protected get canHearVoice(): boolean {
    return true;
  }

  private async explainVoice(): Promise<void> {
    playSound('heart');
    const { voice, guide, rules } = firstCraving;
    await this.tell([...voice, ...(this.companion ? guide : []), ...rules]);
    // Só conta como vista depois de lida até o fim.
    progressStore.setState({ hasHeardVoice: true });
    sessionStore.setState({ phase: 'playing' });
  }

  private updateInteraction(playing: boolean): void {
    const active = playing ? this.interactions.filter((item) => item.isActive?.() ?? true) : [];
    this.near = active[nearestWithin(active, this.hero, REACH)];
    // O cachorro só chama quando não há mais nada por perto.
    if (playing && !this.near && !this.targets().length) this.near = this.houndInteraction();
    const label = this.near?.label ?? null;
    if (interactionStore.getState().label !== label) interactionStore.setState({ label });
  }

  private houndInteraction(): Interaction | undefined {
    const { hound, hero } = this;
    if (!hound || Math.hypot(hound.x - hero.x, hound.y - hero.y) > 52) return undefined;
    return {
      x: hound.x,
      y: hound.y,
      label: brasaLabels.hound,
      run: () => this.playWithHound(hound),
    };
  }

  private async playWithHound(hound: Hound): Promise<void> {
    const { hero } = this;
    if (hound.isNapping) {
      await this.talk(playerStore.getState().name ?? 'Você', [houndLines.lying]);
      sessionStore.setState({ phase: 'cutscene' });
    }
    const answer = await this.choose({ speaker: 'Carvão', text: '!' }, houndChoices);
    sessionStore.setState({ phase: 'cutscene' });
    hero.face(hound.x < hero.x ? 'left' : 'right');
    if (answer === 0) await hound.pet();
    else await hound.fetch(hero, (point) => this.resolveCollision(point));
    sessionStore.setState({ phase: 'playing' });
  }

  private arrive(arrival: Arrival): void {
    const camera = this.cameras.main;
    camera.setBounds(0, 0, this.area.width, this.area.height);
    this.cameraTarget.set(this.hero.x, this.hero.y + CAMERA_OFFSET_Y);
    camera.startFollow(this.cameraTarget, true);
    const walked = arrival !== 'born' && arrival !== 'fallen';
    camera.fadeIn(walked ? 450 : 1400, ...(walked ? ([13, 10, 34] as const) : DAWN));
    sessionStore.setState({ phase: 'cutscene' });
    if (arrival === 'flown') {
      void this.dropIn();
      return;
    }
    this.time.delayedCall(walked ? 300 : 900, () => {
      if (!walked) addPulse(this, this.hero.x, this.hero.y - 14, { radius: 90, depth: this.front });
      sessionStore.setState({ phase: 'playing', area: this.area.name });
    });
  }

  private async dropIn(): Promise<void> {
    const { x, y } = this.hero;
    await this.fly(640, (k) => ({ x, y: y - (1 - k * k) * SKY_HEIGHT }));
    this.land();
    sessionStore.setState({ phase: 'playing', area: this.area.name });
  }

  /** Sai andando para outra área. */
  protected leaveTo(scene: string, arrival: Arrival = 'walked'): void {
    if (sessionStore.getState().phase !== 'playing') return;
    sessionStore.setState({ phase: 'cutscene' });
    this.cameras.main.fadeOut(400, 13, 10, 34);
    this.time.delayedCall(450, () => this.scene.start(stillThere(scene), { arrival }));
  }

  /** Volta ao último ponto seguro, inteiro. Só para quando a cena quebra. */
  startOver(): void {
    heroVitals.restore();
    if (isRematch()) {
      loseRematch();
      this.scene.start('Arena', { arrival: 'fallen' });
      return;
    }
    this.scene.start(stillThere(this.respawn), { arrival: 'fallen' });
  }

  /** Sem vida, o jogador volta a ser alma e a luz o leva para um lugar seguro. */
  protected fall(): void {
    sessionStore.setState({ phase: 'cutscene' });
    playSound('fall');
    loseRematch();
    addPulse(this, this.hero.x, this.hero.y - 14, { radius: 90, depth: this.front });
    this.hero.wearBody(SOUL_BODY);
    this.tweens.add({
      targets: this.hero,
      y: this.hero.y - 26,
      duration: 1500,
      ease: 'Sine.easeIn',
    });
    this.time.delayedCall(500, () => this.cameras.main.fadeOut(1000, ...DAWN));
    this.time.delayedCall(1600, () => {
      heroVitals.restore();
      this.scene.start(isRematch() ? 'Arena' : stillThere(this.respawn), { arrival: 'fallen' });
    });
  }

  /**
   * Põe um morador na cena. Sem `speak`, ele segue as próprias conversas.
   * `speak` recebe como continuar essas conversas, para quando a história não tem nada a dizer.
   */
  protected addVillager(
    npc: Npc,
    speak?: (usual: () => Promise<void>) => Promise<void>,
  ): Interaction {
    const villager = new Villager(this, npc);
    this.villagers.set(npc.id, villager);
    const usual = () => this.talk(npc.name, villager.nextTalk());
    return {
      x: npc.x,
      y: npc.y,
      who: npc.id,
      label: `Falar com ${nameAs(npc.name, progressStore.getState().cravings, progressStore.getState().forgotten).replace(/^O /, 'o ')}`,
      run: async () => {
        villager.lookAt(this.hero);
        this.hero.face(
          directionFromVector(villager.x - this.hero.x, villager.y - this.hero.y) ?? 'up',
        );
        if (await this.talkAsStranger(npc.name)) return void villager.face('down');
        if (await this.keepPromise(npc)) return void villager.face('down');
        if (speak) await speak(usual);
        else await usual();
        villager.face('down');
      },
    };
  }

  /** Quem os doces de Gula apagaram vira gente estranha. Depois, volta, mas guarda distância. */
  private async talkAsStranger(name: string): Promise<boolean> {
    const { forgotten, hurtByForgetting } = progressStore.getState();
    const person = SWEET_NAMES.find((sweet) => sweet.name === name);
    if (!person) return false;
    if (forgotten.includes(name)) {
      await this.talk(playerStore.getState().name ?? 'Você', [person.asks]);
      await this.talk(name, person.answers);
      return true;
    }
    if (!hurtByForgetting.includes(name) || this.greeted.has(name)) return false;
    // Uma vez por visita, antes da conversa de sempre.
    this.greeted.add(name);
    await this.talk(name, person.distant);
    return false;
  }

  /** Quem ouviu "eu volto", e o herói voltou. Uma vez só, sem prêmio anunciado. */
  private async keepPromise({ id, name }: Npc): Promise<boolean> {
    const progress = progressStore.getState();
    const visit = returnVisits.find((item) => item.id === id);
    if (!visit?.isDue(progress) || (visit.name && visit.name !== name)) return false;
    if (!progress.promised.includes(id) || progress.kept.includes(id)) return false;
    await this.tell(visit.starts);
    if (visit.asks) {
      const answer = await this.choose(visit.asks, visit.answers ?? []);
      await this.tell(visit.replies?.[answer] ?? []);
    }
    await this.tell(visit.ends);
    keep(id);
    this.reward(RETURN_XP);
    sessionStore.setState({ phase: 'playing' });
    return true;
  }

  protected villagerOf(id: string): Villager | undefined {
    return this.villagers.get(id);
  }

  /** O morador muda de lugar, e a conversa com ele vai junto. */
  protected moveVillager(id: string, to: Point, isWalking = false): void {
    const villager = this.villagers.get(id);
    if (isWalking) void villager?.walkTo(to);
    else villager?.settleAt(to);
    this.interactions = this.interactions.map((item) =>
      item.who === id ? { ...item, x: to.x, y: to.y } : item,
    );
  }

  /** O morador vai embora no meio da visita. */
  protected dismissVillager(id: string): void {
    this.villagers.get(id)?.leave();
    this.villagers.delete(id);
    this.interactions = this.interactions.filter(({ who }) => who !== id);
  }

  /** Troca os apelidos do roteiro pelo nome de quem está jogando. */
  private cast({ speaker, text, ...rest }: DialogueLine): DialogueLine {
    const { name } = playerStore.getState();
    const known: Record<string, string> = {
      [HERO]: name ?? 'Você',
      // No sonho ele não anda junto, mas continua sendo ele.
      [GUIDE]: this.companion?.name ?? chosenGuide(),
    };
    return { ...rest, speaker: known[speaker] ?? speaker, text: fillNames(text) };
  }

  /** Conversa de várias pessoas, no meio de uma cena: não devolve o controle. */
  protected async tell(lines: readonly DialogueLine[]): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    this.barks.hush();
    // Uma conversa vazia nunca terminaria.
    if (!lines.length) return;
    await playDialogue(lines.map((line) => this.cast(line)));
  }

  /** Uma pergunta com respostas. Devolve a posição da escolhida. */
  protected async choose(
    line: DialogueLine,
    options: readonly string[],
    isFading = false,
  ): Promise<number> {
    sessionStore.setState({ phase: 'cutscene' });
    this.barks.hush();
    return askChoice(this.cast(line), options, isFading);
  }

  /** Falas em balão, com o jogo correndo. */
  protected bark(lines: readonly DialogueLine[]): void {
    this.barks.play(lines.map((line) => this.cast(line)));
  }

  protected async talk(speaker: string, texts: readonly string[]): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    await playDialogue(texts.map((text) => ({ speaker, text: fillNames(text) })));
    sessionStore.setState({ phase: 'playing' });
  }
}
