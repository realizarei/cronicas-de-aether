import type * as Phaser from 'phaser';
import {
  bedLines,
  goddessLines,
  lumenLabels,
  soulLines,
} from '@/content/dialogues/chapterSeventeen';
import { BEDS_BELOW } from '@/content/maps/lumen';
import { soul278 } from '@/content/npcs/lumen';
import type { DialogueLine } from '@/core/dialogue/types';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect } from '@/core/movement/rect';
import { playSound } from '@/shared/audio/playSound';
import { progressStore, promise } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { addMotes } from '../effects/motes';
import { Goddess } from '../entities/Goddess';
import { Villager } from '../entities/Villager';
import { loadLumenArt, lumenArt } from '../lumen/art';
import { AdventureScene, type Interaction } from './AdventureScene';

const { floor, beds, bedY, goddess: SEAT } = BEDS_BELOW;
/** A alma acorda quando o herói passa daqui. */
const SOUL_AT = 1010;
const FRAMES = { empty: 0, sleeper: 1, vesper: 2, soul: 1, first: 3 } as const;

/** O andar de baixo: ninguém explica nada, e o herói descobre andando. */
export class BedsScene extends AdventureScene {
  protected readonly area = BEDS_BELOW;
  protected override readonly respawn = 'Beds';
  private hasBegun = false;
  private isBusy = false;
  private hasMetSoul = false;
  private goddess!: Goddess;
  private gift: Phaser.GameObjects.Arc | undefined;

  constructor() {
    super('Beds');
  }

  override preload(): void {
    super.preload();
    loadLumenArt(this, ['floor-below', 'bed', 'box']);
    Goddess.preload(this);
    Villager.preload(this, soul278);
  }

  private get step() {
    return progressStore.getState().lumen;
  }

  protected spawnPoint(): Point {
    return this.step === 'goddess' || this.step === 'seraph'
      ? { x: SEAT.x - 90, y: 236 }
      : BEDS_BELOW.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return keepInsideRect(point, { ...floor, right: SEAT.x - 34 });
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    this.hasBegun = false;
    this.isBusy = false;
    this.hasMetSoul = this.step !== 'arrived' && this.step !== 'below';
    this.gift = undefined;
    this.add.image(0, 0, lumenArt('floor-below')).setOrigin(0).setDepth(-1);
    for (const { x, kind, lines } of beds) {
      this.add
        .image(x, bedY, lumenArt('bed'), FRAMES[kind])
        .setOrigin(0.5, 1)
        .setDepth(bedY - 4);
      if (kind === 'empty' || kind === 'vesper')
        this.add
          .image(x + 48, bedY + 8, lumenArt('box'), kind === 'vesper' ? 0 : (lines ?? 0))
          .setOrigin(0.5, 1)
          .setDepth(bedY + 2);
      if (kind === 'sleeper' || kind === 'soul')
        addGlow(this, x, bedY - 40, { radius: 46, alpha: 0.2, depth: bedY, color: 0xdce3f0 });
      else addGlow(this, x, 44, { radius: 40, alpha: 0.24, depth: 1, color: 0x8f9cc4 });
    }
    if (progressStore.getState().keepsake) this.showGift();
    if (!this.anims.exists('goddess-awake')) Goddess.createAnimations(this);
    this.goddess = new Goddess(this, SEAT.x, SEAT.y);
    this.goddess.setDepth(SEAT.y).setTint(0x9098c0);
    addGlow(this, SEAT.x, SEAT.y - 60, {
      radius: 90,
      alpha: 0.2,
      depth: SEAT.y - 1,
      color: 0x8f9cc4,
    });
    addMotes(this, BEDS_BELOW, { colors: [0xb9c4e0, 0x8f9cc4], count: 60, depth: this.front - 3 });
    this.interactions = [
      ...beds.map((bed) => this.lookAt(bed)),
      {
        x: SEAT.x - 58,
        y: SEAT.y + 14,
        label: lumenLabels.goddess,
        isActive: () => ['below', 'goddess', 'seraph'].includes(this.step),
        run: () => this.confront(),
      },
    ];
  }

  private lookAt({ x, kind, lines }: (typeof beds)[number]): Interaction {
    const label = {
      empty: lumenLabels.bed,
      sleeper: lumenLabels.bed,
      soul: lumenLabels.bed,
      vesper: lumenLabels.vesper,
      first: lumenLabels.first,
    }[kind];
    const texts: Record<typeof kind, readonly DialogueLine[]> = {
      empty: bedLines.empties[lines ?? 0] ?? [],
      sleeper: bedLines.sleeper,
      soul: bedLines.sleeper,
      vesper: bedLines.vesper,
      first: bedLines.first,
    };
    return {
      x,
      y: bedY + 12,
      label,
      run: async () => {
        this.hero.face('up');
        await this.tell(texts[kind]);
        if (kind === 'vesper' && !progressStore.getState().keepsake) await this.leaveGift();
        sessionStore.setState({ phase: 'playing' });
      },
    };
  }

