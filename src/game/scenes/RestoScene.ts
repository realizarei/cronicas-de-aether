import type * as Phaser from 'phaser';
import { ocaLabels, ocaNotices, restLines } from '@/content/dialogues/chapterSixteen';
import { REST_SQUARE } from '@/content/maps/oca';
import { grays } from '@/content/npcs/oca';
import { REST } from '@/content/oca';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect } from '@/core/movement/rect';
import { setHush } from '@/shared/audio/engine';
import { cutMusic } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { drainColor } from '../effects/fade';
import { headingTo } from '../effects/warnings';
import { Villager } from '../entities/Villager';
import { loadOcaArt, ocaArt } from '../oca/art';
import { Echo, GESTURES } from '../oca/Echo';
import { Rest } from '../oca/Rest';
import { frameBoss } from '../systems/frameBoss';
import { AdventureScene } from './AdventureScene';

const { floor, spawn, boss: MIDDLE } = REST_SQUARE;
type Stage = 'echoes' | 'body' | 'sit' | 'over';
let hasSeenStart = false;

/** A praça de Oca: desviar só olhando, e depois não lutar. */
export class RestoScene extends AdventureScene {
  protected readonly area = REST_SQUARE;
  protected override readonly respawn = 'Resto';
  private marks!: Phaser.GameObjects.Graphics;
  private stage: Stage = 'echoes';
  private hasBegun = false;
  private isTurning = false;
  private echoes: Echo[] = [];
  private echoIn = 0;
  private left = 0;
  private count = 0;
  private rest: Rest | undefined;
  private hits = 0;

  constructor() {
    super('Resto');
  }

  override preload(): void {
    super.preload();
    loadOcaArt(this, ['floor-square', 'rest', 'tree']);
    for (const npc of grays) Villager.preload(this, npc);
  }

  private get isOver(): boolean {
    const { oca } = progressStore.getState();
    return oca === 'quiet' || oca === 'told';
  }

  protected spawnPoint(): Point {
    return spawn;
  }

  protected resolveCollision(point: Point): Point {
    const inside = keepInsideRect(point, floor);
    // A praça é redonda.
    const [cx, cy] = [280, 269];
    const far = Math.hypot((inside.x - cx) / 246, (inside.y - cy) / 146);
    return far <= 1 ? inside : { x: cx + (inside.x - cx) / far, y: cy + (inside.y - cy) / far };
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return this.stage === 'body' && !this.isTurning && this.rest?.alive ? [this.rest] : [];
  }

  protected override get canHearVoice(): boolean {
    return false;
  }

  protected buildWorld(): void {
    this.stage = 'echoes';
    this.hasBegun = false;
    this.isTurning = false;
    this.echoes = [];
    this.echoIn = 900;
    this.left = REST.echoesMs;
    this.count = 0;
    this.rest = undefined;
    this.hits = 0;
    if (!this.isOver) progressStore.setState({ oca: 'rest' });
    cutMusic();
    setHush(true);
    this.events.once('shutdown', () => {
      setHush(false);
      cutsceneStore.setState({ active: false, subtitle: null });
    });
    this.add.image(0, 0, ocaArt('floor-square')).setOrigin(0).setDepth(-1);
    this.marks = this.add.graphics().setDepth(2);
    this.interactions = [
      {
        ...MIDDLE,
        label: ocaLabels.sit,
        isActive: () => this.stage === 'sit' && !this.isTurning,
        run: () => this.sitDown(),
      },
    ];
  }

  protected tick(deltaMs: number): void {
    if (this.isOver) {
      this.leaveTo('Oca', 'returned');
      return;
    }
    if (!this.hasBegun) {
      this.hasBegun = true;
      if (!hasSeenStart) void this.begin();
      return;
    }
    if (this.isTurning || this.stage === 'over') return;
    this.marks.clear();
    if (this.stage === 'echoes') this.repeat(deltaMs);
    else if (this.rest) {
      if (this.stage === 'body') this.rest.update(deltaMs);
      this.focus = frameBoss(this.hero, this.rest.at, 130, 112);
    }
  }

