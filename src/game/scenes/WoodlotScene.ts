import { classes } from '@/content/classes';
import { taken } from '@/content/dialogues/bestNight';
import { abandonedLine } from '@/content/dialogues/chapterEighteen';
import { WOOD_SPOTS, WOODLOT, WOODLOT_PROPS } from '@/content/maps/woodlot';
import { races } from '@/content/races';
import type { SongId } from '@/content/songs';
import { keepInside, type Point } from '@/core/movement/ellipse';
import { inset } from '@/core/movement/walkways';
import { readAbandoned } from '@/shared/abandoned';
import { cutMusic, prepareSong, setMuffled, setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { dressed, lookFrom } from '@/shared/dressed';
import { bossStore } from '@/shared/stores/bossStore';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { gainItem, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { makeBody } from '../entities/heroBody';
import { LoneArrow } from '../entities/LoneArrow';
import { STALKER } from '../forest/Stalker';
import { Devourer, type Guise } from '../woodlot/Devourer';
import { AdventureScene } from './AdventureScene';

const GROUND = 'raizalta-woodlot';
const forest = (kind: string) => `forest-${kind}`;
const PEBBLE = 'forest-pebble';
const FLOOR = inset(WOODLOT.floor, 12);
const LOGS_BEFORE = 2;
const LYING = 90;
const night = () => progressStore.getState().night;

/** O lugar da lenha. É escuro, e ele não fala nada sobre isso. */
export class WoodlotScene extends AdventureScene {
  protected readonly area = WOODLOT;
  protected override readonly respawn = 'Woodlot';
  private devourer: Devourer | undefined;
  private hasBegun = false;
  private logs = 0;
  private isFighting = false;

  constructor() {
    super('Woodlot');
  }

  override preload(): void {
    super.preload();
    this.load.image(GROUND, 'assets/raizalta/woodlot.png');
    for (const kind of new Set(WOODLOT_PROPS.map((prop) => prop.kind)))
      this.load.image(forest(kind), `assets/forest/${kind}.png`);
    this.load.image(PEBBLE, 'assets/forest/pebble.png');
    if (!this.textures.exists(STALKER.key))
      this.load.spritesheet(STALKER.key, 'assets/devourer.png', STALKER);
  }

  protected spawnPoint(): Point {
    return WOODLOT.spawn;
  }

  protected resolveCollision(point: Point): Point {
    // A descida de volta para a festa fica na beira de baixo.
    if (point.y > 380 && Math.abs(point.x - WOODLOT.spawn.x) < 26) return point;
    return keepInside(point, FLOOR);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return this.isFighting && this.devourer ? [this.devourer] : [];
  }

  /** A festa, vinda de longe. */
  protected override get song(): SongId | undefined {
    return night() === 'lost' ? undefined : 'party';
  }

  protected buildWorld(): void {
    this.devourer = undefined;
    this.hasBegun = false;
    this.isFighting = false;
    this.logs = 0;
    bossStore.setState({ name: null, intro: null });
    this.events.once('shutdown', () => {
      bossStore.setState({ name: null, intro: null });
      cutsceneStore.setState({ active: false });
      setMuffled(false);
    });
    this.add.image(0, 0, GROUND).setOrigin(0);
    for (const { kind, x, y } of WOODLOT_PROPS)
      this.add.image(x, y, forest(kind)).setOrigin(0.5, 1).setDepth(y);
    this.interactions = [];
    prepareSong('dread');
    setMuffled(true);
    if (night() === 'lost') {
      this.dropStone(WOODLOT.guide);
      return;
    }
    for (const spot of WOOD_SPOTS) this.addWood(spot);
  }

  protected tick(deltaMs: number): void {
    if (this.isFighting) this.devourer?.update(deltaMs);
    if (this.isFighting) this.frame();
    if (night() === 'alone' && !this.hasBegun) {
      this.companion?.waitAt(WOODLOT.guide);
      const { x, y } = WOODLOT.guide;
      if (Math.hypot(this.hero.x - x, this.hero.y - y) < 96) void this.meetShadow();
    }
    // Sem o Cláudio na mão, ninguém sai daqui.
    const canLeave = night() === 'lost' && progressStore.getState().items.includes('claudio');
    if (canLeave && this.hero.y > WOODLOT.exitY) this.leaveTo('Raizalta', 'slid');
  }

  protected override settle(deltaMs: number): void {
    this.devourer?.breathe(deltaMs);
  }

  private frame(): void {
    if (!this.devourer) return;
    const { x, y } = this.devourer.position;
    this.focus = { x: (this.hero.x + x) / 2, y: Math.min(this.hero.y, y) - 46 };
  }

  private addWood({ x, y }: Point): void {
    const art = this.add.graphics().setDepth(y);
    for (const [dx, dy] of [
      [-9, -3],
      [-5, -8],
      [-12, 1],
    ] as const)
      art
        .fillStyle(0x100c20)
        .fillRect(x + dx - 1, y + dy - 1, 22, 6)
        .fillStyle(0x7d5849)
        .fillRect(x + dx, y + dy, 20, 4)
        .fillStyle(0xb28559)
        .fillRect(x + dx, y + dy, 3, 4);
    let isPicked = false;
    this.interactions.push({
      x,
      y,
      label: 'Pegar lenha',
      isActive: () => !isPicked && !this.hasBegun && night() === 'together',
      run: async () => {
        isPicked = true;
        art.destroy();
        this.logs += 1;
        playSound('select');
        if (this.logs >= LOGS_BEFORE) await this.meetShadow();
      },
    });
  }

  /** A música some. Ele está ali, sem ter feito nenhum som. */
  private async meetShadow(): Promise<void> {
    if (this.hasBegun) return;
    this.hasBegun = true;
    sessionStore.setState({ phase: 'cutscene' });
    this.barks.hush();
    cutMusic();
    await this.wait(1500);
    const { companion } = this;
    if (companion) {
      const { x, y } = companion.position;
      // A lenha cai da mão dele.
      playSparks(this, { x, y: y - 6 }, [0x7d5849, 0xb28559, 0x4c3438], 16, y + 2);
      playSound('pop');
    }
    await this.wait(1300);
    cutsceneStore.setState({ active: true, canSkip: false, subtitle: null });
    this.hero.face('up');
    const at = { ...WOODLOT.shadow };
    if (Math.hypot(this.hero.x - at.x, this.hero.y - at.y) < 60) at.y -= 34;
    const before = this.wornBefore();
    this.devourer = new Devourer(
      {
        scene: this,
        hero: this.hero,
        target: this.controller,
        floor: WOODLOT.floor,
        onBroken: () => void this.fallDown(),
        ...(before ? { shots: this.shots, wears: before } : {}),
      },
      at,
    );
    this.focus = { x: at.x, y: at.y - 74 };
    this.devourer.appear(2600);
    if (before)
      cutsceneStore.setState({
        active: true,
        canSkip: false,
        subtitle: { text: abandonedLine(before.name), isCaption: true },
      });
    await this.wait(3800);
    setSceneSong('dread');
    playSound('heart');
    await this.wait(1500);
    cutsceneStore.setState({ active: false });
    bossStore.setState({ name: before?.name ?? 'Devorador', health: 1, maxHealth: 1 });
    this.companion?.hide();
    this.isFighting = true;
    this.devourer.attackHero();
    sessionStore.setState({ phase: 'playing' });
  }

  /** Quem ficou com a Estrela num jogo anterior, com o corpo e o nome dele. */
  private wornBefore(): (Guise & { name: string }) | undefined {
    const who = readAbandoned();
    if (
      !who ||
      !races.some(({ id }) => id === who.race) ||
      !classes.some(({ id }) => id === who.job)
    )
      return undefined;
    const texture = makeBody(this, dressed(who.race, who.job, lookFrom(who.look, who.race)));
    return { name: who.name, texture, job: who.job as Guise['job'] };
  }

  /** O herói cai com um fio de vida, e quem entra na frente é o guia. */
  private async fallDown(): Promise<void> {
    const { devourer, hero, companion } = this;
    if (!devourer) return;
    this.isFighting = false;
    sessionStore.setState({ phase: 'cutscene' });
    this.shots.clear();
    this.barks.hush();
    hero.setAlpha(1);
    hero.face('down');
    this.tweens.add({ targets: hero, angle: LYING, duration: 420, ease: 'Quad.easeIn' });
    await this.wait(1100);
    bossStore.setState({ name: null });
    setSceneSong('dread');
    cutsceneStore.setState({ active: true, canSkip: false, subtitle: null });
    const side = hero.x > WOODLOT.floor.x ? -1 : 1;
    const guard = { x: hero.x + side * 34, y: hero.y + 2 };
    const stand = { x: hero.x + side * 74, y: hero.y - 10 };
    this.focus = { x: hero.x + side * 40, y: hero.y - 62 };
    await devourer.stepTo(stand, 1700);
    await this.wait(700);
    if (companion) {
      companion.guide.appearAt({ x: hero.x - side * 70, y: hero.y + 26 });
      await companion.guide.walkTo(guard);
      companion.guide.tremble();
    }
    await this.wait(500);
    cutsceneStore.setState({ active: false });
    await this.tell(taken.stands);
    cutsceneStore.setState({ active: true, canSkip: false, subtitle: null });
    await this.wait(900);
    await devourer.stepTo({ x: guard.x + side * 6, y: guard.y + 4 }, 700);
    await devourer.closeHands();
    playSound('stomp');
    this.cameras.main.shake(300, 0.01);
    companion?.hide();
    await this.wait(1200);
    await devourer.swallowLight(guard);
    await this.wait(1100);
    await devourer.openHands();
    // Agora ele se inclina sobre quem ficou.
    await devourer.stepTo({ x: hero.x + side * 10, y: hero.y - 6 }, 1100);
    await devourer.bow();
    playSound('heart');
    await devourer.hesitate(2600);
    await this.wait(500);
    await devourer.leave({ x: hero.x + side * 190, y: hero.y - 70 });
    this.devourer = undefined;
    setSceneSong(undefined);
    await this.wait(1200);
    this.focus = { x: hero.x, y: hero.y - 20 };
    const arrow = new LoneArrow(this, hero);
    await arrow.search();
    arrow.destroy();
    await this.wait(1600);
    progressStore.setState({ night: 'lost' });
    this.tweens.add({ targets: hero, angle: 0, duration: 900, ease: 'Sine.easeOut' });
    await this.wait(1100);
    this.dropStone(guard);
    cutsceneStore.setState({ active: false });
    this.focus = undefined;
    sessionStore.setState({ phase: 'playing' });
  }

  private dropStone(at: Point): void {
    const { x, y } = keepInside(at, FLOOR);
    if (progressStore.getState().items.includes('claudio')) return;
    const image = this.add.image(x, y, PEBBLE).setOrigin(0.5, 1).setDepth(y);
    const glow = addGlow(this, x, y - 4, {
      radius: 20,
      alpha: 0.28,
      depth: y + 1,
      color: 0x9a96a4,
    });
    this.interactions.push({
      x,
      y,
      label: 'Olhar o chão',
      isActive: () => image.active,
      run: async () => {
        await this.tell(taken.stone);
        image.destroy();
        glow.destroy();
        gainItem('claudio');
        showNotice('Cláudio', 'Você recebeu uma pedra.');
        sessionStore.setState({ phase: 'playing' });
      },
    });
  }

  /** Aqui a vida cai rápido demais para parar e ensinar. */
  protected override get canHearVoice(): boolean {
    return false;
  }

  protected override guideTarget(): Point | undefined {
    return undefined;
  }
}
