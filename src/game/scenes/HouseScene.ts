import { CREDITS_MS } from '@/content/devourer';
import { epilogueLine, eveLabels, eveLines, tableLines } from '@/content/dialogues/chapterEighteen';
import { MAELIS_HOUSE } from '@/content/maps/last';
import { auroraNpcs } from '@/content/npcs/aurora';
import type { Npc } from '@/content/npcs/types';
import type { SongId } from '@/content/songs';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect, type Rect } from '@/core/movement/rect';
import { cutMusic } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { commands } from '@/shared/commands';
import { creditsStore } from '@/shared/stores/creditsStore';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { panelStore } from '@/shared/stores/panelStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { addMotes } from '../effects/motes';
import { SOUL_BODY } from '../entities/Hero';
import { Villager } from '../entities/Villager';
import { lastArt, loadLastArt } from '../last/art';
import { saveOnArrival } from '../systems/saveGame';
import { keepOutOfRect } from '../vitralia/obstacles';
import { AdventureScene } from './AdventureScene';

const { floor, table, seats, bed } = MAELIS_HOUSE;
const MAELIS = auroraNpcs.find(({ id }) => id === 'maelis') as Npc;
const WALLS: readonly Rect[] = [
  { left: table.x - 48, right: table.x + 48, top: table.y - 26, bottom: table.y + 2 },
  { left: bed.x - 44, right: bed.x + 44, top: bed.y - 30, bottom: bed.y + 2 },
];

/** A casa da Maelis: a véspera, e a manhã em que a mesa está posta para dois. */
export class HouseScene extends AdventureScene {
  protected readonly area = MAELIS_HOUSE;
  protected override readonly respawn = 'House';
  private hasBegun = false;
  private isBusy = false;
  private hasEaten = false;
  private maelis: Villager | undefined;

  constructor() {
    super('House');
  }

  override preload(): void {
    super.preload();
    loadLastArt(this, ['floor-house', 'table', 'bed', 'chair']);
    Villager.preload(this, MAELIS);
    this.load.image('item-bolo', 'assets/ui/item-bolo.png');
  }

  /** De manhã, depois de tudo. */
  private get isMorning(): boolean {
    return progressStore.getState().finale !== 'eve';
  }

