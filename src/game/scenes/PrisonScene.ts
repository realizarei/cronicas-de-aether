import type * as Phaser from 'phaser';
import { foundNaya, iceLabels, nayaQuiet, teoLines } from '@/content/dialogues/chapterNine';
import { GUARDIAN } from '@/content/frost';
import { DOOR_PATH, PRISON, PRISON_PATHS } from '@/content/maps/cristalys';
import { auroraNpcs, IVO } from '@/content/npcs/aurora';
import { teo, trueNaya } from '@/content/npcs/cristalys';
import type { Point } from '@/core/movement/ellipse';
import { bridgesAlong, inset, keepOnWalkways } from '@/core/movement/walkways';
import { cutMusic, prepareSong, setHeat, setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { floatText, playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { Villager } from '../entities/Villager';
import { GUARDIAN_FRAME, ICE_COLORS, iceArt } from '../ice/art';
import { Guardian } from '../ice/Guardian';
import { AdventureScene } from './AdventureScene';

const BRAM = auroraNpcs.find(({ id }) => id === 'bram') ?? IVO;
const HALL = inset(PRISON.floor, 14);
const CELL = inset(PRISON.cell, 12);
const ENTRY = bridgesAlong(PRISON_PATHS, 13);
const DOORWAY = bridgesAlong([DOOR_PATH], 14);
/** Quem a Mímica copiava. */
const CAPTIVES = [
  { kind: 'frozen-a', x: 214, y: 356 },
  { kind: 'frozen-b', x: 282, y: 330 },
  { kind: 'frozen-c', x: 540, y: 330 },
  { kind: 'frozen-a', x: 606, y: 356 },
  { kind: 'frozen-b', x: 158, y: 420 },
  { kind: 'frozen-c', x: 664, y: 420 },
];
const step = () => progressStore.getState().cristalys;
const isFree = () => !['inside', 'guardian'].includes(step());

/** Debaixo do gelo. Um menino segura a porta, e a Naya desenha peixinhos do outro lado. */
export class PrisonScene extends AdventureScene {
  protected readonly area = PRISON;
  protected override readonly respawn = 'Cristalys';
  private guardian: Guardian | undefined;
  private marks!: Phaser.GameObjects.Graphics;
  private door!: Phaser.GameObjects.Image;
  private naya: Villager | undefined;
  private isFighting = false;
  private isTurning = false;
  private hasBegun = false;
  private spentFor = 0;
  private lastHealth = 0;
  private canWhistle = false;

  constructor() {
    super('Prison');
  }

  override preload(): void {
    super.preload();
    for (const name of ['prison', 'door', 'door-open', 'frozen-a', 'frozen-b', 'frozen-c'])
      this.load.image(iceArt(name), `assets/ice/${name}.png`);
    this.load.spritesheet(iceArt('guardian'), 'assets/ice/guardian.png', GUARDIAN_FRAME);
    for (const npc of [IVO, BRAM, teo, trueNaya]) Villager.preload(this, npc);
  }

  protected spawnPoint(): Point {
    return PRISON.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return isFree()
      ? keepOnWalkways(point, [HALL, CELL], [...ENTRY, ...DOORWAY])
      : keepOnWalkways(point, [HALL], ENTRY);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return this.isFighting && !this.isTurning && this.guardian ? [this.guardian] : [];
  }

  protected buildWorld(): void {
    this.isFighting = false;
    this.isTurning = false;
    this.hasBegun = false;
    this.canWhistle = false;
    this.spentFor = 0;
    this.guardian = undefined;
    const clear = () => bossStore.setState({ name: null, intro: null });
    clear();
    this.events.once('shutdown', clear);
    this.add.image(0, 0, iceArt('prison')).setOrigin(0);
    for (const { kind, x, y } of CAPTIVES)
      this.add.image(x, y, iceArt(kind)).setOrigin(0.5, 1).setDepth(y);
    const { door, naya } = PRISON;
    this.door = this.add
      .image(door.x, door.y, iceArt(isFree() ? 'door-open' : 'door'))
      .setOrigin(0.5, 1)
      .setDepth(isFree() ? 2 : door.y);
    addGlow(this, naya.x, naya.y - 30, { radius: 120, alpha: 0.4, depth: 3, color: 0x9fe8ff });
    this.marks = this.add.graphics().setDepth(2);
    this.naya =
      step() === 'freed' || !isFree() ? new Villager(this, { ...trueNaya, ...naya }) : undefined;
    this.naya?.face('up');
    if (!isFree()) {
      this.guardian = new Guardian(
        {
          scene: this,
          hero: this.controller,
          marks: this.marks,
          keep: (point) => keepOnWalkways(point, [HALL], []),
          wound: (damage) => this.wound(damage),
        },
        { x: door.x, y: door.y + 40 },
      );
      prepareSong('guardian');
    }
    this.interactions = [
      {
        x: naya.x,
        y: naya.y + 24,
        label: iceLabels.naya,
        isActive: () => step() === 'freed',
        run: () => this.findNaya(),
      },
      {
        x: PRISON.spawn.x,
        y: PRISON.spawn.y + 20,
        label: 'Subir para Cristalys',
        isActive: () => !this.isFighting && step() !== 'freed',
        run: async () => this.leaveTo('Cristalys', 'returned'),
      },
    ];
  }

  protected tick(deltaMs: number): void {
    this.marks.clear();
    const { guardian, hero } = this;
    if (!guardian || isFree()) return;
    if (!this.hasBegun) {
      guardian.breathe(deltaMs);
      if (hero.y < 580) void this.begin();
      return;
    }
    if (!this.isFighting || this.isTurning) return;
    guardian.update(deltaMs, 1 + guardian.cracks * 0.09);
    if (heroVitals.health < this.lastHealth) guardian.noteLanded();
    this.lastHealth = heroVitals.health;
    this.focus = { x: (hero.x + guardian.at.x) / 2, y: (hero.y + guardian.at.y) / 2 - 34 };
    const { health, maxHealth } = bossStore.getState();
    const next = GUARDIAN.cracksAt[guardian.cracks];
    if (guardian.isSpent) this.wearDown(deltaMs);
    else if (next !== undefined && health <= maxHealth * next) this.crack(guardian);
    else if (health <= 1) void this.refuseToFall();
  }

  protected override settle(deltaMs: number): void {
    if (!this.isTurning || !this.guardian) return;
    this.marks.clear();
    this.guardian.breathe(deltaMs);
  }

  private wound(damage: number): void {
    const { health, maxHealth } = bossStore.getState();
    const floor = maxHealth * (GUARDIAN.cracksAt[this.guardian?.cracks ?? 0] ?? 0);
    bossStore.setState({ health: Math.max(1, floor, health - damage) });
  }

  private async begin(): Promise<void> {
    this.hasBegun = true;
    this.isTurning = true;
    const { guardian } = this;
    if (!guardian) return;
    const isFirst = step() !== 'guardian';
    sessionStore.setState({ phase: 'cutscene' });
    this.hero.face('up');
    this.focus = { x: guardian.at.x, y: guardian.at.y + 30 };
    playSound('gate');
    this.cameras.main.shake(700, 0.007);
    playSparks(this, { x: guardian.at.x, y: guardian.at.y - 60 }, ICE_COLORS, 40, 900);
    await this.wait(1300);
    const { name, title, health } = GUARDIAN;
    if (isFirst) {
      bossStore.setState({ intro: { name, title } });
      await this.wait(2500);
      bossStore.setState({ intro: null });
      progressStore.setState({ cristalys: 'guardian' });
    }
    bossStore.setState({ name, health, maxHealth: health });
    this.lastHealth = heroVitals.health;
    this.isTurning = false;
    this.isFighting = true;
    sessionStore.setState({ phase: 'playing' });
    showNotice('Você já viu esses golpes', 'Escape da sequência inteira, e ele abre a guarda.');
  }

  /** O gelo do elmo racha, e ele fala um pouco mais. */
  private crack(guardian: Guardian): void {
    guardian.cracks += 1;
    playSound('critical');
    this.cameras.main.shake(360, 0.012);
    this.cameras.main.flash(120, 200, 236, 255);
    playSparks(this, { x: guardian.at.x, y: guardian.at.y - 84 }, ICE_COLORS, 50, this.front);
    this.bark([{ speaker: '???', text: teoLines.cracks[guardian.cracks] ?? '' }]);
    if (guardian.cracks >= 2) setHeat(1);
  }

  private async refuseToFall(): Promise<void> {
    const { guardian } = this;
    if (!guardian || this.isTurning) return;
    this.isTurning = true;
    this.shots.clear();
    sessionStore.setState({ phase: 'cutscene' });
    guardian.kneel();
    this.focus = { x: guardian.at.x, y: guardian.at.y - 20 };
    cutMusic();
    await this.wait(2300);
    playSound('gate');
    this.cameras.main.shake(500, 0.006);
    guardian.rise();
    await this.tell([{ speaker: '', text: teoLines.rises }]);
    setSceneSong('guardian');
    this.isTurning = false;
    this.spentFor = 0;
    sessionStore.setState({ phase: 'playing' });
  }

  /** Bater não adianta mais. Só para quando alguém dá a ordem de descansar. */
  private wearDown(deltaMs: number): void {
    this.spentFor += deltaMs;
    if (this.spentFor < GUARDIAN.risesMs) return;
    if (!progressStore.getState().gone.includes('ivo')) {
      void this.dismiss();
      return;
    }
    if (this.canWhistle) return;
    this.canWhistle = true;
    playSound('notice');
    showNotice('O apito', 'O apito do Mestre Ivo está no seu bolso.');
    const { hero } = this;
    this.interactions = [
      ...this.interactions,
      {
        // Dá para soprar de qualquer lugar.
        get x() {
          return hero.x;
        },
        get y() {
          return hero.y;
        },
        label: iceLabels.whistle,
        isActive: () => this.isFighting && !this.isTurning,
        run: () => this.dismiss(),
      },
    ];
  }

  private async dismiss(): Promise<void> {
    const { guardian, hero } = this;
    if (!guardian || this.isTurning) return;
    this.isTurning = true;
    this.isFighting = false;
    this.shots.clear();
    this.barks.hush();
    bossStore.setState({ name: null });
    sessionStore.setState({ phase: 'cutscene' });
    cutMusic();
    const { gone } = progressStore.getState();
    const hasIvo = !gone.includes('ivo');
    this.focus = { x: guardian.at.x, y: guardian.at.y };
    let ivo: Villager | undefined;
    if (hasIvo) {
      const door = this.resolveCollision({ x: guardian.at.x + 10, y: 640 });
      ivo = new Villager(this, { ...IVO, ...door });
      playSound('stomp');
      await this.tell(teoLines.enters);
      sessionStore.setState({ phase: 'cutscene' });
      await ivo.walkTo({ x: guardian.at.x + 52, y: guardian.at.y + 26 });
      ivo.lookAt(guardian.at);
    } else {
      hero.face('up');
      for (const ms of [240, 240, 760]) {
        playSound('zap');
        floatText(this, { x: hero.x, y: hero.y - 44 }, 'fiu!', '#ffe27a', true);
        await this.wait(ms);
      }
    }
    guardian.kneel();
    guardian.breathe(0);
    playSound('gate');
    await this.wait(1300);
    if (!hasIvo) await this.tell(teoLines.whistled);
    sessionStore.setState({ phase: 'cutscene' });
    const at = { x: guardian.at.x, y: guardian.at.y };
    playSparks(this, { x: at.x, y: at.y - 40 }, ICE_COLORS, 110, this.front);
    playSound('critical');
    this.cameras.main.flash(300, 220, 244, 255);
    guardian.hide();
    const boy = new Villager(this, { ...teo, ...at });
    boy.lookAt(ivo ?? hero);
    setSceneSong('truth');
    await this.wait(1200);
    await this.tell([teoLines.asks]);
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(500);
    await this.tell([hasIvo ? teoLines.answers : teoLines.alone]);
    sessionStore.setState({ phase: 'cutscene' });
    boy.face('down');
    this.tweens.add({ targets: boy, angle: 80, duration: 700, ease: 'Quad.easeIn' });
    await this.wait(1600);
    if (gone.includes('bram')) {
      this.tweens.add({ targets: boy, angle: 0, duration: 400 });
      await this.wait(500);
      await this.tell(teoLines.orphan);
    } else await this.reunite();
    sessionStore.setState({ phase: 'cutscene' });
    this.cameras.main.fadeOut(700, 6, 8, 24);
    await this.wait(900);
    boy.leave();
    ivo?.leave();
    hero.setPosition(PRISON.door.x, PRISON.door.y + 78).face('up');
    this.door.setTexture(iceArt('door-open')).setDepth(2);
    this.reward(GUARDIAN.xp);
    progressStore.setState({ cristalys: 'freed' });
    this.focus = undefined;
    setSceneSong(undefined);
    this.cameras.main.fadeIn(700, 6, 8, 24);
    await this.wait(800);
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** Dias depois, na forja de Aurora. */
  private async reunite(): Promise<void> {
    const camera = this.cameras.main;
    camera.fadeOut(900, 6, 8, 24);
    await this.wait(1100);
    const [x, y] = [PRISON.floor.x, PRISON.floor.y];
    const depth = this.front + 10;
    const stage = [
      this.add.rectangle(x, y, 900, 700, 0x140c1c).setDepth(depth),
      this.add.ellipse(x, y + 14, 250, 74, 0x4a2c30).setDepth(depth + 1),
      this.add
        .rectangle(x + 66, y - 2, 40, 16, 0x5a546e)
        .setStrokeStyle(2, 0x161322)
        .setDepth(depth + 2),
      this.add
        .rectangle(x + 66, y + 14, 16, 18, 0x3c3750)
        .setStrokeStyle(2, 0x161322)
        .setDepth(depth + 2),
      addGlow(this, x + 30, y - 20, { radius: 150, alpha: 0.6, depth: depth + 3, color: 0xff9a4a }),
    ];
    const father = new Villager(this, { ...BRAM, x: x + 26, y: y + 18 });
    const son = new Villager(this, { ...teo, x: x - 92, y: y + 18 });
    for (const person of [father, son]) person.setDepth(depth + 4);
    father.face('left');
    this.focus = { x, y: y + 24 };
    camera.fadeIn(900, 6, 8, 24);
    await this.wait(900);
    this.tweens.add({ targets: son, x: x - 14, duration: 1500 });
    son.run('right');
    await this.wait(1500);
    son.face('right');
    playSound('heart');
    await this.wait(700);
    await this.tell(teoLines.forge);
    sessionStore.setState({ phase: 'cutscene' });
    // Ele não solta o menino por um bom tempo.
    this.tweens.add({ targets: father, x: x + 6, duration: 700 });
    await this.wait(2600);
    camera.fadeOut(900, 6, 8, 24);
    await this.wait(1000);
    for (const part of stage) part.destroy();
    father.leave();
    son.leave();
  }

  /** Ela perdoa. Não na mesma cena. */
  private async findNaya(): Promise<void> {
    const { naya, hero } = this;
    if (!naya) return;
    sessionStore.setState({ phase: 'cutscene' });
    cutMusic();
    hero.setPosition(PRISON.naya.x, PRISON.naya.y + 40).face('up');
    this.hound?.settleAt({ x: PRISON.naya.x - 60, y: PRISON.naya.y + 34 });
    this.hound?.act('sit', naya);
    this.focus = { x: PRISON.naya.x, y: 128 };
    // A pedra na parede. Mais um peixinho.
    for (let i = 0; i < 3; i++) {
      playSound('click');
      playSparks(this, { x: naya.x + 8, y: naya.y - 34 }, [0xffffff], 4, this.front);
      await this.wait(620);
    }
    await this.wait(900);
    naya.face('down');
    await this.wait(1100);
    await this.tell(foundNaya.slice(0, 1));
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(700);
    await this.tell(foundNaya.slice(1, 4));
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(1200);
    await this.tell(foundNaya.slice(4));
    sessionStore.setState({ phase: 'cutscene' });
    // O Carvão cheira. E se deita no pé dela.
    this.hound?.act('sit', naya);
    await this.hound?.runTo({ x: naya.x - 26, y: naya.y + 14 }, 80);
    this.hound?.act('lie', naya);
    addPulse(this, naya.x - 20, naya.y, { radius: 50, depth: this.front, color: 0xffb070 });
    playSound('heal');
    await this.wait(2000);
    this.cameras.main.fadeOut(900, 230, 244, 255);
    await this.wait(1100);
    progressStore.setState({ cristalys: 'found', naya: 'saved' });
    await this.tell(nayaQuiet);
    sessionStore.setState({ phase: 'cutscene' });
    this.scene.start('Cristalys', { arrival: 'returned' });
  }
}
