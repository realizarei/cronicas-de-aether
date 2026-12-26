import type * as Phaser from 'phaser';
import { TRAVELER_FIGHT } from '@/content/devourer';
import { eveLabels, faceLines, lastNotices } from '@/content/dialogues/chapterEighteen';
import { LAST_PLAIN } from '@/content/maps/last';
import type { Hit } from '@/core/combat/types';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect } from '@/core/movement/rect';
import { cutMusic } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { drainColor } from '../effects/fade';
import { addGlow, addPulse, GOLD } from '../effects/light';
import { addMotes } from '../effects/motes';
import { STALKER } from '../forest/Stalker';
import { Reflection } from '../ice/Reflection';
import { DARK_COLORS, lastArt, loadLastArt, STAR_COLORS } from '../last/art';
import { reckoningLines } from '../last/reckon';
import type { HeroMove } from '../systems/HeroController';
import { clearPrompts, pressPrompt } from '../systems/pressPrompt';
import { AdventureScene } from './AdventureScene';
import type { InterludeRequest } from './InterludeScene';

const { floor, boss: SEAT } = LAST_PLAIN;
/** Olheiras e cores apagadas. */
const WORN = 0xb8b0c8;
const REWIND_MS = 2000;
type Stage = 'talk' | 'fight' | 'last' | 'kneel' | 'over';
let hasTalked = false;
// Outro salvamento, outra conversa.
sessionStore.subscribe(({ phase }) => {
  if (phase === 'title') hasTalked = false;
});

/** O rosto do Viajante é o do jogador. Sem música, sem prêmio, a mesma vida. */
export class TravelerScene extends AdventureScene {
  protected readonly area = LAST_PLAIN;
  protected override readonly respawn = 'Traveler';
  private marks!: Phaser.GameObjects.Graphics;
  private rival!: Reflection;
  private stage: Stage = 'talk';
  private hasBegun = false;
  private isTurning = false;
  private past: { ago: number; x: number; y: number; health: number }[] = [];
  private star: Phaser.GameObjects.Image | undefined;

  constructor() {
    super('Traveler');
  }

  override preload(): void {
    super.preload();
    loadLastArt(this, ['floor-plain']);
    this.load.spritesheet(STALKER.key, 'assets/devourer.png', STALKER);
  }

  protected spawnPoint(): Point {
    return { x: SEAT.x, y: SEAT.y + 78 };
  }

  protected resolveCollision(point: Point): Point {
    return keepInsideRect(point, floor);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return !this.isTurning && (this.stage === 'fight' || this.stage === 'last') ? [this.foe] : [];
  }

  /** O alvo passa por aqui, para o último golpe ser outro. É sempre o mesmo objeto: é por ele que um golpe sabe que já acertou. */
  private readonly foe: Target = this.makeFoe();

  private makeFoe(): Target {
    const scene = this;
    return {
      get center() {
        return scene.rival.center;
      },
      get radius() {
        return scene.rival.radius;
      },
      get alive() {
        return scene.stage === 'last' || scene.rival.alive;
      },
      hurt: (hit: Hit) => {
        if (this.stage === 'last') {
          if (hit.damage) void this.kneel();
        } else this.rival.hurt(hit);
      },
    };
  }

  protected override get canHearVoice(): boolean {
    return false;
  }

  protected override onHeroMove(move: HeroMove): void {
    if (move === 'roll' && this.stage === 'fight') this.rival.learn(this.controller.facing);
  }

  protected buildWorld(): void {
    this.stage = 'talk';
    this.hasBegun = false;
    this.isTurning = false;
    this.past = [];
    this.star = undefined;
    const { finale } = progressStore.getState();
    if (finale === 'face') progressStore.setState({ stripped: 0 });
    const clear = () => {
      bossStore.setState({ name: null, intro: null });
      cutsceneStore.setState({ active: false, subtitle: null });
      clearPrompts();
    };
    clear();
    this.events.once('shutdown', clear);
    cutMusic();
    this.add.image(0, 0, lastArt('floor-plain')).setOrigin(0).setDepth(-1);
    this.marks = this.add.graphics().setDepth(2);
    addMotes(this, LAST_PLAIN, {
      colors: STAR_COLORS,
      count: 26,
      depth: this.front - 3,
      look: 'glint',
    });
    this.rival = new Reflection(
      {
        scene: this,
        hero: this.controller,
        marks: this.marks,
        shots: this.shots,
        keep: (point) => keepInsideRect(point, { left: 70, right: 550, top: 176, bottom: 410 }),
        wound: (damage) => this.wound(damage),
        onGuess: () => {},
      },
      SEAT,
    );
    this.rival.dressAs(WORN);
    // Cores apagadas: ninguém confunde os dois.
    drainColor(this.rival.body, 0.75);
    this.controller.onRewind = () => this.rewindToo();
  }

