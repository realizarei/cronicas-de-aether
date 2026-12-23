import * as Phaser from 'phaser';
import { mimicLines } from '@/content/dialogues/chapterEight';
import { guides } from '@/content/guides';
import { MASK_HALL } from '@/content/maps/horava';
import { MIMIC } from '@/content/mimic';
import { auroraNpcs, IVO } from '@/content/npcs/aurora';
import { mimica } from '@/content/npcs/horava';
import { vesper } from '@/content/npcs/mine';
import { keepInside, type Point } from '@/core/movement/ellipse';
import { cutMusic, prepareSong, setHeat } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { Guide } from '../entities/Guide';
import { clockArt, SMOKE } from '../horava/art';
import { Crowd } from '../horava/Crowd';
import { Mimic } from '../horava/Mimic';
import { AdventureScene } from './AdventureScene';

type Stage = 'before' | 'faces' | 'crowd' | 'guide' | 'over';
const PLEA_EVERY = 6500;

/** A luta contra a Mímica, na praça vazia. */
export class MimicScene extends AdventureScene {
  protected readonly area = MASK_HALL;
  protected override readonly respawn = 'Horava';
  private mimic!: Mimic;
  private crowd!: Crowd;
  private marks!: Phaser.GameObjects.Graphics;
  private stage: Stage = 'before';
  private isTurning = false;
  private regroupIn = 0;
  private pleaIn = 0;
  private plea: { at: Point; guide: Guide; target: Target } | undefined;

  constructor() {
    super('Mimic');
  }

  override preload(): void {
    super.preload();
    this.load.image(clockArt('hall'), 'assets/clock/hall.png');
    Mimic.preload(this);
    Crowd.preload(this);
  }

  protected spawnPoint(): Point {
    return MASK_HALL.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return keepInside(point, MASK_HALL.floor);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    if (this.isTurning) return [];
    if (this.stage === 'guide') return this.plea ? [this.plea.target] : [];
    if (this.stage === 'crowd' && !this.mimic.alive) return this.crowd.targets;
    return this.stage === 'faces' || this.stage === 'crowd' ? [this.mimic] : [];
  }

  protected buildWorld(): void {
    this.stage = 'before';
    this.isTurning = false;
    this.plea = undefined;
    const clear = () => bossStore.setState({ name: null, intro: null });
    clear();
    this.events.once('shutdown', clear);
    this.add.image(0, 0, clockArt('hall')).setOrigin(0);
    this.marks = this.add.graphics().setDepth(2);
    const keep = (point: Point) => this.resolveCollision(point);
    this.mimic = new Mimic(
      {
        scene: this,
        hero: this.controller,
        marks: this.marks,
        keep,
        wound: (damage) => this.wound(damage),
      },
      { x: 380, y: 262 },
    );
    this.crowd = new Crowd({
      scene: this,
      keep,
      onFound: (at) => this.find(at),
      onWrong: () => this.mistake(),
    });
    this.interactions = [];
    prepareSong('mimic');
  }

  protected tick(deltaMs: number): void {
    if (this.stage === 'before') {
      void this.begin();
      return;
    }
    if (this.isTurning) return;
    this.marks.clear();
    const { hero, mimic } = this;
    if (this.stage === 'guide') {
      this.beg(deltaMs);
      return;
    }
    mimic.update(deltaMs);
    if (this.stage === 'crowd') this.search(deltaMs);
    this.growlTarget = mimic.alive ? mimic.at : this.crowd.fake;
    const at = mimic.alive ? mimic.at : hero;
    this.focus = { x: (hero.x * 2 + at.x) / 3, y: (hero.y * 2 + at.y) / 3 - 16 };
    const { health, maxHealth } = bossStore.getState();
    if (this.stage === 'faces' && health <= maxHealth * MIMIC.crowdAt) void this.fillPlaza();
    else if (this.stage === 'crowd' && health <= maxHealth * MIMIC.guideAt) void this.becomeGuide();
  }

