import type * as Phaser from 'phaser';
import { darkLines } from '@/content/dialogues/chapterEighteen';
import { GUIDE } from '@/content/dialogues/chapterOne';
import { guides } from '@/content/guides';
import { HOME_ROAD, MAELIS_HOUSE } from '@/content/maps/last';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect } from '@/core/movement/rect';
import { abandon } from '@/shared/abandoned';
import { cutMusic } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { playerStore } from '@/shared/stores/playerStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import type { Target } from '../combat/target';
import type { Daylight } from '../effects/Darkness';
import { addGlow, GOLD } from '../effects/light';
import { Guide } from '../entities/Guide';
import { lastArt, loadLastArt } from '../last/art';
import { saveOnArrival } from '../systems/saveGame';
import { AdventureScene } from './AdventureScene';

const { floor } = HOME_ROAD;
/** O mesmo caminho, para o lado errado: da manhã para o escuro. */
const FROM = 1980;
const CALLS = [1720, 1460, 1200, 940, 680] as const;
const GUIDE_AT = 420;
const END = 190;

/** Só mais um pouco: cada passo para longe deixa o herói mais forte, e a tela mais escura. */
export class DarkWalkScene extends AdventureScene {
  protected readonly area = { ...HOME_ROAD, name: '' };
  protected override readonly respawn = 'Traveler';
  private friend: Guide | undefined;
  private carried: Phaser.GameObjects.Image[] = [];
  private called = 0;
  private hasBegun = false;
  private isBusy = false;

  constructor() {
    super('DarkWalk');
  }

  override preload(): void {
    super.preload();
    loadLastArt(this, ['floor-road', 'floor-house', 'table', 'chair']);
  }

  protected spawnPoint(): Point {
    return { x: FROM, y: 262 };
  }

