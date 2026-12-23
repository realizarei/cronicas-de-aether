import type * as Phaser from 'phaser';
import { ashore } from '@/content/dialogues/chapterFour';
import { tideTips } from '@/content/dialogues/maraveu';
import { BARRIERS, REEF, REEF_ENEMIES, REEF_FLOOR, REEF_PROPS, SLABS } from '@/content/maps/reef';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { hasSeaBreath, isBlessedByMaresia, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import type { Foe, FoeWorld } from '../entities/Foe';
import { seaArt } from '../sea/art';
import { HarborLife } from '../sea/HarborLife';
import { Medusa } from '../sea/Medusa';
import { Siri } from '../sea/Siri';
import { Swimmer } from '../sea/Swimmer';
import { Tide } from '../sea/Tide';
import { Partner } from '../systems/Partner';
import { AdventureScene, type Arrival } from './AdventureScene';
import { isBarred, isDryOnReef, resolveReefCollision } from './seaLayout';

const CREATURE = { frameWidth: 60, frameHeight: 52 };
const SWIM_SPEED = 0.8;
/** Perto assim de uma barreira fechada, aparece a dica. */
const TIP_REACH = 46;

/** O recife antes de Maravéu: a cada maré, um caminho se abre e outro se fecha. */
export class ReefScene extends AdventureScene {
  protected readonly area = REEF;
  protected override readonly respawn = 'Reef';
  private tide!: Tide;
  private swimmer!: Swimmer;
  private life!: HarborLife;
  private partner: Partner | undefined;
  private partnerSwim: Swimmer | undefined;
  private foes: Foe[] = [];
  private currents: Phaser.GameObjects.Particles.ParticleEmitter[] = [];
  private tipped = new Set<string>();

  constructor() {
    super('Reef');
  }

  override preload(): void {
    super.preload();
    const kinds = [
      'reef',
      'water',
      'coral-wall',
      ...SLABS.map((_, i) => `slab-${i}`),
      ...[...REEF_FLOOR, ...REEF_PROPS].map(({ kind }) => kind),
    ];
    for (const kind of new Set(kinds)) this.load.image(seaArt(kind), `assets/sea/${kind}.png`);
    HarborLife.preload(this);
    Partner.preload(this);
    for (const id of ['siri', 'medusa'])
      this.load.spritesheet(seaArt(id), `assets/sea/${id}.png`, CREATURE);
  }

  protected spawnPoint(arrival: Arrival): Point {
    return arrival === 'returned' ? REEF.returnSpawn : REEF.spawn;
  }

  protected resolveCollision(point: Point): Point {
    // Pelo fundo não há barreira que segure.
    if (hasSeaBreath(progressStore.getState()) && this.tide?.isHigh)
      return resolveReefCollision(point, undefined);
    return resolveReefCollision(point, this.tide?.isHigh ?? true);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return this.foes;
  }

  protected buildWorld(): void {
    this.tipped.clear();
    this.add.image(0, 0, seaArt('reef')).setOrigin(0);
    for (const { kind, x, y } of REEF_FLOOR)
      this.add.image(x, y, seaArt(kind)).setOrigin(0.5, 1).setDepth(0.3);
    SLABS.forEach(({ x, y, ry }, i) => {
      this.add
        .image(x, y + ry + 23, seaArt(`slab-${i}`))
        .setOrigin(0.5, 1)
        .setDepth(Tide.DEPTH + 0.2);
    });
    for (const { kind, x, y } of REEF_PROPS) {
      this.add.image(x, y, seaArt(kind)).setOrigin(0.5, 1).setDepth(y);
      if (kind === 'lantern')
        addGlow(this, x, y - 56, { radius: 44, alpha: 0.5, depth: y + 1, color: 0xffd27a });
    }
    this.tide = new Tide(this, REEF, REEF.beach, this.front, 0, (phase) => {
      const flows = phase === 'full' || phase === 'rising';
      for (const current of this.currents) flows ? current.start() : current.stop();
    });
    this.addBarriers();
    this.swimmer = new Swimmer(this, this.hero);
    this.life = new HarborLife(this, REEF, this.front);
    this.partner = Partner.join(this, this.hero, this.barks);
    this.partnerSwim = this.partner && new Swimmer(this, this.partner.villager);
    this.addFoes();
    if (progressStore.getState().maraveu === 'unseen') void this.washAshore();
  }

  protected tick(deltaMs: number): void {
    this.tide.update(deltaMs);
    const depth = isDryOnReef(this.hero) ? 0 : this.tide.level;
    this.swimmer.update(deltaMs, depth);
    this.controller.wading = depth > 0.5 && !isBlessedByMaresia() ? SWIM_SPEED : 1;
    this.life.update(deltaMs);
    this.partner?.update(deltaMs, this.hero, this.foes);
    if (this.partner)
      this.partnerSwim?.update(deltaMs, isDryOnReef(this.partner.villager) ? 0 : this.tide.level);
    for (const foe of this.foes) foe.update(deltaMs);
    this.explain();
    if (this.hero.y > REEF.exitY) this.leaveTo('Maraveu');
  }

  /** Na primeira vez em cada tipo de barreira fechada, conta como se passa. */
  private explain(): void {
    if (progressStore.getState().maraveu !== 'adrift') return;
    if (this.hero.y > REEF.beach + 12) this.tip('first');
    const wall = BARRIERS.find(
      ({ kind, y }) =>
        isBarred(kind, this.tide.isHigh) && y > this.hero.y && y - this.hero.y < TIP_REACH,
    );
    if (wall) this.tip(wall.kind);
  }

  private tip(id: keyof typeof tideTips): void {
    if (this.tipped.has(id)) return;
    this.tipped.add(id);
    showNotice(tideTips[id].title, tideTips[id].text);
  }

  private addBarriers(): void {
    this.currents = [];
    for (const { kind, y } of BARRIERS) {
      if (kind === 'coral') {
        // Abaixo da água: na cheia, a gente vê o coral lá no fundo.
        this.add
          .image(REEF.width / 2, y + 30, seaArt('coral-wall'))
          .setOrigin(0.5, 1)
          .setDepth(0.5);
        continue;
      }
      this.currents.push(
        this.add
          .particles(0, 0, pixelTexture(this), {
            x: { min: REEF.bounds.left - 60, max: REEF.bounds.left + 380 },
            y: { min: y - 26, max: y + 24 },
            speedX: { min: 260, max: 420 },
            lifespan: { min: 500, max: 900 },
            scaleX: { min: 10, max: 34 },
            scaleY: { min: 1, max: 2 },
            alpha: { values: [0, 0.95, 0] },
            tint: [0xffffff, 0xc9fff2, 0x2a9bbd],
            frequency: 9,
            quantity: 2,
          })
          .setDepth(Tide.DEPTH + 0.1),
      );
    }
  }

  private addFoes(): void {
    const world: FoeWorld = {
      hero: this.controller,
      shots: this.shots,
      resolve: (point) => resolveReefCollision(point, this.tide.isHigh),
      onDeath: (dead) => {
        this.foes = this.foes.filter((foe) => foe !== dead);
        playSound('pop');
        this.reward(dead.enemy.xp);
      },
    };
    const isWet = () => this.tide.isHigh;
    this.foes = REEF_ENEMIES.map((spot) =>
      spot.enemy === 'siri'
        ? new Siri(this, spot, world, isWet)
        : new Medusa(this, spot, world, isWet),
    );
  }

  /** O herói acorda na praia, sem ninguém. */
  private async washAshore(): Promise<void> {
    const { width, height } = this.scale;
    const dark = this.add
      .rectangle(0, 0, width, height, 0x02040e)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(this.front + 9);
    this.hero.setAngle(90);
    await this.wait(1100);
    sessionStore.setState({ phase: 'cutscene' });
    playSound('wave');
    await this.wait(900);
    this.tweens.add({ targets: dark, alpha: 0, duration: 2200 });
    await this.wait(2600);
    dark.destroy();
    this.tweens.add({ targets: this.hero, angle: 0, duration: 420, ease: 'Back.easeOut' });
    await this.wait(700);
    this.hero.face('left');
    await this.wait(500);
    await this.tell(ashore);
    progressStore.setState({ maraveu: 'adrift' });
    sessionStore.setState({ phase: 'playing' });
  }
}