  private wound(damage: number): void {
    const { health, maxHealth } = bossStore.getState();
    const floor = maxHealth * (this.stage === 'faces' ? MIMIC.crowdAt : MIMIC.guideAt);
    bossStore.setState({ health: Math.max(floor, health - damage) });
  }

  private async begin(): Promise<void> {
    this.stage = 'faces';
    this.isTurning = true;
    sessionStore.setState({ phase: 'cutscene' });
    const { name, title, health } = MIMIC;
    this.focus = { x: 380, y: 280 };
    this.hero.face('up');
    this.hound?.act('growl', this.mimic.at);
    await this.wait(700);
    bossStore.setState({ intro: { name, title } });
    await this.wait(2400);
    bossStore.setState({ intro: null, name, health, maxHealth: health });
    this.hound?.act(null);
    this.mimic.wear(vesper);
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
    showNotice('Olhe o chão', 'Quando ela ensinar, não escute a voz.');
  }

  private async fillPlaza(): Promise<void> {
    this.isTurning = true;
    this.shots.clear();
    this.marks.clear();
    sessionStore.setState({ phase: 'cutscene' });
    this.mimic.wear(mimica);
    this.focus = { ...this.mimic.at };
    await this.wait(700);
    await this.tell(mimicLines.crowd);
    sessionStore.setState({ phase: 'cutscene' });
    setHeat(1);
    this.stage = 'crowd';
    this.hideAgain();
    await this.wait(700);
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  private hideAgain(): void {
    this.mimic.vanish();
    const { x, y } = MASK_HALL.floor;
    const hint = this.crowd.gather({ x, y });
    this.regroupIn = MIMIC.crowd.waitMs;
    this.cameras.main.flash(160, 60, 30, 70);
    showNotice('Uma delas mente', hint);
  }

  private search(deltaMs: number): void {
    const { mimic, crowd } = this;
    crowd.update(deltaMs);
    if (mimic.alive) {
      // Passou a brecha: ela se esconde de novo.
      if (!mimic.isOpen) this.hideAgain();
      return;
    }
    this.regroupIn -= deltaMs;
    if (this.regroupIn > 0) return;
    // Demorou: ela sai da multidão pelas costas.
    this.regroupIn = MIMIC.crowd.waitMs;
    const { fake } = crowd;
    if (!fake) return;
    playSound('warn');
    this.controller.hurt({
      damage: MIMIC.damage.scroll,
      critical: false,
      from: fake,
      knockback: 120,
    });
    this.bark([{ speaker: 'Mímica', text: 'Atrás de você.' }]);
  }

  private find(at: Point): void {
    playSound('critical');
    this.cameras.main.shake(260, 0.012);
    this.mimic.expose(at);
    this.wound(MIMIC.crowd.found);
    playSparks(this, { x: at.x, y: at.y - 14 }, SMOKE, 40, at.y + 20);
  }

  private mistake(): void {
    const { health, maxHealth } = bossStore.getState();
    bossStore.setState({
      health: Math.min(maxHealth * MIMIC.crowdAt, health + MIMIC.crowd.heal),
    });
    const line = mimicLines.wrong[Math.floor(Math.random() * mimicLines.wrong.length)] ?? '';
    this.bark([{ speaker: 'Mímica', text: line }]);
  }

  /** Pequeno, no chão, com a voz certa. O golpe final só sai se o jogador bater nele. */
  private async becomeGuide(): Promise<void> {
    this.isTurning = true;
    this.shots.clear();
    this.controller.dropZones();
    this.marks.clear();
    this.crowd.clear();
    sessionStore.setState({ phase: 'cutscene' });
    cutMusic();
    const at = this.resolveCollision({ x: this.mimic.at.x, y: this.mimic.at.y });
    this.focus = at;
    if (this.mimic.alive) this.mimic.vanish();
    bossStore.setState({ name: null });
    await this.wait(1400);
    const id = progressStore.getState().guide;
    const kind = guides.find((guide) => guide.id === id) ?? guides[0];
    if (!kind) return;
    const guide = new Guide(this, kind, at);
    guide.appearAt(at);
    addGlow(this, at.x, at.y - 8, { radius: 40, alpha: 0.5, depth: 1, color: 0xffd66a });
    this.plea = {
      at,
      guide,
      target: {
        center: { x: at.x, y: at.y - 8 },
        radius: 11,
        alive: true,
        // Nada caça, gira ou mira sozinho nele: o golpe final é do jogador.
        isDoubtful: true,
        hurt: ({ damage }) => {
          if (damage && this.stage === 'guide') void this.finish();
        },
      },
    };
    playSound('shimmer');
    await this.wait(900);
    await this.tell(
      [{ speaker: 'Guia', text: mimicLines.guide }].map((line) => ({
        ...line,
        speaker: guideNameOf(kind.name),
      })),
    );
    this.focus = undefined;
    this.stage = 'guide';
    this.pleaIn = PLEA_EVERY;
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  private beg(deltaMs: number): void {
    const { plea } = this;
    if (!plea) return;
    this.growlTarget = plea.at;

    this.pleaIn -= deltaMs;
    if (this.pleaIn > 0) return;
    this.pleaIn = PLEA_EVERY;
    const kind = guides.find(({ id }) => id === progressStore.getState().guide) ?? guides[0];
    this.bark([{ speaker: guideNameOf(kind?.name ?? ''), text: mimicLines.guide }]);
  }

  /** Ela morre rindo, passando de rosto em rosto. O último é o do próprio herói. */
  private async finish(): Promise<void> {
    if (this.stage === 'over') return;
    this.stage = 'over';
    this.isTurning = true;
    this.barks.hush();
    this.shots.clear();
    sessionStore.setState({ phase: 'cutscene' });
    const { plea, hero, mimic } = this;
    if (!plea) return;
    this.cameras.main.flash(300, 255, 255, 255);
    playSound('critical');
    plea.guide.destroy();
    mimic.expose(plea.at);
    this.focus = { x: plea.at.x, y: plea.at.y - 12 };
    hero.setPosition(plea.at.x - 54, plea.at.y + 4).face('right');
    this.tweens.add({ targets: this.cameras.main, zoom: 1.8, duration: 1600 });
    const faces = [vesper, IVO, ...auroraNpcs.slice(0, 5), mimica];
    for (const [i, face] of faces.entries()) {
      mimic.wear(face);
      mimic.body.setAngle(i % 2 ? 6 : -6);
      playSound('pop');
      await this.wait(Math.max(150, 420 - i * 40));
    }
    mimic.wear(mimica);
    mimic.body.setVisible(false);
    // O próprio herói, sorrindo do outro lado.
    const copy = this.add
      .image(plea.at.x, plea.at.y, hero.texture.key, 0)
      .setOrigin(0.5, 1)
      .setDepth(plea.at.y + 1);
    playSound('flicker');
    await this.wait(1200);
    await this.tell(mimicLines.end);
    sessionStore.setState({ phase: 'cutscene' });
    copy.setTint(0x20182a).setTintMode(Phaser.TintModes.FILL);
    await this.wait(200);
    playSparks(this, { x: copy.x, y: copy.y - 14 }, SMOKE, 90, this.front);
    copy.destroy();
    playSound('sink');
    await this.wait(1500);
    this.reward(MIMIC.xp);
    progressStore.setState({ horava: 'unmasked' });
    this.cameras.main.fadeOut(1000, 6, 4, 14);
    await this.wait(1200);
    this.cameras.main.setZoom(1);
    this.scene.start('Horava', { arrival: 'walked' });
  }
}

/** Só o nome próprio: “Canela, a raposa” vira “Canela”. */
const guideNameOf = (name: string) => name.split(',')[0] ?? name;
