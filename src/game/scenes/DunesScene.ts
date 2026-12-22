import type * as Phaser from 'phaser';
import { DUNE_ENEMIES, DUNE_PROPS, DUNES, SHELTERS } from '@/content/maps/dunes';
import type { Point } from '@/core/movement/ellipse';
import { leeOf } from '@/core/movement/wind';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { isBlessedByAmeth, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { ambarraArt, SAND_COLORS } from '../ambarra/art';
import { Escorpiao } from '../ambarra/Escorpiao';
import { Rodamoinho } from '../ambarra/Rodamoinho';
import { Storm } from '../ambarra/Storm';
import { floatText, playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { pixelTexture } from '../effects/textures';
import type { Foe, FoeWorld } from '../entities/Foe';
import { AdventureScene, type Arrival } from './AdventureScene';
import { driftOnDunes, isOnRock, isPillarAt, resolveDunesCollision } from './ambarraLayout';

const SINK_DAMAGE = 24;
/** Perto de um pilar assim, é ali que o jogador volta se afundar. */
const SAFE_REACH = 74;
const BLESSED_PUSH = 0.55;

/** O deserto antes de Âmbarra: rocha firme, areia movediça e um vento que empurra para ela. */
export class DunesScene extends AdventureScene {
  protected readonly area = DUNES;
  protected override readonly respawn = 'Dunes';
  private foes: Foe[] = [];
  private storm!: Storm;
  private haven: Point = DUNES.spawn;
  private warned = false;
  /** O vento está levando o jogador. */
  private adrift = false;

  constructor() {
    super('Dunes');
  }

  override preload(): void {
    super.preload();
    const kinds = new Set(DUNE_PROPS.map(({ kind }) => kind));
    for (const kind of ['pillar', 'city-gate', 'wind-seed', ...kinds])
      this.load.image(ambarraArt(kind), `assets/ambarra/${kind}.png`);
    this.load.image(ambarraArt('dunes'), 'assets/ambarra/dunes.png');
    for (const id of ['escorpiao', 'rodamoinho'])
      this.load.spritesheet(ambarraArt(id), `assets/ambarra/${id}.png`, {
        frameWidth: 56,
        frameHeight: 56,
      });
  }

  protected spawnPoint(arrival: Arrival): Point {
    return arrival === 'returned' ? DUNES.gateSpawn : DUNES.spawn;
  }

  protected resolveCollision(point: Point): Point {
    // No meio da rajada, nada segura o jogador na beira da rocha.
    return this.adrift ? driftOnDunes(point) : resolveDunesCollision(point);
  }

  protected blocksShot(point: Point): boolean {
    return isPillarAt(point);
  }

  protected targets(): readonly Target[] {
    return this.foes;
  }

  protected buildWorld(): void {
    if (progressStore.getState().ambarra === 'unseen')
      progressStore.setState({ ambarra: 'crossing' });
    this.haven = { x: this.hero.x, y: this.hero.y };
    this.warned = false;
    this.adrift = false;
    this.add.image(0, 0, ambarraArt('dunes')).setOrigin(0);
    const things = [
      ...DUNE_PROPS,
      ...SHELTERS.map((spot) => ({ kind: 'pillar', ...spot })),
      { kind: 'city-gate', ...DUNES.gate },
      { kind: 'wind-seed', ...DUNES.seed },
    ];
    for (const { kind, x, y } of things)
      this.add.image(x, y, ambarraArt(kind)).setOrigin(0.5, 1).setDepth(y);
    this.storm = new Storm(this, SHELTERS, this.front, () => this.explainWind());
    this.addFoes();
    this.createAir();
    this.interactions = [
      {
        x: DUNES.seed.x,
        y: DUNES.seed.y + 6,
        label: 'Voar de volta a Raizalta',
        run: async () => this.flyTo('Raizalta'),
      },
    ];
  }

  protected tick(deltaMs: number): void {
    for (const foe of this.foes) foe.update(deltaMs);
    if (this.hero.y > DUNES.gateY) {
      this.leaveTo('Ambarra');
      return;
    }
    this.rememberHaven();
    const wind = this.storm.update(deltaMs, this.hero);
    const walled = this.hero.y < DUNES.calm.above || this.hero.y > DUNES.calm.below;
    const push = walled ? 0 : wind;
    this.adrift = push !== 0;
    if (!push) return;
    const share = isBlessedByAmeth() ? BLESSED_PUSH : 1;
    const { x, y } = driftOnDunes({ x: this.hero.x + push * share, y: this.hero.y });
    this.hero.setPosition(x, y);
    if (!isOnRock(this.hero)) void this.sink();
  }

  private explainWind(): void {
    if (this.warned || progressStore.getState().ambarra !== 'crossing') return;
    this.warned = true;
    showNotice('O vento vem aí!', 'Corra para o círculo azul, atrás de um pilar.');
  }

  private rememberHaven(): void {
    const near = SHELTERS.find(
      ({ x, y }) => Math.hypot(this.hero.x - x, this.hero.y - y) < SAFE_REACH,
    );
    if (near) this.haven = leeOf(near, 1);
  }

  /** O vento venceu: a areia engole o jogador e o devolve no último pilar. */
  private async sink(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    this.adrift = false;
    playSound('sink');
    const { x, y } = this.hero;
    playSparks(this, { x, y }, SAND_COLORS, 26, y + 20);
    this.tweens.add({
      targets: this.hero,
      y: y + 16,
      scaleY: 0.1,
      angle: 14,
      duration: 620,
      ease: 'Quad.easeIn',
    });
    this.cameras.main.fadeOut(620, 240, 165, 82);
    await this.wait(700);
    // A areia machuca, mas não mata.
    const damage = Math.min(SINK_DAMAGE, heroVitals.health - 1);
    const taken = damage > 0 ? heroVitals.hurt(damage) : 0;
    this.hero.setScale(1).setAngle(0).setPosition(this.haven.x, this.haven.y).face('down');
    this.shots.clear();
    this.cameras.main.fadeIn(380, 240, 165, 82);
    floatText(this, { x: this.haven.x, y: this.haven.y - 34 }, `-${taken}`, '#ff8a7a');
    await this.wait(260);
    sessionStore.setState({ phase: 'playing' });
  }

  private addFoes(): void {
    const world: FoeWorld = {
      hero: this.controller,
      shots: this.shots,
      resolve: resolveDunesCollision,
      onDeath: (dead) => {
        this.foes = this.foes.filter((foe) => foe !== dead);
        playSound('pop');
        this.reward(dead.enemy.xp);
      },
    };
    this.foes = DUNE_ENEMIES.map((spot) =>
      spot.enemy === 'escorpiao'
        ? new Escorpiao(this, spot, world)
        : new Rodamoinho(this, spot, world),
    );
  }

  /** Grãos no ar e o brilho do calor. */
  private createAir(): void {
    const grains: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig = {
      x: { min: -40, max: DUNES.width },
      y: { min: 0, max: DUNES.height },
      speedX: { min: 14, max: 40 },
      speedY: { min: -4, max: 8 },
      lifespan: { min: 2400, max: 4600 },
      alpha: { values: [0, 0.9, 0.9, 0] },
      scale: { min: 1, max: 2 },
      tint: SAND_COLORS,
      frequency: 26,
      advance: 4600,
    };
    this.add.particles(0, 0, pixelTexture(this), grains).setDepth(this.front - 1);
  }
}