  private async begin(): Promise<void> {
    this.isTurning = true;
    hasSeenStart = true;
    await this.tell(restLines.starts);
    showNotice(ocaNotices.echoes.title, ocaNotices.echoes.text);
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** Formas cinzentas, cada uma no seu gesto, cada vez mais. */
  private repeat(deltaMs: number): void {
    this.left -= deltaMs;
    this.echoIn -= deltaMs;
    const { firstMs, leastMs, most } = REST.echoes;
    const part = 1 - Math.max(0, this.left) / REST.echoesMs;
    if (this.echoIn <= 0 && this.echoes.length < 4 + part * (most - 4) && this.left > 1500) {
      this.echoIn = firstMs - (firstMs - leastMs) * part;
      this.echoes.push(this.newEcho());
    }
    this.echoes = this.echoes.filter((echo) => {
      const isHere = echo.update(deltaMs);
      const { x, y } = echo.at;
      const isTouching = Math.hypot(this.hero.x - x, (this.hero.y - y) * 1.4) < 16;
      // Um círculo claro no chão: é tudo o que ele avisa.
      if (isHere && echo.isSolid)
        this.marks.lineStyle(2, 0x4a4a4a, 0.55).strokeEllipse(x, y, 32, 20);
      if (isHere && echo.isSolid && isTouching && !echo.hasHit) {
        echo.hasHit = true;
        this.hurtHero(REST.damage.echo, { x, y });
        this.time.delayedCall(900, () => {
          echo.hasHit = false;
        });
      }
      return isHere;
    });
    if (this.left <= 0) void this.join();
  }

  private newEcho(): Echo {
    const gesture = GESTURES[this.count % GESTURES.length] ?? 'run';
    this.count += 1;
    const angle = Math.random() * Math.PI * 2;
    const far = gesture === 'run' || gesture === 'wave' ? 1 : 0.45 + Math.random() * 0.3;
    const from = this.resolveCollision({
      x: 280 + Math.cos(angle) * 246 * far,
      y: 269 + Math.sin(angle) * 146 * far,
    });
    const aim = headingTo(from, this.hero);
    const lifeMs = gesture === 'run' ? 5200 : 7000;
    return new Echo(this, from, aim, gesture, lifeMs, this.count);
  }

  private hurtHero(share: number, from: Point): void {
    this.controller.hurt({
      damage: Math.round(heroVitals.stats.maxHealth * share),
      critical: false,
      from,
      knockback: 90,
    });
  }

  /** Todas se viram ao mesmo tempo, e viram um corpo só. */
  private async join(): Promise<void> {
    this.isTurning = true;
    sessionStore.setState({ phase: 'cutscene' });
    this.marks.clear();
    const crowd = this.echoes.map(({ body }) => body);
    for (const body of crowd) body.lookAt(this.hero);
    this.focus = { x: MIDDLE.x, y: MIDDLE.y - 30 };
    await this.wait(1200);
    await this.tell(restLines.joins.slice(0, 1));
    sessionStore.setState({ phase: 'cutscene' });
    for (const body of crowd)
      this.tweens.add({
        targets: body,
        x: MIDDLE.x,
        y: MIDDLE.y - 10,
        duration: 1300,
        ease: 'Sine.easeIn',
      });
    await this.wait(1350);
    for (const echo of this.echoes) echo.leave();
    this.echoes = [];
    this.rest = new Rest(
      this,
      this.controller,
      {
        marks: this.marks,
        keep: (point) => keepInsideRect(point, { left: 120, right: 440, top: 206, bottom: 372 }),
        onHit: () => this.drain(),
      },
      MIDDLE,
    );
    this.rest.still();
    this.cameras.main.flash(500, 222, 222, 222);
    this.cameras.main.shake(500, 0.008);
    await this.wait(1200);
    this.rest.pose(2);
    await this.tell(restLines.joins.slice(1));
    this.rest.resume();
    this.stage = 'body';
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** Cada golpe do jogador tira uma cor dele mesmo. */
  private drain(): void {
    this.hits += 1;
    drainColor(this.hero, this.hits / REST.hits);
    if (this.hits >= REST.hits && !this.isTurning) void this.stop();
  }

  private async stop(): Promise<void> {
    const { rest } = this;
    if (!rest) return;
    this.isTurning = true;
    this.marks.clear();
    this.shots.clear();
    this.controller.dropZones();
    rest.still();
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(900);
    await this.tell(restLines.stops);
    const at = this.resolveCollision({ x: rest.at.x + 46, y: rest.at.y + 26 });
    this.interactions = this.interactions.map((item) => ({ ...item, ...at }));
    this.stage = 'sit';
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** Os dois ficam ali até o som voltar, devagar: primeiro o vento, depois a vassoura. */
  private async sitDown(): Promise<void> {
    const { rest, hero } = this;
    if (!rest || this.isTurning) return;
    this.isTurning = true;
    this.stage = 'over';
    sessionStore.setState({ phase: 'cutscene' });
    await hero.walkTo(rest.at.x + 62, rest.at.y + 6);
    hero.face('down');
    this.tweens.add({ targets: hero, scaleY: 0.84, duration: 500 });
    await this.wait(900);
    await this.tell(restLines.sits.slice(0, 1));
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(700);
    rest.sit();
    this.cameras.main.shake(200, 0.004);
    await this.wait(700);
    await this.tell(restLines.sits.slice(1));
    sessionStore.setState({ phase: 'cutscene' });
    cutsceneStore.setState({ active: true, canSkip: false, subtitle: null });
    await this.wait(REST.sitMs * 0.4);
    // Aqui o jogo inteiro volta a ter som.
    setHush(false);
    playSound('breeze');
    cutsceneStore.setState({ subtitle: { text: restLines.wind, isCaption: true } });
    await this.wait(REST.sitMs * 0.2);
    playSound('breeze');
    await this.wait(REST.sitMs * 0.1);
    cutsceneStore.setState({ subtitle: { text: restLines.broom, isCaption: true } });
    for (let i = 0; i < 6; i++) {
      playSound('rub');
      drainColor(hero, 1 - (i + 1) / 6);
      await this.wait(REST.sitMs * 0.05);
    }
    cutsceneStore.setState({ subtitle: null });
    // Ele se desfaz sem pressa, como pó.
    rest.vanish(2600);
    await this.wait(2800);
    heroVitals.restore();
    progressStore.setState({ oca: 'quiet' });
    this.reward(REST.xp);
    this.cameras.main.fadeOut(1000, 200, 200, 200);
    await this.wait(1100);
    this.scene.start('Oca', { arrival: 'returned' });
  }
}
