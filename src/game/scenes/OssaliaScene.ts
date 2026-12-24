import type * as Phaser from 'phaser';
import {
  askAgain,
  askTalks,
  bookLines,
  carnivalLines,
  caveiraTalks,
  jarlAgain,
  jarlLines,
  newsLines,
  ossaliaLabels,
  ossaliaNotices,
  ossaliaTalks,
  ottoLines,
} from '@/content/dialogues/chapterThirteen';
import { CARNIVAL } from '@/content/maps/ossalia';
import { trueNaya } from '@/content/npcs/cristalys';
import { scarredVesper } from '@/content/npcs/mine';
import { caveira, cempa, cravo, death, oldJarl, revelers } from '@/content/npcs/ossalia';
import type { Npc } from '@/content/npcs/types';
import type { DialogueLine } from '@/core/dialogue/types';
import { directionFromVector } from '@/core/movement/direction';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect, type Rect } from '@/core/movement/rect';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { isVesperGone, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { addMotes } from '../effects/motes';
import { Villager } from '../entities/Villager';
import { loadOssaliaArt, ossaliaArt, PETAL_COLORS } from '../ossalia/art';
import { keepOutOfRect } from '../vitralia/obstacles';
import { AdventureScene, type Arrival } from './AdventureScene';

const { fountain, floor, table, stall, bench, bandstand, book, gate } = CARNIVAL;
const NAYA: Npc = { ...trueNaya, x: 330, y: 268 };
const VESPER: Npc = { ...scarredVesper, x: 268, y: 398 };
const OTTO: Npc = { id: 'otto', name: 'Otto', ...CARNIVAL.drummer, talks: [] };
const box = ({ x, y }: Point, half: number, tall: number): Rect => ({
  left: x - half,
  right: x + half,
  top: y - tall,
  bottom: y,
});
const WALLS: readonly Rect[] = [
  ...CARNIVAL.houses.map((at) => box(at, 56, 40)),
  ...CARNIVAL.candles.map((at) => box(at, 13, 9)),
  box({ x: fountain.x, y: fountain.y + 20 }, 58, 38),
  box({ x: table.x, y: table.y }, 84, 34),
  box({ x: stall.x, y: stall.y }, 48, 30),
  box({ x: bandstand.x, y: bandstand.y }, 58, 26),
  box({ x: book.x, y: book.y - 6 }, 62, 26),
  box({ x: bench.x - 18, y: bench.y - 4 }, 34, 20),
];
/** Quem dança: tamanho da roda e velocidade. */
const DANCE = { rx: 108, ry: 74, perMs: 0.00021 };
const FIREWORKS = [0xe0457b, 0x3fb8af, 0xf59a58, 0xa884cc, 0xb8f4e8];

/** Ossália: o carnaval na terra dos mortos. */
export class OssaliaScene extends AdventureScene {
  protected readonly area = CARNIVAL;
  protected override readonly respawn = 'Ossalia';
  private hasBegun = false;
  private dancers: Villager[] = [];
  private turn = 0;
  private rocketIn = 0;
  private water!: Phaser.GameObjects.Sprite;
  private late: Villager | undefined;

  constructor() {
    super('Ossalia');
  }

  override preload(): void {
    super.preload();
    loadOssaliaArt(this, [
      'floor-carnival',
      'house-rose',
      'house-teal',
      'bandstand',
      'drum',
      'fountain',
      'table',
      'stall',
      'candles',
      'marigold',
      'bench',
      'altar',
      'gate',
      'flags',
    ]);
    for (const npc of [caveira, oldJarl, cempa, cravo, death, ...revelers, NAYA, VESPER, OTTO])
      Villager.preload(this, npc);
  }

  protected spawnPoint(arrival: Arrival): Point {
    return arrival === 'returned' ? { x: gate.x, y: gate.y - 40 } : CARNIVAL.spawn;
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

  private get step() {
    return progressStore.getState().ossalia;
  }

  protected buildWorld(): void {
    this.hasBegun = false;
    this.turn = 0;
    this.rocketIn = 600;
    this.late = undefined;
    this.paintPlace();
    this.dancers = Array.from({ length: 6 }, (_, i) => {
      const npc = revelers[i % revelers.length] as Npc;
      return new Villager(this, npc);
    });
    this.moveDancers(0);
    if (this.step === 'jarl' || this.step === 'death') this.showLate();
    this.interactions = [
      this.talking(caveira, () => this.talkCaveira()),
      this.talking(OTTO, () => this.talkOtto()),
      this.talking(cempa, () => this.askAbout('cempa')),
      this.talking(cravo, () => this.askAbout('cravo')),
      this.talking(oldJarl, () => this.talkJarl()),
      this.talking(NAYA, () =>
        this.tell(this.step === 'told' ? ossaliaTalks.after : ossaliaTalks.naya),
      ),
      {
        x: table.x,
        y: table.y + 8,
        label: ossaliaLabels.table,
        run: async () => {
          await this.tell(ossaliaTalks.table);
          sessionStore.setState({ phase: 'playing' });
        },
      },
      {
        x: gate.x,
        y: gate.y - 12,
        label: ossaliaLabels.gate,
        isActive: () => this.step === 'jarl' || this.step === 'death',
        run: async () => this.leaveTo('Reaper'),
      },
      {
        x: book.x,
        y: book.y + 8,
        label: ossaliaLabels.book,
        isActive: () => this.step === 'spared',
        run: () => this.readBook(),
      },
    ];
    if (!isVesperGone(progressStore.getState()))
      this.interactions.push(this.talking(VESPER, () => this.tell(ossaliaTalks.vesper)));
  }

  private paintPlace(): void {
    const put = (name: string, { x, y }: Point, depth = y) =>
      this.add.image(x, y, ossaliaArt(name)).setOrigin(0.5, 1).setDepth(depth);
    const glow = (x: number, y: number, radius: number, color: number, alpha = 0.5) =>
      addGlow(this, x, y, { radius, alpha, depth: y + 40, color });
    this.add.image(0, 0, ossaliaArt('floor-carnival')).setOrigin(0).setDepth(-1);
    for (const house of CARNIVAL.houses) {
      put(house.kind, house);
      for (const s of [-1, 1]) glow(house.x + s * 34, house.y - 40, 44, 0xf59a58, 0.45);
    }
    put('altar', book);
    put('bandstand', bandstand, bandstand.y - 8);
    this.add
      .image(OTTO.x + 1, OTTO.y + 5, ossaliaArt('drum'))
      .setOrigin(0.5, 1)
      .setDepth(OTTO.y + 1);
    put('table', table);
    put('stall', stall);
    put('bench', { x: bench.x + 14, y: bench.y });
    put('gate', { x: gate.x, y: gate.y + 16 });
    for (const at of CARNIVAL.marigolds) put('marigold', at);
    for (const at of CARNIVAL.candles) {
      put('candles', at);
      glow(at.x, at.y - 22, 60, 0xf59a58, 0.55);
    }
    this.water = this.add
      .sprite(fountain.x, fountain.y + 26, ossaliaArt('fountain'), 0)
      .setOrigin(0.5, 1)
      .setDepth(fountain.y + 20);
    glow(fountain.x, fountain.y - 10, 100, 0x3fb8af, 0.45);
    glow(book.x, book.y - 40, 70, 0xf59a58, 0.5);
    glow(bandstand.x, bandstand.y - 50, 80, 0xe0457b, 0.4);
    glow(table.x, table.y - 34, 66, 0xf59a58, 0.45);
    glow(bench.x, bench.y - 30, 84, 0x8cb8e8, 0.45);
    this.hangFlags();
    addMotes(this, CARNIVAL, {
      colors: PETAL_COLORS,
      count: 44,
      depth: this.front - 3,
      look: 'page',
    });
    addMotes(this, CARNIVAL, { colors: [0xffcf9c, 0xf59a58], count: 40, depth: this.front - 3 });
  }

  /** Cordões de papel picado de uma casa à outra, por cima de tudo. */
  private hangFlags(): void {
    const cords: readonly (readonly [number, number, number, number])[] = [
      [74, 92, 292, 74],
      [292, 74, 508, 74],
      [508, 74, 722, 96],
      [30, 206, 330, 198],
      [470, 198, 770, 214],
      [40, 478, 380, 500],
      [430, 500, 640, 470],
    ];
    for (const [ax, ay, bx, by] of cords) {
      const count = Math.floor((bx - ax) / 17);
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        const flag = this.add
          .image(
            ax + (bx - ax) * t,
            ay + (by - ay) * t + Math.sin(t * Math.PI) * 26,
            ossaliaArt('flags'),
            i % 4,
          )
          .setOrigin(0.5, 0)
          .setDepth(this.front - 4);
        this.tweens.add({
          targets: flag,
          angle: { from: -7, to: 7 },
          duration: 900 + (i % 5) * 120,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
          delay: i * 70,
        });
      }
    }
  }

  protected tick(deltaMs: number): void {
    this.liven(deltaMs);
    if (this.hasBegun) return;
    this.hasBegun = true;
    if (this.step === 'unseen') void this.arriving();
  }

  /** A festa não para nem durante as conversas. */
  protected override settle(deltaMs: number): void {
    this.liven(deltaMs);
  }

  private liven(deltaMs: number): void {
    this.turn += deltaMs;
    this.moveDancers(deltaMs);
    this.water.setFrame(Math.floor(this.turn / 260) % 2);
    this.rocketIn -= deltaMs;
    if (this.rocketIn > 0) return;
    this.rocketIn = 900 + Math.random() * 1700;
    this.launch();
  }

  private moveDancers(_deltaMs: number): void {
    for (const [i, dancer] of this.dancers.entries()) {
      const angle = this.turn * DANCE.perMs + (i / this.dancers.length) * Math.PI * 2;
      const hop = Math.abs(Math.sin(this.turn / 190 + i)) * 5;
      dancer.settleAt({
        x: fountain.x + Math.cos(angle) * DANCE.rx,
        y: fountain.y + 6 + Math.sin(angle) * DANCE.ry,
      });
      dancer.setY(dancer.y - hop);
      dancer.run(directionFromVector(-Math.sin(angle), Math.cos(angle)) ?? 'down');
    }
  }

  /** Um fogo de artifício no céu atrás das casas. */
  private launch(): void {
    const at = { x: 60 + Math.random() * 680, y: 26 + Math.random() * 46 };
    const color = FIREWORKS[Math.floor(Math.random() * FIREWORKS.length)] ?? 0xffffff;
    const spark = this.add.rectangle(at.x, 126, 2, 5, color).setDepth(1);
    this.tweens.add({
      targets: spark,
      y: at.y,
      duration: 520,
      ease: 'Quad.easeOut',
      onComplete: () => {
        spark.destroy();
        const light = addGlow(this, at.x, at.y, { radius: 90, alpha: 0.9, depth: 1, color });
        this.tweens.add({
          targets: light,
          alpha: 0,
          duration: 900,
          onComplete: () => light.destroy(),
        });
        for (let i = 0; i < 26; i++) {
          const angle = (i / 26) * Math.PI * 2;
          const far = i % 2 ? 34 : 20;
          const bit = this.add.rectangle(at.x, at.y, 2, 2, i % 3 ? color : 0xfff6e6).setDepth(1);
          this.tweens.add({
            targets: bit,
            x: at.x + Math.cos(angle) * far,
            y: at.y + Math.sin(angle) * far * 0.8 + 12,
            alpha: 0,
            duration: 1000,
            ease: 'Quad.easeOut',
            onComplete: () => bit.destroy(),
          });
        }
      },
    });
  }

  private talking(npc: Npc, run: () => Promise<void>) {
    return this.addVillager(npc, async () => {
      await run();
      if (sessionStore.getState().phase === 'cutscene') sessionStore.setState({ phase: 'playing' });
    });
  }

  private async arriving(): Promise<void> {
    await this.tell(carnivalLines);
    progressStore.setState({ ossalia: 'arrived' });
    sessionStore.setState({ phase: 'playing' });
  }

  /** Marca quem já respondeu. Verdadeiro na primeira vez. */
  private ask(id: string): boolean {
    const { asked } = progressStore.getState();
    if (asked.includes(id)) return false;
    progressStore.setState({ asked: [...asked, id] });
    return true;
  }

  private async talkOtto(): Promise<void> {
    if (progressStore.getState().asked.includes('otto')) {
      await this.tell(ottoLines.again);
      return;
    }
    const hasSeen = progressStore.getState().kept.includes('hora');
    await this.tell([
      ...ottoLines.asks,
      ...(hasSeen ? ottoLines.knows : ottoLines.misses),
      ...ottoLines.nobody,
    ]);
    this.ask('otto');
  }

  private async askAbout(id: 'cempa' | 'cravo'): Promise<void> {
    const isNew = !progressStore.getState().asked.includes(id);
    await this.tell((isNew ? askTalks[id] : askAgain[id]) ?? []);
    if (isNew) this.ask(id);
  }

  private async talkCaveira(): Promise<void> {
    const { asked } = progressStore.getState();
    const { step } = this;
    if (step === 'arrived' && asked.length >= 3) {
      await this.tell(newsLines);
      progressStore.setState({ ossalia: 'news' });
      return;
    }
    const lines: Partial<Record<typeof step, readonly DialogueLine[]>> = {
      arrived: caveiraTalks.wait,
      news: caveiraTalks.jarl,
      jarl: caveiraTalks.gate,
      death: caveiraTalks.gate,
    };
    await this.tell(lines[step] ?? caveiraTalks.after);
  }

  private async talkJarl(): Promise<void> {
    if (this.step !== 'news') {
      await this.tell(jarlAgain);
      return;
    }
    await this.tell(jarlLines);
    progressStore.setState({ ossalia: 'jarl' });
    playSound('bell');
    this.cameras.main.shake(400, 0.004);
    this.showLate();
  }

  /** Quem chegou no portão, ofegante. */
  private showLate(): void {
    this.late = new Villager(this, { ...death, x: gate.x + 26, y: gate.y - 6 });
    addGlow(this, gate.x + 26, gate.y - 30, {
      radius: 60,
      alpha: 0.6,
      depth: gate.y,
      color: 0x3fb8af,
    });
    playSparks(this, { x: this.late.x, y: this.late.y - 12 }, PETAL_COLORS, 20, gate.y + 1);
  }

  /** O livro onde o nome dele nunca esteve. */
  private async readBook(): Promise<void> {
    this.hero.face('up');
    await this.tell(bookLines);
    sessionStore.setState({ phase: 'cutscene' });
    progressStore.setState({ ossalia: 'told' });
    playSound('shimmer');
    showNotice(ossaliaNotices.prize.title, ossaliaNotices.prize.text);
    await this.wait(1600);
    sessionStore.setState({ phase: 'playing' });
  }
}
