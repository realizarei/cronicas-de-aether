import { eveLabels, homeLines } from '@/content/dialogues/chapterEighteen';
import { GUIDE } from '@/content/dialogues/chapterOne';
import { guides } from '@/content/guides';
import { HOME_ROAD } from '@/content/maps/last';
import { duda } from '@/content/npcs/aurora';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect } from '@/core/movement/rect';
import { playSound } from '@/shared/audio/playSound';
import { keep, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import type { Daylight } from '../effects/Darkness';
import { addGlow, addPulse, GOLD } from '../effects/light';
import { addMotes } from '../effects/motes';
import { Guide } from '../entities/Guide';
import { Villager } from '../entities/Villager';
import { lastArt, loadLastArt, STAR_COLORS } from '../last/art';
import { nextBack, restoreOne } from '../last/reckon';
import { AdventureScene } from './AdventureScene';

const { floor, steps, houses, windows, stage, door, spawn } = HOME_ROAD;
const DUDA_AT = 2720;

/** A volta para casa, a pé. Os poderes vão embora um por um, e o resto volta. */
export class HomeWalkScene extends AdventureScene {
  protected readonly area = HOME_ROAD;
  protected override readonly respawn = 'HomeWalk';
  private friend: Guide | undefined;
  private hasBegun = false;
  private done = 0;
  private isBusy = false;
  private hasSeenPlay = false;

  constructor() {
    super('HomeWalk');
  }

  override preload(): void {
    super.preload();
    loadLastArt(this, ['floor-road', 'chair']);
    for (const kind of [
      'house-orange',
      'house-forge',
      'house-teal',
      'house-maelis',
      'stage',
      'fence',
      'tree-blossom',
      'flower-bed',
      'signpost',
    ])
      if (!this.textures.exists(`village-${kind}`))
        this.load.image(`village-${kind}`, `assets/village/${kind}.png`);
    Villager.preload(this, duda);
  }

  protected spawnPoint(): Point {
    return spawn;
  }

  protected resolveCollision(point: Point): Point {
    return keepInsideRect(point, floor);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  /** Amanhece conforme ele anda. */
  protected override get daylight(): Daylight {
    const share = Math.max(0, Math.min(1, ((this.hero?.x ?? 0) - 200) / 1700));
    const mix = (from: number, to: number) => Math.round(from + (to - from) * share);
    return {
      dark: (mix(0x70, 0xff) << 16) | (mix(0x68, 0xf4) << 8) | mix(0xa0, 0xe8),
      night: 1 - share,
    };
  }

  protected buildWorld(): void {
    this.hasBegun = false;
    this.done = 0;
    this.isBusy = false;
    this.hasSeenPlay = false;
    progressStore.setState({ finale: 'home', stripped: 0 });
    this.add.image(0, 0, lastArt('floor-road')).setOrigin(0).setDepth(-1);
    const put = (kind: string, x: number, y: number) =>
      this.add.image(x, y, `village-${kind}`).setOrigin(0.5, 1).setDepth(y);
    for (const { x, y, kind } of houses) put(kind, x, y);
    for (const [x, y] of [
      [1500, 206],
      [1760, 200],
      [2100, 208],
      [2356, 204],
      [2920, 204],
      [1880, 344],
      [2560, 350],
    ] as const)
      put('tree-blossom', x, y);
    for (const x of [2200, 2380, 2560, 2960, 3110]) put('flower-bed', x, 214);
    put('signpost', 2130, 236);
    put('stage', stage.x, stage.y);
    addMotes(this, HOME_ROAD, {
      colors: STAR_COLORS,
      count: 60,
      depth: this.front - 3,
      look: 'glint',
    });
    addMotes(this, HOME_ROAD, {
      colors: [0xffffff, 0xf4a8b8],
      count: 60,
      depth: this.front - 3,
      look: 'page',
    });
    this.lightWindows();
    const performer = new Villager(this, { ...duda, x: stage.x, y: stage.y - 6 });
    performer.setDepth(stage.y + 1);
    // Se ninguém voltou antes, ainda sobra uma cadeira.
    this.add
      .image(stage.x - 34, stage.y + 40, lastArt('chair'))
      .setOrigin(0.5, 1)
      .setDepth(stage.y + 38);
    addGlow(this, door.x, door.y - 24, { radius: 60, alpha: 0.5, depth: door.y + 1, color: GOLD });
    this.interactions = [
      {
        x: stage.x,
        y: stage.y + 34,
        label: eveLabels.play,
        isActive: () => !this.hasSeenPlay,
        run: () => this.watchPlay(),
      },
      { x: door.x, y: door.y + 8, label: eveLabels.home, run: () => this.goIn() },
    ];
    const { guide } = progressStore.getState();
    const kind = guides.find(({ id }) => id === guide) ?? guides[0];
    this.friend = kind && new Guide(this, kind, { x: spawn.x + 60, y: spawn.y });
  }

  /** Cada promessa cumprida é uma janela acesa no caminho. */
  private lightWindows(): void {
    const { kept } = progressStore.getState();
    for (const [i, { x, y }] of windows.entries())
      if (i < kept.length)
        addGlow(this, x, y, { radius: 34, alpha: 0.85, depth: 260, color: GOLD });
  }

  protected tick(deltaMs: number): void {
    // Ele vai na frente, falando sem parar.
    const { x, y } = this.hero;
    this.friend?.update(deltaMs, { x: Math.min(x + 62, door.x), y: y + 4 });
    if (!this.hasBegun) {
      this.hasBegun = true;
      this.bark(homeLines.starts);
      return;
    }
    // Sem pressa enquanto há o que deixar para trás.
    this.controller.wading = this.done < steps.length ? 0.72 : 1;
    const at = steps[this.done];
    if (at !== undefined && x > at) this.letGo();
    if (!this.isBusy && !this.hasSeenPlay && x > DUDA_AT && this.done >= steps.length)
      void this.watchPlay();
  }

  protected override settle(deltaMs: number): void {
    const { hero, friend } = this;
    if (hero && friend) friend.update(deltaMs, { x: hero.x + 62, y: hero.y + 4 });
  }

  /** Um poder vai embora, e uma coisa que a tecla tinha levado volta. */
  private letGo(): void {
    const step = homeLines.steps[this.done];
    this.done += 1;
    const { cravings } = progressStore.getState();
    const { x, y } = this.hero;
    const back = homeLines.back[nextBack(cravings)];
    progressStore.setState({ stripped: this.done, cravings: restoreOne(cravings) });
    playSound('shimmer');
    playSparks(this, { x, y: y - 14 }, STAR_COLORS, 26, this.front);
    const light = addGlow(this, x, y - 20, {
      radius: 26,
      alpha: 0.9,
      depth: this.front,
      color: GOLD,
    });
    this.tweens.add({
      targets: light,
      y: y - 220,
      alpha: 0,
      duration: 2200,
      onComplete: () => light.destroy(),
    });
    if (step)
      this.bark([
        { speaker: '', text: step.goes },
        { speaker: GUIDE, text: step.guide },
      ]);
    if (!back) return;
    this.time.delayedCall(700, () => {
      floatText(this, { x: this.hero.x, y: this.hero.y - 54 }, back, '#ffe9a0', true);
      addPulse(this, this.hero.x, this.hero.y - 14, { radius: 80, depth: this.front, color: GOLD });
    });
  }

  private async watchPlay(): Promise<void> {
    if (this.isBusy || this.hasSeenPlay) return;
    this.isBusy = true;
    this.hasSeenPlay = true;
    this.barks.hush();
    sessionStore.setState({ phase: 'cutscene' });
    this.focus = { x: stage.x, y: stage.y - 10 };
    const wasLate = !progressStore.getState().kept.includes('duda');
    if (wasLate) await this.tell(homeLines.duda.chair);
    sessionStore.setState({ phase: 'cutscene' });
    await this.hero.walkTo(stage.x - 32, stage.y + 42);
    this.hero.face('up');
    await this.tell(homeLines.duda.starts);
    await this.choose(homeLines.duda.asks, homeLines.duda.answers);
    playSound('pop');
    playSparks(
      this,
      { x: stage.x, y: stage.y - 30 },
      [0x9ccc58, 0xffffff, 0xffd166],
      60,
      this.front,
    );
    await this.tell(homeLines.duda.ends);
    if (progressStore.getState().promised.includes('duda')) keep('duda');
    await this.tell(homeLines.claudio);
    progressStore.setState(({ items }) => ({ items: items.filter((id) => id !== 'claudio') }));
    this.focus = undefined;
    this.isBusy = false;
    sessionStore.setState({ phase: 'playing' });
  }

  private async goIn(): Promise<void> {
    if (!this.hasSeenPlay) {
      await this.watchPlay();
      return;
    }
    progressStore.setState({ finale: 'house' });
    playSound('gate');
    this.leaveTo('House');
  }
}