  protected spawnPoint(): Point {
    return MAELIS_HOUSE.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return WALLS.reduce(keepOutOfRect, keepInsideRect(point, floor));
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected override get song(): SongId | undefined {
    return this.isMorning ? 'crust' : 'eve';
  }

  protected buildWorld(): void {
    this.hasBegun = false;
    this.isBusy = false;
    this.hasEaten = false;
    this.maelis = undefined;
    const clear = () => {
      creditsStore.setState({ isRolling: false });
      cutsceneStore.setState({ active: false, subtitle: null });
      panelStore.setState({ panel: null });
    };
    clear();
    this.events.once('shutdown', clear);
    this.add.image(0, 0, lastArt('floor-house')).setOrigin(0).setDepth(-1);
    for (const { x, y } of [seats.hero, seats.maelis])
      this.add
        .image(x, y - 4, lastArt('chair'))
        .setOrigin(0.5, 1)
        .setDepth(y - 30);
    this.add.sprite(table.x, table.y, lastArt('table'), 0).setOrigin(0.5, 1).setDepth(table.y);
    this.add
      .sprite(bed.x, bed.y, lastArt('bed'), this.isMorning ? 0 : 1)
      .setOrigin(0.5, 1)
      .setDepth(bed.y);
    addGlow(this, 110, 116, { radius: 80, alpha: 0.55, depth: 1, color: 0xffa050 });
    addGlow(this, table.x, table.y - 56, {
      radius: 50,
      alpha: 0.4,
      depth: table.y + 1,
      color: 0xffd08a,
    });
    addGlow(this, 240, 66, {
      radius: 110,
      alpha: this.isMorning ? 0.55 : 0.12,
      depth: 1,
      color: 0xffe0a8,
    });
    addMotes(this, MAELIS_HOUSE, {
      colors: [0xffe9c0, 0xffd08a],
      count: 26,
      depth: this.front - 3,
    });
    if (this.isMorning) this.maelis = new Villager(this, { ...MAELIS, ...seats.maelis });
    this.maelis?.face('left');
    this.interactions = this.isMorning
      ? [
          {
            x: seats.hero.x - 20,
            y: seats.hero.y + 14,
            label: eveLabels.sit,
            isActive: () => !this.hasEaten,
            run: () => this.sitDown(),
          },
        ]
      : [
          {
            x: bed.x - 40,
            y: bed.y + 14,
            label: 'Falar com a Maelis',
            run: () => this.talkInBed(),
          },
        ];
  }

  protected tick(): void {
    if (!this.hasBegun) {
      this.hasBegun = true;
      if (this.isMorning) this.bark(tableLines.enters);
      return;
    }
    if (!this.isMorning && this.hero.y > floor.bottom - 3 && !this.isBusy)
      this.leaveTo('Eve', 'returned');
  }

  /** A véspera. */
  private async talkInBed(): Promise<void> {
    if (this.isBusy) return;
    this.isBusy = true;
    const { farewell } = progressStore.getState();
    if (farewell)
      await this.tell(eveLines.replies[['always', 'maybe', 'silence'].indexOf(farewell)] ?? []);
    else {
      this.hero.face('right');
      this.focus = { x: bed.x - 30, y: bed.y - 10 };
      await this.tell(eveLines.bed);
      const answer = await this.choose(eveLines.asks, eveLines.answers);
      await this.tell(eveLines.replies[answer] ?? []);
      progressStore.setState({
        farewell: (['always', 'maybe', 'silence'] as const)[answer] ?? 'silence',
      });
      this.focus = undefined;
    }
    this.isBusy = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** O bolo, guardado o jogo inteiro. O botão de usar acende. */
  private async sitDown(): Promise<void> {
    if (this.isBusy || !this.maelis) return;
    this.isBusy = true;
    const { hero, maelis } = this;
    sessionStore.setState({ phase: 'cutscene' });
    hero.setPosition(seats.hero.x, seats.hero.y);
    hero.face('right');
    this.focus = { x: table.x, y: table.y - 34 };
    await this.wait(1200);
    panelStore.setState({ panel: 'cake' });
    await new Promise<void>((resolve) => {
      const off = commands.on('cake:use', () => {
        off();
        resolve();
      });
    });
    panelStore.setState({ panel: null });
    playSound('shimmer');
    const slice = this.add
      .image(table.x + 26, table.y - 42, 'item-bolo')
      .setDisplaySize(16, 16)
      .setDepth(table.y + 1);
    progressStore.setState(({ items }) => ({ items: items.filter((id) => id !== 'bolo') }));
    await this.wait(1400);
    await this.tell(tableLines.eats.slice(0, 3));
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(600);
    slice.setScale(slice.scaleX * 0.7);
    playSound('crumbs');
    await this.tell(tableLines.eats.slice(3));
    sessionStore.setState({ phase: 'cutscene' });
    // A cabeça no ombro. A luz da manhã entra pela janela.
    maelis.settleAt({ x: hero.x + 15, y: hero.y + 1 });
    maelis.face('down');
    hero.face('down');
    this.tweens.add({ targets: maelis, angle: -13, duration: 1100, ease: 'Sine.easeInOut' });
    const sun = this.add
      .rectangle(0, 0, MAELIS_HOUSE.width, MAELIS_HOUSE.height, 0xffe0a0, 0)
      .setOrigin(0)
      .setDepth(this.front - 2);
    this.tweens.add({ targets: sun, fillAlpha: 0.2, duration: 9000 });
    await this.wait(2600);
    // O jogador pode levantar quando quiser. O jogo não apressa.
    this.hasEaten = true;
    this.controller.wading = 0;
    this.interactions = [{ x: hero.x, y: hero.y, label: eveLabels.rise, run: () => this.roll() }];
    this.isBusy = false;
    sessionStore.setState({ phase: 'playing' });
  }

  private async roll(): Promise<void> {
    if (this.isBusy) return;
    this.isBusy = true;
    sessionStore.setState({ phase: 'cutscene' });
    cutsceneStore.setState({ active: true, canSkip: false, subtitle: null });
    creditsStore.setState({ isRolling: true, ms: CREDITS_MS });
    await this.wait(CREDITS_MS + 400);
    this.cameras.main.fadeOut(1600, 6, 4, 15);
    await this.wait(1700);
    creditsStore.setState({ isRolling: false });
    await this.wakeVesper();
  }

  /** No santuário vazio, uma alma branca abre os olhos. */
  private async wakeVesper(): Promise<void> {
    cutMusic();
    const depth = this.front * 3;
    this.add
      .rectangle(0, 0, MAELIS_HOUSE.width, MAELIS_HOUSE.height, 0x0d0a22)
      .setOrigin(0)
      .setDepth(depth);
    const at = { x: 240, y: 168 };
    this.focus = { x: at.x, y: at.y - 20 };
    addGlow(this, at.x, at.y - 14, { radius: 80, alpha: 0.5, depth: depth + 1, color: 0xc9fff8 });
    const soul = this.add
      .sprite(at.x, at.y, SOUL_BODY, 0)
      .setOrigin(0.5, 1)
      .setScale(2)
      .setDepth(depth + 2);
    // A cicatriz no rosto.
    this.add
      .rectangle(at.x + 8, at.y - 36, 2, 9, 0xcc4c70)
      .setAngle(-24)
      .setDepth(depth + 3);
    await this.wait(900);
    this.cameras.main.fadeIn(2600, 6, 4, 15);
    this.tweens.add({ targets: soul, y: at.y - 3, duration: 1500, yoyo: true, repeat: -1 });
    await this.wait(3400);
    cutsceneStore.setState({
      active: true,
      canSkip: false,
      subtitle: { text: epilogueLine.text, voice: epilogueLine.speaker },
    });
    await this.wait(5200);
    cutsceneStore.setState({ subtitle: null });
    this.cameras.main.fadeOut(2200, 6, 4, 15);
    await this.wait(2400);
    // Quem continuar depois acorda em Aurora, de manhã.
    progressStore.setState({ finale: 'peace', stripped: 0, cravings: 0 });
    saveOnArrival('Eve');
    this.scene.start('Title');
  }
}
