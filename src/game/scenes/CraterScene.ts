import type * as Phaser from 'phaser';
import { ivoEchoes } from '@/content/dialogues/chapterFive';
import { slagLines } from '@/content/dialogues/chapterSix';
import { CRATER } from '@/content/maps/brasaforte';
import { ignea } from '@/content/npcs/brasaforte';
import { PIECES, type PieceId, SLAG } from '@/content/slag';
import type { Point } from '@/core/movement/ellipse';
import { prepareSong, setHeat, setMuffled, setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { Armor } from '../brasa/Armor';
import { brasaArt, LAVA_COLORS } from '../brasa/art';
import { CINDER_FRAME, Cinder } from '../brasa/Cinder';
import { Hound } from '../brasa/Hound';
import { Slabs } from '../brasa/Slabs';
import { SLAG_FRAME, SlagKing } from '../brasa/SlagKing';
import { floatText, playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addPulse } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { Villager } from '../entities/Villager';
import { AdventureScene } from './AdventureScene';

const FLOOR = { x: 430, y: 380, rx: 292, ry: 196 };
const ECHO_EVERY = 15000;

/** A luta contra o Rei Escória, em cima da lava. */
export class CraterScene extends AdventureScene {
  protected readonly area = CRATER;
  protected override readonly respawn = 'Crater';
  private slabs!: Slabs;
  private armor!: Armor;
  private king!: SlagKing;
  private cinder: Cinder | undefined;
  private marks!: Phaser.GameObjects.Graphics;
  private lava!: Phaser.GameObjects.TileSprite;
  private isFighting = false;
  private isTurning = false;
  private hasBegun = false;
  private hasFlooded = false;
  private scorch = 0;
  private echoIn = ECHO_EVERY;

  constructor() {
    super('Crater');
  }

  override preload(): void {
    super.preload();
    for (const name of ['lava', 'slab', 'slab-hot', 'helmet'])
      this.load.image(brasaArt(name), `assets/brasa/${name}.png`);
    for (const id of Object.keys(PIECES))
      this.load.image(brasaArt(`piece-${id}`), `assets/brasa/piece-${id}.png`);
    this.load.spritesheet(brasaArt('slag'), 'assets/brasa/slag.png', SLAG_FRAME);
    this.load.spritesheet(brasaArt('cinder'), 'assets/brasa/cinder.png', CINDER_FRAME);
    Hound.preload(this);
    Villager.preload(this, ignea);
  }

  protected spawnPoint(): Point {
    return CRATER.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return this.keep(point);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    if (!this.isFighting) return [];
    return this.cinder ? [this.cinder] : [this.king];
  }

  protected buildWorld(): void {
    this.cinder = undefined;
    this.isFighting = false;
    this.isTurning = false;
    this.hasBegun = false;
    this.hasFlooded = false;
    this.scorch = 0;
    this.echoIn = ECHO_EVERY;
    const clearBoss = () => bossStore.setState({ name: null, intro: null });
    clearBoss();
    this.events.once('shutdown', () => {
      clearBoss();
      setMuffled(false);
    });
    this.lava = this.add
      .tileSprite(0, 0, CRATER.width, CRATER.height, brasaArt('lava'))
      .setOrigin(0)
      .setDepth(0);
    this.slabs = new Slabs(this);
    this.marks = this.add.graphics().setDepth(2);
    this.armor = new Armor(this, (id) => this.takePiece(id));
    this.king = new SlagKing(
      {
        scene: this,
        hero: this.controller,
        armor: this.armor,
        marks: this.marks,
        keep: (point) => this.keep(point),
        wound: (damage) => this.wound(damage),
      },
      CRATER.king,
    );
    this.interactions = [];
    prepareSong('slag');
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: 0, max: CRATER.width },
        y: { min: 60, max: CRATER.height },
        speedY: { min: -70, max: -20 },
        lifespan: { min: 1400, max: 3200 },
        alpha: { values: [0, 1, 0] },
        scale: { min: 1, max: 2 },
        tint: LAVA_COLORS,
        frequency: 18,
        advance: 3000,
      })
      .setDepth(this.front - 1);
  }

  /** Dentro da cratera. A beira das placas é outra conversa. */
  private keep({ x, y }: Point): Point {
    const far = Math.hypot((x - FLOOR.x) / FLOOR.rx, (y - FLOOR.y) / FLOOR.ry);
    return far <= 1
      ? { x, y }
      : { x: FLOOR.x + (x - FLOOR.x) / far, y: FLOOR.y + (y - FLOOR.y) / far };
  }

  protected tick(deltaMs: number): void {
    this.flow(deltaMs);
    if (!this.hasBegun) {
      this.king.breathe(deltaMs);
      this.armor.update(deltaMs, this.king.at, { x: -999, y: -999 }, 0.6);
      if (this.hero.y < CRATER.startY) void this.begin();
      return;
    }
    if (!this.isFighting || this.isTurning) return;
    this.marks.clear();
    const { hero, king, cinder } = this;
    this.slabs.update(deltaMs, hero);
    if (cinder) cinder.update(deltaMs);
    else {
      king.update(deltaMs, this.hasFlooded ? 1.18 : 1);
      this.armor.update(deltaMs, king.at, hero, 1);
    }
    this.scald(deltaMs);
    this.echo(deltaMs);
    const at = cinder?.at ?? king.at;
    this.focus = {
      x: FLOOR.x + ((hero.x + at.x) / 2 - FLOOR.x) * 0.8,
      // O rosto dele aparece sempre que o herói também couber na tela.
      y: cinder ? (hero.y + at.y) / 2 - 16 : Math.max(hero.y - 112, at.y - 62),
    };
    this.turnStage();
  }

  protected override settle(deltaMs: number): void {
    if (!this.king) return;
    this.flow(deltaMs);
    if (this.cinder) return;
    this.king.breathe(deltaMs);
    this.armor.update(deltaMs, this.king.at, { x: -999, y: -999 }, 0.6);
  }

  private flow(deltaMs: number): void {
    this.lava.tilePositionX += deltaMs * 0.006;
    this.lava.tilePositionY += deltaMs * 0.004;
  }

  /** Pisou na lava: queima e pula de volta para a placa firme mais perto. */
  private scald(deltaMs: number): void {
    this.scorch = Math.max(0, this.scorch - deltaMs);
    const { hero } = this;
    if (!this.hasFlooded || this.scorch || this.controller.isInAir) return;
    if (this.slabs.isSafe({ x: hero.x, y: hero.y })) return;
    this.scorch = 1000;
    const to = this.slabs.nearest({ x: hero.x, y: hero.y });
    playSound('fall');
    playSparks(this, { x: hero.x, y: hero.y }, LAVA_COLORS, 34, hero.y + 20);
    const share = heroVitals.health / heroVitals.stats.maxHealth;
    if (share <= SLAG.lava)
      this.controller.hurt({ damage: 9999, critical: false, from: to, knockback: 0 });
    else this.controller.crush(SLAG.lava, { x: hero.x, y: hero.y - 1 }, true);
    this.tweens.add({ targets: hero, x: to.x, y: to.y, duration: 260, ease: 'Quad.easeOut' });
  }

  /** As lições do Ivo, se só elas sobraram. */
  private echo(deltaMs: number): void {
    if (!progressStore.getState().gone.includes('ivo')) return;
    this.echoIn -= deltaMs;
    if (this.echoIn > 0 || this.barks.isBusy) return;
    this.echoIn = ECHO_EVERY;
    const text = ivoEchoes[Math.floor(Math.random() * ivoEchoes.length)] ?? '';
    this.bark([{ speaker: '', text }]);
  }

  private takePiece(id: PieceId): void {
    const { name, text, effect } = PIECES[id];
    this.controller.bestow(effect);
    floatText(this, { x: this.hero.x, y: this.hero.y - 58 }, `${name}!`, '#ffe27a', true);
    floatText(this, { x: this.hero.x, y: this.hero.y - 40 }, text, '#fff6dc');
  }

  private wound(damage: number): void {
    const { health, maxHealth } = bossStore.getState();
    // Cada parte da luta tem o seu fundo.
    const floor = this.cinder ? 0 : maxHealth * (this.hasFlooded ? SLAG.bareAt : SLAG.floodAt);
    bossStore.setState({ health: Math.max(floor, health - damage) });
  }

  private turnStage(): void {
    const { health, maxHealth } = bossStore.getState();
    if (!this.hasFlooded && health <= maxHealth * SLAG.floodAt) void this.flood();
    else if (this.hasFlooded && !this.cinder && health <= maxHealth * SLAG.bareAt)
      void this.strip();
    else if (this.cinder && health <= 0) void this.finish();
  }

  private async begin(): Promise<void> {
    this.hasBegun = true;
    const isFirst = progressStore.getState().brasa !== 'met';
    sessionStore.setState({ phase: 'cutscene' });
    this.hero.face('up');
    this.focus = { x: CRATER.king.x, y: CRATER.king.y + 10 };
    this.cameras.main.shake(900, 0.008);
    playSound('gate');
    await this.wait(1100);
    if (isFirst) {
      bossStore.setState({ intro: { name: SLAG.name, title: SLAG.title } });
      await this.wait(2500);
      bossStore.setState({ intro: null });
      await this.tell(slagLines.enters);
    }
    // Lava não faz nada com quem é feito de brasa.
    this.hound?.settleAt({ x: 236, y: 560 });
    this.hound?.act('growl', this.king.at);
    const { name, health } = SLAG;
    bossStore.setState({ name, health, maxHealth: health });
    progressStore.setState({ brasa: 'met' });
    this.isFighting = true;
    sessionStore.setState({ phase: 'playing' });
    showNotice('Pegue antes dele!', 'As peças que caem servem em você também.');
  }

  private async turn(change: () => Promise<void>): Promise<void> {
    if (this.isTurning) return;
    this.isTurning = true;
    this.shots.clear();
    this.marks.clear();
    sessionStore.setState({ phase: 'cutscene' });
    await change();
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  /** A lava sobe, e o que ninguém pegou volta maior. */
  private flood(): Promise<void> {
    return this.turn(async () => {
      this.focus = { x: this.king.at.x, y: this.king.at.y - 30 };
      this.cameras.main.shake(1600, 0.012);
      playSound('gate');
      await this.wait(700);
      this.armor.grow();
      setHeat(1);
      this.cameras.main.flash(300, 255, 150, 60);
      await this.wait(1300);
      this.hasFlooded = true;
      this.slabs.isBreaking = true;
      this.bark(slagLines.flood);
      showNotice('O chão está afundando!', 'Saia das placas acesas.');
      this.scorch = 1500;
    });
  }

  /** Sem armadura, sobra um corpo pequeno de fogo. */
  private strip(): Promise<void> {
    return this.turn(async () => {
      const at = { ...this.king.at };
      this.king.halt();
      this.focus = { x: at.x, y: at.y - 30 };
      this.cameras.main.shake(900, 0.014);
      playSound('critical');
      this.armor.shed(at);
      await this.wait(600);
      this.king.hide();
      playSparks(this, { x: at.x, y: at.y - 60 }, LAVA_COLORS, 90, this.front);
      const hound = this.hound ?? new Hound(this, { x: this.hero.x + 30, y: this.hero.y });
      this.hound = hound;
      this.cinder = new Cinder(
        {
          scene: this,
          hero: this.controller,
          hound,
          marks: this.marks,
          keep: (point) => this.keep(point),
          wound: (damage) => this.wound(damage),
        },
        at,
      );
      setHeat(2);
      await this.wait(1200);
      this.bark(slagLines.bare);
      showNotice('Só sobrou o fogo!', 'Espere o Carvão segurar, e bata.');
    });
  }

  /** Ígnea recolhe os elmos um por um, e diz os nomes. */
  private async finish(): Promise<void> {
    const { cinder, hero } = this;
    if (!cinder || this.isTurning) return;
    this.isTurning = true;
    this.isFighting = false;
    sessionStore.setState({ phase: 'cutscene' });
    this.shots.clear();
    this.marks.clear();
    this.barks.hush();
    this.slabs.calm();
    this.hasFlooded = false;
    bossStore.setState({ name: null });
    this.cameras.main.flash(400, 255, 230, 180);
    this.cameras.main.shake(500, 0.012);
    cinder.fade();
    this.focus = { ...cinder.at };
    setSceneSong(undefined);
    await this.wait(2600);
    this.hound?.act('sit', hero);
    this.cameras.main.fadeOut(600, 10, 6, 14);
    await this.wait(800);
    hero.setPosition(430, 452).face('right');
    this.hound?.settleAt({ x: 384, y: 462 });
    const helmets = [0, 1, 2, 3, 4].map((i) =>
      this.add
        .image(462 + i * 34, 410 + (i % 2) * 34, brasaArt('helmet'))
        .setDepth(410 + (i % 2) * 34),
    );
    const smith = new Villager(this, { ...ignea, x: 452, y: 436 });
    smith.face('right');
    this.focus = { x: 500, y: 408 };
    setSceneSong('bells');
    this.cameras.main.fadeIn(900, 10, 6, 14);
    await this.wait(1400);
    for (const [i, line] of slagLines.names.entries()) {
      const helmet = helmets[i];
      if (helmet) {
        await smith.walkTo({ x: helmet.x - 16, y: helmet.y + 8 });
        this.tweens.add({ targets: helmet, y: helmet.y - 18, alpha: 0, duration: 700 });
        playSound('shimmer');
        await this.wait(800);
      }
      await this.tell([line]);
      sessionStore.setState({ phase: 'cutscene' });
    }
    for (const helmet of helmets.slice(3)) {
      this.tweens.add({ targets: helmet, y: helmet.y - 18, alpha: 0, duration: 700 });
      playSound('shimmer');
      await this.wait(700);
    }
    await smith.walkTo({ x: hero.x + 40, y: hero.y - 2 });
    smith.lookAt(hero);
    await this.wait(500);
    await this.tell(slagLines.arm);
    sessionStore.setState({ phase: 'cutscene' });
    this.reward(SLAG.xp);
    progressStore.setState({ brasa: 'defeated' });
    for (const radius of [60, 110])
      addPulse(this, hero.x, hero.y - 14, { radius, depth: this.front, color: 0xffb040 });
    await this.wait(2200);
    this.cameras.main.fadeOut(1100, 6, 4, 14);
    await this.wait(1300);
    this.scene.start('Lodge', { arrival: 'walked' });
  }
}
