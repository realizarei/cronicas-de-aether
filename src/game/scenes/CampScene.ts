import {
  blankLetter,
  type Camp,
  type Camper,
  type CampId,
  campLabels,
  campLines,
  camps,
  password,
} from '@/content/dialogues/camps';
import { trueNaya } from '@/content/npcs/cristalys';
import { scarredVesper } from '@/content/npcs/mine';
import type { Npc } from '@/content/npcs/types';
import type { SongId } from '@/content/songs';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { GAME_HEIGHT, GAME_WIDTH } from '@/shared/display';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { beastArt, loadBeastArt } from '../beast/art';
import { showLetter } from '../beast/letter';
import type { Target } from '../combat/target';
import { Villager } from '../entities/Villager';
import { lightCampfire } from '../forest/Campfire';
import { clearPrompts, pressPrompt } from '../systems/pressPrompt';
import { AdventureScene } from './AdventureScene';

export interface CampRequest {
  id: CampId;
  next: string;
  data: object;
}

const NIGHT = { name: 'Fogueira', width: GAME_WIDTH, height: GAME_HEIGHT };
const FIRE = { x: 240, y: 152 };
const EMPTY = { x: 240, y: 108 };
const SEATS: Record<Camper, Point> = { naya: { x: 174, y: 148 }, vesper: { x: 308, y: 148 } };
const PEOPLE: Record<Camper, Npc> = {
  naya: { ...trueNaya, ...SEATS.naya },
  vesper: { ...scarredVesper, ...SEATS.vesper },
};
const LETTER = { x: 316, y: 208 };
const SKY = { x: 112, y: 196 };
const BED = { x: 392, y: 172 };
const TREES = [
  ['dark-pine', 34, 118],
  ['dark-oak', 104, 84],
  ['dark-pine', 452, 112],
  ['dark-oak', 384, 82],
  ['dark-pine', 178, 62],
  ['dark-pine', 306, 60],
] as const;

/** Uma noite na estrada. Dá para conversar com todo mundo, ou só dormir. */
export class CampScene extends AdventureScene {
  protected readonly area = NIGHT;
  protected override readonly respawn = 'Camp';
  private request!: CampRequest;
  private done = new Set<string>();
  private hasOpened = false;
  private paper: { destroy: () => void } | undefined;

  constructor() {
    super('Camp');
  }

  init(data: Partial<CampRequest>): void {
    // Quando a cena quebra, ela recomeça sem o pedido: continua valendo o da mesma noite.
    const { id, next } = data;
    if (id && next) this.request = { id, next, data: data.data ?? {} };
  }

  override preload(): void {
    super.preload();
    loadBeastArt(this, ['field']);
    for (const name of ['dark-pine', 'dark-oak', 'log'])
      if (!this.textures.exists(`camp-${name}`))
        this.load.image(`camp-${name}`, `assets/forest/${name}.png`);
    this.load.image('item-claudio', 'assets/ui/item-claudio.png');
    for (const npc of Object.values(PEOPLE)) Villager.preload(this, npc);
  }

  private get night(): Camp {
    return camps[this.request.id];
  }

  protected override get song(): SongId | undefined {
    return 'memory';
  }

  protected spawnPoint(): Point {
    return { x: 240, y: 204 };
  }