  private wound(damage: number): void {
    const { health, maxHealth } = bossStore.getState();
    const taken = (damage / TRAVELER_FIGHT.weight) * maxHealth;
    bossStore.setState({ health: Math.max(1, health - taken) });
  }

  protected tick(deltaMs: number): void {
    if (!this.hasBegun) {
      this.hasBegun = true;
      const { finale } = progressStore.getState();
      if (finale === 'home' || finale === 'house') this.leaveTo('HomeWalk');
      else if (finale === 'choice') void this.kneel();
      else void this.turnAround();
      return;
    }
    if (this.isTurning) return;
    this.marks.clear();
    if (this.stage !== 'fight') return;
    this.rival.update(deltaMs, 1.1);
    this.remember_(deltaMs);
    const { hero, rival } = this;
    this.focus = { x: (hero.x + rival.at.x) / 2, y: (hero.y + rival.at.y) / 2 - 16 };
    if (bossStore.getState().health <= 1) void this.lastBlow();
  }

  /** Quando o herói volta no tempo, ele também volta. */
  private remember_(deltaMs: number): void {
    for (const spot of this.past) spot.ago += deltaMs;
    this.past = this.past.filter(({ ago }) => ago <= REWIND_MS);
    const { x, y } = this.rival.at;
    this.past.push({ ago: 0, x, y, health: bossStore.getState().health });
  }

  private rewindToo(): void {
    const [then] = this.past;
    if (!then || this.stage !== 'fight') return;
    Object.assign(this.rival.at, { x: then.x, y: then.y });
    const { health } = bossStore.getState();
    bossStore.setState({ health: Math.max(health, then.health) });
    addPulse(this, then.x, then.y - 14, { radius: 90, depth: this.front, color: GOLD });
  }