  protected resolveCollision(point: Point): Point {
    return keepInsideRect(point, { ...floor, right: FROM + 20 });
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  private get share(): number {
    return Math.max(0, Math.min(1, (FROM - (this.hero?.x ?? FROM)) / (FROM - END)));
  }

  protected override get daylight(): Daylight {
    const mix = (from: number, to: number) => Math.round(from + (to - from) * this.share);
    return {
      dark: (mix(0xd8, 0x14) << 16) | (mix(0xc0, 0x10) << 8) | mix(0xd0, 0x22),
      night: this.share,
    };
  }

  protected buildWorld(): void {
    this.called = 0;
    this.carried = [];
    this.hasBegun = false;
    this.isBusy = false;
    cutMusic();
    this.events.once('shutdown', () => cutsceneStore.setState({ active: false, subtitle: null }));
    this.add.image(0, 0, lastArt('floor-road')).setOrigin(0).setDepth(-1);
    const { guide } = progressStore.getState();
    const kind = guides.find(({ id }) => id === guide) ?? guides[0];
    this.friend = kind && new Guide(this, kind, { x: FROM + 30, y: 262 });
    this.interactions = [];
  }

  protected tick(deltaMs: number): void {
    if (!this.hasBegun) {
      // O salvamento fica na escolha: dá para voltar atrás. Desta vez.
      saveOnArrival('Traveler');
      this.hasBegun = true;
      this.hero.face('left');
    }
    const { hero } = this;
    this.controller.wading = 1 + this.share * 0.7;
    this.friend?.update(deltaMs, { x: hero.x + 34, y: hero.y });
    this.carry();
    if (this.isBusy) return;
    const next = CALLS[this.called];
    if (next !== undefined && hero.x < next) this.swallow();
    else if (next === undefined && hero.x < GUIDE_AT) void this.takeGuide();
  }

  protected override settle(): void {
    if (this.hero) this.carry();
  }

  /** As luzes de todo mundo, no peito dele. */
  private carry(): void {
    const { x, y } = this.hero;
    for (const [i, light] of this.carried.entries())
      light.setPosition(x + Math.cos(i * 2.4) * 6, y - 15 + Math.sin(i * 2.4) * 5).setDepth(y + 2);
  }

  /** Alguém chama o nome dele, e vira luz. */
  private swallow(): void {
    const call = darkLines.calls[this.called];
    this.called += 1;
    if (!call) return;
    this.bark([{ speaker: call.name, text: call.text }]);
    this.time.delayedCall(1500, () => this.absorb({ x: this.hero.x + 150, y: this.hero.y - 60 }));
  }

  private absorb(from: Point): void {
    playSound('heart');
    this.cameras.main.shake(260, 0.004 + this.called * 0.001);
    const spark = addGlow(this, from.x, from.y, {
      radius: 20,
      alpha: 1,
      depth: this.front,
      color: GOLD,
    });
    this.tweens.add({
      targets: spark,
      x: this.hero.x,
      y: this.hero.y - 15,
      duration: 800,
      ease: 'Quad.easeIn',
      onComplete: () => {
        spark.destroy();
        this.carried.push(
          addGlow(this, this.hero.x, this.hero.y - 15, {
            radius: 10,
            alpha: 0.95,
            depth: this.front,
            color: GOLD,
          }),
        );
      },
    });
  }

  private async caption(text: string, ms: number): Promise<void> {
    cutsceneStore.setState({ active: true, canSkip: false, subtitle: { text, isCaption: true } });
    await this.wait(ms);
  }

  private async takeGuide(): Promise<void> {
    this.isBusy = true;
    sessionStore.setState({ phase: 'cutscene' });
    const { hero, friend } = this;
    hero.face('right');
    await this.wait(1100);
    await this.tell([{ speaker: GUIDE, text: darkLines.guide }]);
    sessionStore.setState({ phase: 'cutscene' });
    const at = friend?.position ?? { x: hero.x + 30, y: hero.y };
    friend?.setVisible(false);
    this.friend = undefined;
    this.absorb(at);
    await this.wait(2200);
    // A setinha gira, procura, e aponta para o próprio jogador.
    const arrow = this.add
      .triangle(hero.x, hero.y - 66, 0, 0, 20, 0, 10, 18, 0xffd166)
      .setDepth(this.front + 2);
    this.tweens.add({ targets: arrow, angle: 1080, duration: 3400, ease: 'Cubic.easeOut' });
    await this.caption(darkLines.arrow, 3500);
    playSound('heart');
    await this.caption(darkLines.self, 2800);
    this.tweens.add({ targets: arrow, alpha: 0, duration: 900 });
    await this.wait(1300);
    this.cameras.main.fadeOut(1500, 8, 6, 13);
    await this.wait(1800);
    await this.emptyTable();
  }

  /** A mesa posta para dois. A vela queima até o fim. */
  private async emptyTable(): Promise<void> {
    const { race, job, name, look } = playerStore.getState();
    if (race && job && name) abandon({ name, race: race.id, job: job.id, look: look ?? null });
    const depth = this.front * 3;
    const pin = <T extends Phaser.GameObjects.Image>(image: T, up: number) =>
      image.setScrollFactor(0).setDepth(depth + up);
    pin(this.add.image(0, -14, lastArt('floor-house')).setOrigin(0).setTint(0x6c6090), 0);
    const { table, seats } = MAELIS_HOUSE;
    for (const { x, y } of [seats.hero, seats.maelis])
      pin(
        this.add
          .image(x, y - 18, lastArt('chair'))
          .setOrigin(0.5, 1)
          .setTint(0x8c80a8),
        1,
      );
    const set = pin(
      this.add.sprite(table.x, table.y - 14, lastArt('table'), 0).setOrigin(0.5, 1),
      2,
    );
    const glow = pin(
      addGlow(this, table.x, table.y - 74, { radius: 90, alpha: 0.6, depth, color: 0xffc070 }),
      3,
    );
    cutsceneStore.setState({ active: true, canSkip: false, subtitle: null });
    this.cameras.main.fadeIn(1600, 8, 6, 13);
    await this.wait(1600);
    await this.caption(darkLines.table, 3600);
    this.tweens.add({ targets: glow, alpha: 0, scale: 0.4, duration: 5200 });
    await this.caption(darkLines.candle, 5200);
    set.setFrame(1).setTint(0x4c4468);
    playSound('blow');
    await this.wait(1200);
    await this.caption(darkLines.nobody, 3600);
    cutsceneStore.setState({ subtitle: null });
    this.cameras.main.fadeOut(2000, 8, 6, 13);
    await this.wait(2300);
    this.scene.start('Title');
  }
}