  protected resolveCollision({ x, y }: Point): Point {
    const at = { x: Math.max(40, Math.min(440, x)), y: Math.max(122, Math.min(250, y)) };
    const [dx, dy] = [at.x - FIRE.x, (at.y - FIRE.y) * 1.7];
    const far = Math.hypot(dx, dy);
    const room = 30;
    if (far >= room || far === 0) return at;
    return { x: FIRE.x + (dx / far) * room, y: FIRE.y + (dy / far / 1.7) * room };
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    this.done = new Set();
    this.hasOpened = false;
    this.events.once('shutdown', () => {
      clearPrompts();
      cutsceneStore.setState({ active: false, subtitle: null });
      this.paper?.destroy();
      this.paper = undefined;
    });
    this.add.image(0, 0, beastArt('field')).setOrigin(0).setDepth(0);
    for (const [name, x, y] of TREES)
      this.add.image(x, y, `camp-${name}`).setOrigin(0.5, 1).setDepth(y);
    lightCampfire(this, FIRE);
    this.add.image(EMPTY.x, EMPTY.y, 'camp-log').setOrigin(0.5, 1).setDepth(EMPTY.y);
    this.drawBed();

    const { talks, empty, letter } = this.night;
    for (const who of ['naya', 'vesper'] as const) {
      const lines = talks[who];
      if (!lines) continue;
      const npc = PEOPLE[who];
      this.interactions.push(
        this.addVillager(npc, async () => {
          if (!this.done.has(who)) await this.converse(who, lines);
          else await this.tell([campLines.after]);
          this.free();
        }),
      );
      this.villagerOf(npc.id)?.lookAt(FIRE);
    }
    this.interactions.push(
      {
        ...EMPTY,
        y: EMPTY.y + 12,
        label: campLabels.empty,
        isActive: () => !this.done.has('empty'),
        run: async () => {
          await this.tell(empty);
          this.done.add('empty');
          this.free();
        },
      },
      {
        ...LETTER,
        label: campLabels.letter,
        isActive: () => !this.done.has('letter'),
        run: () => this.read(letter),
      },
      {
        ...SKY,
        label: campLabels.sky,
        isActive: () => !this.done.has('sky'),
        run: () => this.askTheSky(),
      },
      { ...BED, label: campLabels.sleep, isSpent: () => true, run: () => this.rest() },
    );
    const envelope = this.add.graphics().setDepth(LETTER.y);
    envelope
      .fillStyle(0x07060e)
      .fillRect(LETTER.x - 8, LETTER.y - 11, 16, 11)
      .fillStyle(0xe9dcc4)
      .fillRect(LETTER.x - 7, LETTER.y - 10, 14, 9)
      .fillStyle(0xa33a3a)
      .fillRect(LETTER.x - 1, LETTER.y - 7, 3, 3);
    this.envelope = envelope;
    if (progressStore.getState().items.includes('claudio'))
      this.add
        .image(EMPTY.x + 8, EMPTY.y - 13, 'item-claudio')
        .setScale(0.5)
        .setOrigin(0.5, 1)
        .setDepth(EMPTY.y + 1);
  }

  private envelope!: { setVisible: (isVisible: boolean) => unknown };

  private drawBed(): void {
    this.add
      .graphics()
      .setDepth(1)
      .fillStyle(0x07060e)
      .fillRect(BED.x - 21, BED.y - 13, 42, 20)
      .fillStyle(0x6b4a6a)
      .fillRect(BED.x - 20, BED.y - 12, 40, 18)
      .fillStyle(0x8c6484)
      .fillRect(BED.x - 20, BED.y - 12, 40, 4)
      .fillStyle(0xd8cbb4)
      .fillRect(BED.x - 18, BED.y - 10, 10, 13);
  }

  protected tick(): void {
    if (this.hasOpened) return;
    this.hasOpened = true;
    void this.tell(this.night.opening).then(() => this.free());
  }

  private free(): void {
    sessionStore.setState({ phase: 'playing' });
  }

  private async converse(who: Camper, lines: Camp['opening']): Promise<void> {
    await this.tell(lines);
    this.done.add(who);
    if (who !== 'naya' || this.request.id !== 'paginara') return;
    const answer = await this.choose(password.asks, password.answers);
    await this.tell(answer === 0 ? password.right : password.wrong);
  }

  private async read({ text, sign, shake }: Camp['letter']): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    // Só a folha na tela: o placar e a vida somem enquanto ele lê.
    cutsceneStore.setState({ active: true, canSkip: false, subtitle: null });
    this.envelope.setVisible(false);
    playSound('scratch');
    this.paper = showLetter(this, this.front + 80, { text, sign, shake });
    if (text) await pressPrompt([{ code: 'KeyE', label: campLabels.keep }], true);
    else {
      await this.wait(1400);
      await this.tell(blankLetter);
    }
    clearPrompts();
    this.paper.destroy();
    this.paper = undefined;
    cutsceneStore.setState({ active: false, subtitle: null });
    this.done.add('letter');
    const { items } = progressStore.getState();
    if (!items.includes('cartas')) progressStore.setState({ items: [...items, 'cartas'] });
    this.free();
  }

  private async askTheSky(): Promise<void> {
    const { sky } = this.night;
    this.hero.face('up');
    const answer = await this.choose(campLines.sky, [
      ...sky.map(({ asks }) => asks),
      campLabels.nothing,
    ]);
    const picked = sky[answer];
    if (picked) {
      await this.tell(picked.answers);
      this.done.add('sky');
    }
    this.free();
  }

  private async rest(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    this.cameras.main.fadeOut(1000, 6, 4, 10);
    await this.wait(1100);
    const { id, next, data } = this.request;
    const { camps: slept } = progressStore.getState();
    progressStore.setState({ camps: [...slept, id] });
    this.scene.start(next, data);
  }
}