  /** A sombra se abre, e ele se vira pela primeira vez. */
  private async turnAround(): Promise<void> {
    this.isTurning = true;
    const { rival, hero } = this;
    hero.face('up');
    this.focus = { x: SEAT.x, y: SEAT.y - 10 };
    if (!hasTalked) {
      sessionStore.setState({ phase: 'cutscene' });
      rival.body.setAlpha(0);
      const shadow = this.add
        .image(SEAT.x, SEAT.y + 2, STALKER.key, 39)
        .setOrigin(0.5, 1)
        .setDepth(SEAT.y + 1);
      await this.wait(1300);
      await this.tell(faceLines.before);
      sessionStore.setState({ phase: 'cutscene' });
      await this.tell(faceLines.turns.slice(0, 1));
      sessionStore.setState({ phase: 'cutscene' });
      rival.body.setAlpha(1).face('up');
      this.tweens.add({
        targets: shadow,
        alpha: 0,
        scaleX: 1.5,
        duration: 1700,
        onComplete: () => shadow.destroy(),
      });
      playSparks(this, { x: SEAT.x, y: SEAT.y - 60 }, DARK_COLORS, 60, this.front);
      await this.wait(1900);
      rival.body.face('left');
      await this.wait(420);
      rival.body.face('down');
      // A câmera chega perto: é o rosto montado no começo do jogo.
      this.cameras.main.zoomTo(3, 1100, 'Sine.easeInOut');
      await this.wait(2300);
      await this.tell(faceLines.turns.slice(1, 3));
      sessionStore.setState({ phase: 'cutscene' });
      this.cameras.main.zoomTo(1, 900, 'Sine.easeInOut');
      await this.wait(1000);
      await this.tell(faceLines.turns.slice(3, 4));
      sessionStore.setState({ phase: 'cutscene' });
      await this.showWhatYouDid();
      await this.tell(faceLines.turns.slice(4));
      this.showLost();
      await this.tell(reckoningLines(progressStore.getState()));
      hasTalked = true;
    }
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(700);
    const { maxHealth } = heroVitals.stats;
    heroVitals.restore();
    bossStore.setState({ name: TRAVELER_FIGHT.name, health: maxHealth, maxHealth });
    showNotice(lastNotices.equal.title, lastNotices.equal.text);
    this.rival.isOwn = true;
    this.rival.resume();
    this.rival.dressAs(WORN);
    this.stage = 'fight';
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** Tudo o que o jogador fez, inclusive quando não sabia que era ele. */
  private async showWhatYouDid(): Promise<void> {
    this.cameras.main.fadeOut(500, 6, 4, 10);
    await this.wait(560);
    await new Promise<void>((resolve) => {
      const request: InterludeRequest = {
        onEnd: () => {
          this.scene.stop('Interlude');
          this.scene.wake();
          resolve();
        },
      };
      this.scene.launch('Interlude', request);
      this.scene.sleep();
    });
    this.cameras.main.fadeIn(700, 6, 4, 10);
    await this.wait(800);
  }

  /** As cores, as músicas e os nomes que o jogador perdeu, em volta dele. */
  private showLost(): void {
    const { cravings } = progressStore.getState();
    const colors = [0xe0705c, 0xffd166, 0x7cc6b8, 0xb8a8e8, 0xf4a8b8, 0xa4c078];
    for (let i = 0; i < Math.min(6, cravings); i++) {
      const light = addGlow(this, SEAT.x, SEAT.y, {
        radius: 16,
        alpha: 0.9,
        depth: SEAT.y + 4,
        color: colors[i] ?? GOLD,
      });
      this.tweens.addCounter({
        from: 0,
        to: Math.PI * 2,
        duration: 5200,
        repeat: -1,
        onUpdate: (tween) => {
          if (!light.active) return;
          const angle = (tween.getValue() ?? 0) + (i / 6) * Math.PI * 2;
          const { x, y } = this.rival.at;
          light.setPosition(x + Math.cos(angle) * 34, y - 14 + Math.sin(angle) * 15);
        },
      });
    }
  }

  /** O golpe que decide é o primeiro que Ivo ensinou. */
  private async lastBlow(): Promise<void> {
    this.isTurning = true;
    this.marks.clear();
    this.shots.clear();
    this.controller.dropZones();
    this.rival.halt();
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(900);
    // Só o ataque responde agora.
    progressStore.setState({ stripped: 6 });
    this.stage = 'last';
    showNotice(faceLines.last.title, faceLines.last.text);
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  private async kneel(): Promise<void> {
    if (this.stage === 'kneel') return;
    this.stage = 'kneel';
    this.isTurning = true;
    this.shots.clear();
    const { rival, hero } = this;
    bossStore.setState({ name: null });
    sessionStore.setState({ phase: 'cutscene' });
    rival.halt();
    playSound('hit');
    this.focus = { x: (hero.x + rival.at.x) / 2, y: rival.at.y - 10 };
    this.tweens.add({ targets: rival.body, scaleY: 0.78, duration: 600 });
    if (progressStore.getState().finale !== 'choice') this.reward(TRAVELER_FIGHT.xp);
    progressStore.setState({ finale: 'choice', stripped: 0 });
    await this.wait(1100);
    this.star = addGlow(this, hero.x, hero.y - 34, {
      radius: 70,
      alpha: 0.9,
      depth: this.front,
      color: GOLD,
    });
    this.tweens.add({ targets: this.star, scale: 1.15, duration: 700, yoyo: true, repeat: -1 });
    playSound('shimmer');
    await this.tell(faceLines.kneels);
    sessionStore.setState({ phase: 'cutscene' });
    cutsceneStore.setState({ active: true, canSkip: false, subtitle: null });
    const code = await pressPrompt([
      { code: 'KeyE', label: eveLabels.devolve },
      { code: 'KeyF', label: eveLabels.more, tone: 'craving' },
    ]);
    clearPrompts();
    cutsceneStore.setState({ active: false, subtitle: null });
    if (code === 'KeyF') await this.keepIt();
    else await this.giveBack();
  }

  /** Dessa vez, a mão abre. */
  private async giveBack(): Promise<void> {
    const { star, rival } = this;
    playSound('shimmer');
    if (star) {
      this.tweens.killTweensOf(star);
      this.tweens.add({
        targets: star,
        y: star.y - 190,
        scale: 2.4,
        duration: 3200,
        ease: 'Sine.easeInOut',
      });
    }
    for (const radius of [80, 160, 260])
      addPulse(this, this.hero.x, this.hero.y - 30, { radius, depth: this.front, color: GOLD });
    await this.wait(1500);
    await this.tell(faceLines.opens);
    sessionStore.setState({ phase: 'cutscene' });
    // Ele some sorrindo.
    this.tweens.add({ targets: rival.body, alpha: 0, y: rival.body.y - 14, duration: 2600 });
    playSparks(this, { x: rival.at.x, y: rival.at.y - 14 }, STAR_COLORS, 50, this.front);
    rival.dim();
    await this.wait(2900);
    progressStore.setState({ finale: 'home' });
    this.cameras.main.fadeOut(1500, 12, 10, 26);
    await this.wait(1700);
    this.scene.start('HomeWalk', { arrival: 'walked' });
  }

  /** Só mais um pouco. */
  private async keepIt(): Promise<void> {
    playSound('heart');
    this.cameras.main.shake(700, 0.008);
    this.cameras.main.flash(600, 194, 51, 58);
    await this.wait(1200);
    this.cameras.main.fadeOut(1200, 8, 6, 13);
    await this.wait(1400);
    this.scene.start('DarkWalk', { arrival: 'walked' });
  }
}
