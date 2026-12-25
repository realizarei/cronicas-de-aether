import type * as Phaser from 'phaser';
import { flight } from '@/content/dialogues/chapterThree';
import {
  CRACK_DEEP,
  CRACKS,
  ESCAPE,
  FORKS,
  halfAt,
  islandAt,
  isRubble,
  middleAt,
  RESTS,
  ROCKFALLS,
} from '@/content/maps/escape';
import { mineDorna } from '@/content/npcs/mine';
import type { Point } from '@/core/movement/ellipse';
import { forDevice } from '@/core/text/forDevice';
import { setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { codesFor, withKeys } from '@/shared/stores/keysStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { isTouch, setTouchLayout } from '@/shared/stores/touchStore';
import { floatText, playSparks } from '../combat/combatEffects';
import { heroMoveSpeed } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { Villager } from '../entities/Villager';
import { drawMark, FIRE_COLORS, mineArt, ROCK_COLORS } from '../mine/art';
import { GRINDER_FRAME, Grinder } from '../mine/Grinder';
import { HeldKeys } from '../systems/HeldKeys';
import { AdventureScene } from './AdventureScene';

const HERO_PACE = 78;
/** Distância em que ela começa, e em que alcança. */
const HEAD_START = 176;
const CAUGHT = 32;
const FAR = 178;
const NEAR = 86;
const TRIP_MS = 800;
const ROCK = { ahead: 104, fallMs: 760, reach: 25 };
/** Segurar a máquina: quanto Dorna leva para chegar ao botão. */
const WALK_MS = 8500;

interface Rock extends Point {
  left: number;
}

/** A fuga. Não há barra de vida: ou se corre, ou se recomeça do último trecho. */
export class EscapeScene extends AdventureScene {
  protected readonly area = ESCAPE;
  protected override readonly respawn = 'Escape';
  private grinder!: Grinder;
  private dorna!: Villager;
  private marks!: Phaser.GameObjects.Graphics;
  private rocks: Rock[] = [];
  private fallen = new Set<number>();
  private shouted = new Set<number>();
  private button!: Phaser.GameObjects.Image;
  private rest = 0;
  private tripped = 0;
  private pinned: Point = { x: 0, y: 0 };
  private isOver = false;
  private hasFalls = 0;
  private keys!: HeldKeys;
  private holding: { walked: number; hint: number; from: Point; done: () => void } | undefined;

  constructor() {
    super('Escape');
  }

  override preload(): void {
    super.preload();
    for (let i = 0; i * ESCAPE.slice < ESCAPE.height; i++)
      this.load.image(mineArt(`tunnel-${i}`), `assets/mine/tunnel-${i}.png`);
    for (const name of ['button', 'button-on'])
      this.load.image(mineArt(name), `assets/mine/${name}.png`);
    this.load.spritesheet(mineArt('grinder'), 'assets/mine/grinder.png', GRINDER_FRAME);
    Villager.preload(this, mineDorna);
  }

  protected spawnPoint(): Point {
    return ESCAPE.spawn;
  }

  protected resolveCollision(point: Point): Point {
    if (this.tripped > 0) return this.pinned;
    const y = Math.max(80, Math.min(ESCAPE.end.y + 22, point.y));
    const middle = middleAt(y);
    const half = halfAt(y) - 12;
    let x = Math.max(middle - half, Math.min(middle + half, point.x));
    const island = islandAt(y) ? islandAt(y) + 9 : 0;
    if (island && Math.abs(x - middle) < island) x = middle + (x < middle ? -island : island);
    return { x, y };
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    this.rocks = [];
    this.fallen = new Set();
    this.shouted = new Set();
    this.rest = 0;
    this.tripped = 0;
    this.hasFalls = 0;
    this.isOver = false;
    this.holding = undefined;
    for (let i = 0; i * ESCAPE.slice < ESCAPE.height; i++)
      this.add.image(0, i * ESCAPE.slice, mineArt(`tunnel-${i}`)).setOrigin(0);
    for (let y = 190; y < ESCAPE.height; y += 380)
      addGlow(this, middleAt(y) + halfAt(y) * 0.7, y, {
        radius: 60,
        alpha: 0.36,
        depth: 2,
        color: 0xffa045,
      });
    this.marks = this.add.graphics().setDepth(2);
    this.button = this.add
      .image(ESCAPE.button.x, ESCAPE.button.y, mineArt('button'))
      .setOrigin(0.5, 1)
      .setDepth(ESCAPE.button.y);
    addGlow(this, ESCAPE.button.x, ESCAPE.button.y - 22, {
      radius: 34,
      alpha: 0.6,
      depth: ESCAPE.button.y + 1,
      color: 0xf0503c,
    });
    this.grinder = new Grinder(this, ESCAPE.spawn.y - HEAD_START);
    this.dorna = new Villager(this, { ...mineDorna, x: 258, y: ESCAPE.spawn.y + 44 });
    this.keys = new HeldKeys(window);
    this.events.once('shutdown', () => {
      this.keys.destroy();
      setTouchLayout('hero');
    });
    // Pó caindo do teto o caminho inteiro, só onde a câmera está.
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: 0, max: ESCAPE.width },
        y: { min: -20, max: 280 },
        speedY: { min: 40, max: 110 },
        lifespan: { min: 700, max: 1500 },
        alpha: { start: 0.8, end: 0 },
        scale: { min: 1, max: 2 },
        tint: ROCK_COLORS,
        frequency: 22,
      })
      .setScrollFactor(0)
      .setDepth(this.front);
    this.time.delayedCall(500, () => this.bark([{ speaker: mineDorna.name, text: flight.start }]));
  }

  protected tick(deltaMs: number): void {
    if (this.isOver) return;
    this.tripped = Math.max(0, this.tripped - deltaMs);
    const { hero } = this;
    this.focus = { x: ESCAPE.width / 2, y: hero.y + 12 };
    this.chase(deltaMs);
    this.runDorna(deltaMs);
    this.watchFloor();
    this.dropRocks(deltaMs);
    this.shout();
    const next = RESTS[this.rest + 1];
    if (next !== undefined && hero.y > next) this.rest += 1;
    if (hero.y > ESCAPE.end.y - 40) void this.reachEnd();
  }

  protected override settle(deltaMs: number): void {
    if (!this.grinder) return;
    this.grinder.place(deltaMs);
    if (this.holding) this.pushBack(deltaMs);
  }

  /** Acompanha quem corre: nunca some de vista, e perdoa um tropeço. */
  private chase(deltaMs: number): void {
    const gap = this.hero.y - this.grinder.y;
    const pace = HERO_PACE * heroMoveSpeed();
    const eager = gap > FAR ? 1.28 : gap < NEAR ? 0.8 : 0.95;
    this.grinder.y += (pace * eager * deltaMs) / 1000;
    this.grinder.place(deltaMs);
    this.controller.wading = isRubble(this.hero.x, this.hero.y) ? 0.62 : 1;
    if (Math.random() < deltaMs / 420) this.cameras.main.shake(140, gap < NEAR ? 0.006 : 0.003);
    if (gap < CAUGHT) void this.getCaught();
  }

  private runDorna(deltaMs: number): void {
    const { hero, dorna } = this;
    const y = Math.min(ESCAPE.end.y - 6, hero.y + 50);
    const fork = FORKS.find(({ from, to }) => y > from - 60 && y < to);
    // Nas divisões ela vai pelo lado de quem corre: já desistiu do próprio conselho.
    const side = fork ? Math.sign(hero.x - middleAt(hero.y)) * halfAt(y) * 0.62 : 24;
    const share = Math.min(1, deltaMs / 190);
    dorna.setPosition(
      dorna.x + (middleAt(y) + side - dorna.x) * share,
      dorna.y + (y - dorna.y) * share,
    );
    dorna.settleShadow();
    dorna.run('down');
  }

  /** Fenda sem pulo é tombo. */
  private watchFloor(): void {
    if (this.tripped > 0 || this.controller.isInAir) return;
    const { x, y } = this.hero;
    const crack = CRACKS.find((at) => y > at + 5 && y < at + CRACK_DEEP - 3);
    if (crack === undefined) return;
    playSound('fall');
    this.trip({ x, y: crack + CRACK_DEEP + 14 });
  }

  private trip(to: Point): void {
    this.tripped = TRIP_MS;
    this.pinned = to;
    this.cameras.main.shake(200, 0.008);
    playSparks(this, to, ROCK_COLORS, 16, to.y + 2);
    floatText(this, { x: to.x, y: to.y - 44 }, 'Levanta!', '#ff9a7a', true);
    this.hero.setAngle(80);
    this.time.delayedCall(TRIP_MS * 0.7, () => this.hero.setAngle(0));
  }

  private dropRocks(deltaMs: number): void {
    const { hero } = this;
    for (const at of ROCKFALLS) {
      if (this.fallen.has(at) || hero.y < at - ROCK.ahead) continue;
      this.fallen.add(at);
      const side = (at / 20) % 2 ? 1 : -1;
      // Uma cai no caminho de quem corre, a outra fecha um dos lados.
      for (const x of [hero.x, middleAt(at) + side * halfAt(at) * 0.55])
        this.rocks.push({ x, y: at + (x === hero.x ? 0 : 16), left: ROCK.fallMs });
      playSound('warn');
    }
    this.marks.clear();
    this.rocks = this.rocks.filter((rock) => {
      rock.left -= deltaMs;
      drawMark(this.marks, rock.x, rock.y, ROCK.reach, 1 - rock.left / ROCK.fallMs);
      if (rock.left > 0) return true;
      playSound('stomp');
      playSparks(this, rock, ROCK_COLORS, 30, rock.y + 30);
      this.cameras.main.shake(160, 0.006);
      const near = Math.hypot(hero.x - rock.x, (hero.y - rock.y) * 1.5) < ROCK.reach;
      if (near && this.tripped <= 0 && !this.controller.isInAir)
        this.trip({ x: hero.x, y: hero.y });
      return false;
    });
  }

  private shout(): void {
    const say = (text: string) => this.bark([{ speaker: mineDorna.name, text }]);
    FORKS.forEach(({ from, to, wrong }, i) => {
      if (!this.shouted.has(from) && this.hero.y > from - 150) {
        this.shouted.add(from);
        say(flight.shouts[i] ?? '');
      }
      const isDeep = this.hero.y > from + (to - from) * 0.4 && this.hero.y < to;
      const isWrong = Math.sign(this.hero.x - middleAt(this.hero.y)) === wrong;
      if (isDeep && isWrong && !this.shouted.has(to)) {
        this.shouted.add(to);
        say(flight.wrongs[i] ?? '');
      }
    });
    for (const [i, at] of [470, 1690, 3260, 4900].entries()) {
      if (this.shouted.has(at) || this.hero.y < at) continue;
      this.shouted.add(at);
      say(flight.running[i] ?? '');
    }
  }

  private async getCaught(): Promise<void> {
    if (this.isOver) return;
    this.isOver = true;
    sessionStore.setState({ phase: 'cutscene' });
    const camera = this.cameras.main;
    playSound('drill');
    camera.shake(500, 0.018);
    camera.flash(260, 255, 140, 60);
    const text = flight.caught[this.hasFalls % flight.caught.length] ?? '';
    this.hasFalls += 1;
    floatText(this, { x: this.hero.x, y: this.hero.y - 60 }, text, '#ff9a4a', true);
    await this.wait(420);
    camera.fadeOut(260, 6, 4, 15);
    await this.wait(620);
    const y = RESTS[this.rest] ?? ESCAPE.spawn.y;
    this.hero.setPosition(middleAt(y), y).setAngle(0).face('down');
    this.dorna.settleAt({ x: middleAt(y) + 20, y: y + 44 });
    this.grinder.y = y - HEAD_START;
    this.tripped = 0;
    this.rocks = [];
    for (const at of [...this.fallen]) if (at > y) this.fallen.delete(at);
    camera.fadeIn(260, 6, 4, 15);
    this.isOver = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** Não há saída. Alguém segura a máquina enquanto alguém anda até o botão. */
  private async reachEnd(): Promise<void> {
    if (this.isOver) return;
    this.isOver = true;
    sessionStore.setState({ phase: 'cutscene' });
    this.barks.hush();
    this.controller.wading = 1;
    const { hero, dorna, grinder } = this;
    const { x, y } = ESCAPE.end;
    this.marks.clear();
    this.tweens.add({ targets: hero, x, y: y - 14, duration: 500 });
    this.focus = { x, y: y - 40 };
    this.tweens.add({
      targets: dorna,
      x: x + 6,
      y: y + 20,
      duration: 700,
      onUpdate: () => dorna.settleShadow(),
    });
    this.tweens.add({ targets: grinder, y: y - 168, duration: 1500, ease: 'Sine.easeOut' });
    await this.wait(1600);
    hero.face('up');
    dorna.face('down');
    await this.tell(flight.end);
    sessionStore.setState({ phase: 'cutscene' });
    this.tweens.add({ targets: grinder, y: y - 44, duration: 900, ease: 'Quad.easeIn' });
    await this.wait(900);
    playSound('stomp');
    this.cameras.main.shake(700, 0.014);
    playSparks(this, { x, y: y - 24 }, FIRE_COLORS, 50, this.front);
    grinder.hold();
    setTouchLayout('hold');
    await new Promise<void>((resolve) => {
      this.holding = { walked: 0, hint: 0, from: { x: dorna.x, y: dorna.y }, done: resolve };
    });
    this.holding = undefined;
    setTouchLayout('hero');
    await this.pressButton();
  }

  /** Segurando, ela anda. Soltou, a máquina ganha terreno e Dorna para. */
  private pushBack(deltaMs: number): void {
    const { holding, hero, dorna, grinder } = this;
    if (!holding) return;
    const { y: floor } = ESCAPE.end;
    const isHolding = this.keys.has(...codesFor('act'), 'Space');
    const target = floor - (isHolding ? 34 : -4);
    hero.y += Math.sign(target - hero.y) * Math.min(Math.abs(target - hero.y), deltaMs / 26);
    grinder.y = hero.y - 28;
    hero.face('up');
    hero.x = ESCAPE.end.x + (Math.random() - 0.5) * (isHolding ? 2.4 : 1);
    this.cameras.main.shake(80, 0.004 + (holding.walked / WALK_MS) * 0.006);
    if (isHolding) holding.walked += deltaMs;
    const share = Math.min(1, holding.walked / WALK_MS);
    const { from } = holding;
    dorna.setPosition(
      from.x + (ESCAPE.button.x - 6 - from.x) * share,
      from.y + (ESCAPE.button.y + 12 - from.y) * share,
    );
    dorna.settleShadow();
    if (isHolding) dorna.run('right');
    else dorna.face('left');
    holding.hint -= deltaMs;
    if (holding.hint <= 0) {
      holding.hint = 1500;
      if (isHolding) playSound('drill');
      else
        floatText(
          this,
          { x: hero.x, y: hero.y - 50 },
          withKeys(forDevice(holding.walked ? flight.slipping : flight.hold, isTouch())),
          '#ffe07a',
          true,
        );
    }
    if (share >= 1) holding.done();
  }

  private async pressButton(): Promise<void> {
    const { dorna, grinder, hero } = this;
    dorna.face('up');
    await this.wait(500);
    await this.tell(flight.goodnight);
    this.button.setTexture(mineArt('button-on'));
    playSound('gate');
    await this.wait(300);
    setSceneSong(undefined);
    grinder.turnOff();
    playSound('sink');
    this.cameras.main.shake(900, 0.005);
    await this.wait(1500);
    await this.tell(flight.off);
    this.tweens.add({ targets: hero, y: hero.y + 10, duration: 900 });
    await this.wait(1400);
    progressStore.setState({ mine: 'quiet' });
    sessionStore.setState({ phase: 'playing' });
    this.leaveTo('Forge', 'returned');
  }
}
