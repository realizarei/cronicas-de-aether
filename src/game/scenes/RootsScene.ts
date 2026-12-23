import type * as Phaser from 'phaser';
import { guideInRoots } from '@/content/dialogues/chapterTwo';
import { rescueTalks } from '@/content/dialogues/roots';
import {
  ROOT_COCOONS,
  ROOT_ENEMIES,
  ROOT_GATES,
  ROOT_PROPS,
  ROOTS,
  type RootGate,
} from '@/content/maps/roots';
import { guards } from '@/content/npcs/guards';
import type { Point } from '@/core/movement/ellipse';
import { showNotice } from '@/shared/stores/noticeStore';
import { markInRoots, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import type { Foe } from '../entities/Foe';
import { Villager } from '../entities/Villager';
import {
  FUNGUS_LIGHTS,
  loadRootImages,
  rootArt,
  SAP_COLORS,
  SAP_LIGHT,
  SILK_COLORS,
  SOIL_COLORS,
} from '../roots/art';
import { Cravo } from '../roots/Cravo';
import { Espinheiro } from '../roots/Espinheiro';
import type { RootWorld } from '../roots/RootFoe';
import { SapBulb } from '../roots/SapBulb';
import { AdventureScene, type Arrival, type Interaction } from './AdventureScene';
import { isGateOpen, isRootsBlocked, resolveRootsCollision } from './rootsLayout';

const DAYLIGHT = 0xd6ee86;
const done = () => progressStore.getState().roots;

/** Cavernas debaixo de Raizalta: bulbos de seiva abrem as trancas e os guardas esperam nos casulos. */
export class RootsScene extends AdventureScene {
  protected readonly area = ROOTS;
  protected override readonly respawn = 'Roots';
  private foes: Foe[] = [];
  private bulbs: SapBulb[] = [];
  private readonly gates = new Map<string, Phaser.GameObjects.Image>();
  private heroGlow!: Phaser.GameObjects.Image;

  constructor() {
    super('Roots');
  }

  override preload(): void {
    super.preload();
    loadRootImages(this, [
      'ground',
      'bulb',
      'bulb-spent',
      'gate',
      'cocoon',
      'cocoon-open',
      ...ROOT_PROPS.map(({ kind }) => kind),
    ]);
    for (const id of ['cravo', 'espinheiro'])
      this.load.spritesheet(rootArt(id), `assets/roots/${id}.png`, {
        frameWidth: 48,
        frameHeight: 52,
      });
    for (const guard of guards) Villager.preload(this, guard);
  }

  protected spawnPoint(arrival: Arrival): Point {
    return arrival === 'returned' ? ROOTS.returnSpawn : ROOTS.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return resolveRootsCollision(point, done());
  }

  protected blocksShot(point: Point): boolean {
    return isRootsBlocked(point, done());
  }

  protected targets(): readonly Target[] {
    return [...this.foes, ...this.bulbs];
  }

  protected buildWorld(): void {
    this.add.image(0, 0, rootArt('ground')).setOrigin(0);
    for (const { kind, x, y } of ROOT_PROPS) {
      this.add.image(x, y, rootArt(kind)).setOrigin(0.5, 1).setDepth(y);
      const light = FUNGUS_LIGHTS[kind];
      if (light)
        addGlow(this, x, y - light.up, {
          radius: light.radius,
          alpha: 0.5,
          depth: y + 1,
          color: light.color,
        });
    }
    this.gates.clear();
    this.bulbs = [];
    for (const gate of ROOT_GATES) this.addGate(gate);
    this.interactions = [
      {
        x: ROOTS.wayUp.x,
        y: ROOTS.wayUp.y + 8,
        label: 'Subir para Raizalta',
        run: async () => this.leaveTo('Raizalta', 'returned'),
      },
      ...ROOT_COCOONS.map((spot) => this.addCocoon(spot)),
    ];
    this.addFoes();
    this.createAir();
    if (!done().length) this.time.delayedCall(2000, () => this.bark(guideInRoots.enter));
  }

  protected tick(deltaMs: number): void {
    for (const foe of this.foes) foe.update(deltaMs);
    this.heroGlow.setPosition(this.hero.x, this.hero.y - 12);
    if (this.hero.y > ROOTS.exitY) this.leaveTo('Theater');
  }

  private addFoes(): void {
    this.foes = [];
    const world: RootWorld = {
      hero: this.controller,
      shots: this.shots,
      resolve: (point) => resolveRootsCollision(point, done()),
      onDeath: (dead) => {
        this.foes = this.foes.filter((foe) => foe !== dead);
        this.reward(dead.enemy.xp);
        this.companion?.countKill();
      },
    };
    for (const spot of ROOT_ENEMIES)
      this.foes.push(
        spot.enemy === 'cravo' ? new Cravo(this, spot, world) : new Espinheiro(this, spot, world),
      );
  }

  private addGate(gate: RootGate): void {
    if (!isGateOpen(gate, done()))
      this.gates.set(
        gate.id,
        this.add.image(gate.x, gate.y, rootArt('gate')).setOrigin(0.5, 1).setDepth(gate.y),
      );
    for (const bulb of gate.bulbs)
      this.bulbs.push(
        new SapBulb(this, bulb, done().includes(bulb.id), () => void this.feed(gate, bulb.id)),
      );
  }

  /** A seiva chegou à tranca. Com todos os bulbos estourados, as raízes se recolhem. */
  private async feed(gate: RootGate, bulbId: string): Promise<void> {
    markInRoots(bulbId);
    const image = this.gates.get(gate.id);
    if (!image) return;
    const { x, y } = gate;
    addPulse(this, x, y - 34, { radius: 90, depth: this.front, color: SAP_LIGHT });
    if (!isGateOpen(gate, done())) {
      showNotice('As raízes afrouxaram', 'Falta estourar mais um bulbo de seiva.');
      return;
    }
    this.gates.delete(gate.id);
    // No meio de uma conversa, a tranca só se abre, sem roubar a câmera.
    const watch = sessionStore.getState().phase === 'playing' && this.controller.alive;
    if (watch) {
      sessionStore.setState({ phase: 'cutscene' });
      this.focus = { x, y: y - 20 };
      await this.wait(700);
    }
    this.cameras.main.shake(800, 0.004);
    playSparks(this, { x, y: y - 30 }, [...SAP_COLORS, ...SOIL_COLORS], 40, this.front);
    this.tweens.add({
      targets: image,
      scaleY: 0,
      scaleX: 1.15,
      duration: 800,
      ease: 'Back.easeIn',
    });
    await this.wait(1000);
    image.destroy();
    if (!watch) return;
    this.focus = undefined;
    await this.wait(300);
    sessionStore.setState({ phase: 'playing' });
  }

  private addCocoon({ guard: id, x, y }: (typeof ROOT_COCOONS)[number]): Interaction {
    const guard = guards.find((other) => other.id === id);
    if (!guard) throw new Error(`Guarda desconhecido: ${id}`);
    const isFree = done().includes(id);
    const image = this.add
      .image(x, y, rootArt(isFree ? 'cocoon-open' : 'cocoon'))
      .setOrigin(0.5, 1)
      .setDepth(y);
    if (!isFree)
      this.tweens.add({
        targets: image,
        angle: { from: -1.5, to: 1.5 },
        duration: 1300 + (x % 5) * 90,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    return {
      x,
      y: y + 8,
      label: 'Rasgar o casulo',
      isActive: () => !done().includes(id),
      run: async () => {
        sessionStore.setState({ phase: 'cutscene' });
        this.hero.face('up');
        this.tweens.killTweensOf(image);
        this.tweens.add({
          targets: image,
          angle: { from: -6, to: 6 },
          duration: 70,
          yoyo: true,
          repeat: 5,
        });
        playSparks(this, { x, y: y - 30 }, SILK_COLORS, 14, this.front);
        await this.wait(850);
        image.setAngle(0).setTexture(rootArt('cocoon-open'));
        playSparks(this, { x, y: y - 30 }, SILK_COLORS, 40, this.front);
        const villager = new Villager(this, { ...guard, x: x + 26, y: y + 14 });
        villager.lookAt(this.hero);
        await this.wait(500);
        await this.talk(guard.name, rescueTalks[guard.id]);
        markInRoots(guard.id);
        const freed = guards.filter((other) => done().includes(other.id)).length;
        if (freed === 1) this.bark(guideInRoots.firstGuard);
        if (freed === ROOT_COCOONS.length) this.bark(guideInRoots.lastGuard);
      },
    };
  }

  private createAir(): void {
    this.heroGlow = addGlow(this, this.hero.x, this.hero.y, {
      radius: 90,
      alpha: 0.22,
      depth: 3,
      color: 0xffe0b0,
    });
    const { x, y } = ROOTS.wayUp;
    addGlow(this, x, y - 70, { radius: 80, alpha: 0.5, depth: y + 1, color: DAYLIGHT });
    // Esporos subindo e terra caindo do teto.
    const everywhere = {
      x: { min: 0, max: ROOTS.width },
      y: { min: 0, max: ROOTS.height },
      lifespan: { min: 2800, max: 5200 },
    };
    this.add
      .particles(0, 0, pixelTexture(this), {
        ...everywhere,
        speedY: { min: -14, max: -4 },
        speedX: { min: -6, max: 6 },
        alpha: { values: [0, 1, 0.3, 1, 0] },
        scale: { min: 1, max: 2 },
        tint: [0x4fe3dc, 0xee6fc8, 0xffb03d],
        blendMode: 'ADD',
        frequency: 40,
        advance: 5200,
      })
      .setDepth(this.front);
    this.add
      .particles(0, 0, pixelTexture(this), {
        ...everywhere,
        speedY: { min: 30, max: 60 },
        alpha: { start: 0.7, end: 0 },
        tint: SOIL_COLORS,
        frequency: 190,
        advance: 5000,
      })
      .setDepth(this.front);
  }
}