  /** Uma coisa na caixinha de quem não voltou. */
  private async leaveGift(): Promise<void> {
    const answer = await this.choose(bedLines.gifts, bedLines.options);
    const keepsake = (['flor', 'pedra'] as const)[answer];
    if (!keepsake) {
      await this.tell(bedLines.nothing);
      return;
    }
    progressStore.setState({ keepsake });
    this.showGift();
    playSound('shimmer');
    await this.tell(bedLines.left);
  }

  private showGift(): void {
    const bed = beds.find(({ kind }) => kind === 'vesper');
    if (!bed || this.gift) return;
    const { keepsake } = progressStore.getState();
    this.gift = this.add
      .circle(bed.x + 48, bedY - 9, 3.4, keepsake === 'pedra' ? 0x7cc6b8 : 0xffcf9c)
      .setDepth(bedY + 4);
    if (keepsake === 'flor')
      for (let i = 0; i < 6; i++)
        this.add
          .circle(
            bed.x + 48 + Math.cos(i) * 4,
            bedY - 10 + Math.sin(i) * 3,
            2.4,
            i % 2 ? 0xf59a58 : 0xd9683c,
          )
          .setDepth(bedY + 3);
    addGlow(this, bed.x + 48, bedY - 8, {
      radius: 22,
      alpha: 0.5,
      depth: bedY + 4,
      color: 0xffc861,
    });
  }

  protected tick(): void {
    if (!this.hasBegun) {
      this.hasBegun = true;
      if (this.step === 'calm' || this.step === 'told') {
        this.leaveTo('Lumen', 'returned');
        return;
      }
      if (this.step === 'arrived') void this.arriving();
      return;
    }
    if (!this.isBusy && !this.hasMetSoul && this.hero.x > SOUL_AT) void this.meetSoul();
    if (!this.isBusy && this.hero.x < floor.left + 6) this.leaveTo('Lumen', 'returned');
  }

  private async arriving(): Promise<void> {
    progressStore.setState({ lumen: 'below' });
    await this.tell(bedLines.arrives);
    sessionStore.setState({ phase: 'playing' });
  }

  private async meetSoul(): Promise<void> {
    this.isBusy = true;
    this.hasMetSoul = true;
    const { hero } = this;
    sessionStore.setState({ phase: 'cutscene' });
    const soul = new Villager(this, { ...soul278, x: 1060, y: bedY + 8 });
    soul.setAlpha(0);
    this.tweens.add({ targets: soul, alpha: 1, duration: 500 });
    await soul.walkTo({ x: hero.x + 22, y: hero.y - 2 });
    soul.lookAt(hero);
    hero.face('right');
    await this.tell(soulLines.wakes);
    const answer = await this.choose(soulLines.asks, ['“Eu volto.”', '“Não sei se dá.”']);
    if (answer === 0) promise('278');
    await this.tell(answer === 0 ? soulLines.yes : soulLines.no);
    sessionStore.setState({ phase: 'cutscene' });
    void soul.walkTo({ x: soul.x + 240, y: soul.y }).then(() => soul.leave());
    this.isBusy = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** A pergunta da Vésper, enfim feita. */
  private async confront(): Promise<void> {
    if (this.isBusy) return;
    this.isBusy = true;
    this.hero.face('right');
    this.focus = { x: SEAT.x - 40, y: SEAT.y - 40 };
    if (this.step === 'below') {
      sessionStore.setState({ phase: 'cutscene' });
      await this.wait(1400);
      this.goddess.wake();
      await this.tell(goddessLines.sits);
      progressStore.setState({ lumen: 'goddess' });
    }
    sessionStore.setState({ phase: 'cutscene' });
    playSound('bell');
    const flood = this.add
      .rectangle(0, 0, BEDS_BELOW.width, BEDS_BELOW.height, 0xffffff, 0)
      .setOrigin(0)
      .setDepth(this.front + 2);
    this.tweens.add({ targets: flood, fillAlpha: 0.72, duration: 500 });
    await this.wait(700);
    await this.tell(goddessLines.seraph);
    sessionStore.setState({ phase: 'cutscene' });
    this.cameras.main.fadeOut(700, 255, 255, 255);
    await this.wait(800);
    this.scene.start('Seraph', { arrival: 'walked' });
  }
}
