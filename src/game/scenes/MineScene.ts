import type * as Phaser from 'phaser';
import { dornaInMine, leverLines, mineObjects } from '@/content/dialogues/mine';
import {
  LEVER,
  MINE,
  MINE_ENEMIES,
  MINE_PROPS,
  MINE_VENTS,
  STOPS,
  type StopId,
  SWITCH,
} from '@/content/maps/mine';
import { mineDorna } from '@/content/npcs/mine';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { isRailSwitched, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import type { Foe } from '../entities/Foe';
import { Villager } from '../entities/Villager';
import {
  EMBER_LIGHT,
  FIRE_COLORS,
  IRON_COLORS,
  loadMineImages,
  MINE_LIGHTS,
  mineArt,
  ROCK_COLORS,
} from '../mine/art';
import { Cart } from '../mine/Cart';
import { Fires } from '../mine/Fires';
import { Heartbeat } from '../mine/Heartbeat';
import { Lampiao } from '../mine/Lampiao';
import { Marreta } from '../mine/Marreta';
import { AdventureScene, type Arrival, type Interaction } from './AdventureScene';
import { resolveMineCollision } from './mineLayout';

const MACHINE = { frameWidth: 48, frameHeight: 52 };

/** A mina debaixo de Âmbarra: o chão cospe fogo a cada batida, e um carrinho cruza o abismo. */
export class MineScene extends AdventureScene {
  protected readonly area = MINE;
  protected override readonly respawn = 'Mine';
  private foes: Foe[] = [];
  private fires!: Fires;
  private heart!: Heartbeat;
  private cart!: Cart;
  private start: StopId = 'mirante';

  constructor() {
    super('Mine');
  }

  override preload(): void {
    super.preload();
    loadMineImages(this, [
      'ground',
      'veins',
      'vent',
      'cart-back',
      'cart-front',
      'lever',
      'lever-on',
      ...MINE_PROPS.map(({ kind }) => kind),
    ]);
    for (const id of ['marreta', 'lampiao'])
      this.load.spritesheet(mineArt(id), `assets/mine/${id}.png`, MACHINE);
    Villager.preload(this, mineDorna);
  }

  protected spawnPoint(arrival: Arrival): Point {
    const fromBelow = arrival === 'returned';
    this.start = fromBelow ? 'fundo' : 'mirante';
    return fromBelow ? MINE.returnSpawn : MINE.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return resolveMineCollision(point, this.cart?.at);
  }

  /** Tiros passam por cima do abismo, mas param na pedra. */
  protected blocksShot(point: Point): boolean {
    if (point.y > MINE.pit.top && point.y < MINE.pit.bottom) return false;
    const { x, y } = resolveMineCollision(point);
    return Math.hypot(x - point.x, y - point.y) > 20;
  }

  protected targets(): readonly Target[] {
    return this.foes;
  }

  protected buildWorld(): void {
    this.add.image(0, 0, mineArt('ground')).setOrigin(0);
    const veins = this.add.image(0, 0, mineArt('veins')).setOrigin(0);
    this.fires = new Fires(this, this.controller);
    this.heart = new Heartbeat(this, veins, MINE_VENTS, this.fires);
    for (const { kind, x, y } of MINE_PROPS) {
      this.add.image(x, y, mineArt(kind)).setOrigin(0.5, 1).setDepth(y);
      const light = MINE_LIGHTS[kind];
      if (light)
        addGlow(this, x, y - light.up, {
          radius: light.radius,
          alpha: 0.42,
          depth: y + 1,
          color: EMBER_LIGHT,
        });
    }
    this.cart = new Cart(this, this.start);
    this.interactions = [
      {
        x: MINE.lift.x,
        y: MINE.lift.y + 14,
        label: mineObjects.up,
        run: async () => this.leaveTo('Ambarra', 'returned'),
      },
      this.addLever(),
      ...(Object.keys(STOPS) as StopId[]).flatMap((stop) => this.addStop(stop)),
    ];
    this.addDorna();
    this.addFoes();
    this.createAir();
  }

  protected tick(deltaMs: number): void {
    this.heart.update(deltaMs);
    this.fires.update(deltaMs);
    for (const foe of this.foes) foe.update(deltaMs);
    if (this.hero.y > MINE.exitY) this.leaveTo('Forge');
  }

  protected override settle(deltaMs: number): void {
    this.heart?.settle(deltaMs);
  }

  /** Dorna espera no alto, até criar coragem de descer. */
  private addDorna(): void {
    const talk = () => {
      const { mine } = progressStore.getState();
      if (mine === 'sealed' || mine === 'open') return dornaInMine.open;
      return mine === 'switched' ? dornaInMine.switched : undefined;
    };
    if (!talk()) return;
    this.interactions.push(
      this.addVillager(mineDorna, () => this.talk(mineDorna.name, talk() ?? [])),
    );
  }

  private addLever(): Interaction {
    const image = this.add
      .image(LEVER.x, LEVER.y, mineArt(isRailSwitched() ? 'lever-on' : 'lever'))
      .setOrigin(0.5, 1)
      .setDepth(LEVER.y);
    return {
      x: LEVER.x,
      y: LEVER.y + 10,
      label: mineObjects.lever,
      isActive: () => !isRailSwitched(),
      run: () => this.pull(image),
    };
  }

  private async pull(image: Phaser.GameObjects.Image): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    this.hero.face('up');
    image.setTexture(mineArt('lever-on'));
    playSound('rail');
    playSparks(this, { x: LEVER.x, y: LEVER.y - 20 }, IRON_COLORS, 12, this.front);
    await this.wait(500);
    this.focus = SWITCH;
    await this.wait(1100);
    playSound('stomp');
    this.cameras.main.shake(260, 0.005);
    playSparks(this, SWITCH, FIRE_COLORS, 26, this.front);
    addPulse(this, SWITCH.x, SWITCH.y, { radius: 80, depth: this.front, color: EMBER_LIGHT });
    await this.wait(900);
    this.focus = undefined;
    progressStore.setState({ mine: 'switched' });
    await this.talk('', leverLines.stuck);
    showNotice('Os trilhos mudaram', 'Do mirante, o carrinho agora desce até o fundo.');
  }

  private addStop(stop: StopId): Interaction[] {
    const { cart, off } = STOPS[stop];
    const spot = { x: (cart.x + off.x) / 2, y: (cart.y + off.y) / 2 };
    return [
      {
        ...spot,
        label: mineObjects.ride,
        isActive: () => this.cart.stop === stop,
        run: () => this.ride(this.nextStop(stop)),
      },
      {
        ...spot,
        label: mineObjects.call,
        isActive: () => this.cart.stop !== stop,
        run: async () => {
          sessionStore.setState({ phase: 'cutscene' });
          if (this.cart.stop !== 'mirante') await this.cart.travel('mirante');
          if (stop !== 'mirante') await this.cart.travel(stop);
          sessionStore.setState({ phase: 'playing' });
        },
      },
    ];
  }

  private nextStop(stop: StopId): StopId {
    if (stop !== 'mirante') return 'mirante';
    return isRailSwitched() ? 'fundo' : 'ilha';
  }

  private async ride(to: StopId): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    this.shots.clear();
    this.fires.clear();
    const { cart } = STOPS[this.cart.stop];
    await this.hop({ x: cart.x, y: cart.y - 9 });
    await this.cart.travel(to, this.hero);
    this.cameras.main.shake(160, 0.004);
    playSound('stomp');
    await this.hop(STOPS[to].off);
    playSparks(this, this.hero, ROCK_COLORS, 6, this.hero.y + 1);
    sessionStore.setState({ phase: 'playing' });
  }

  /** Pulinho para dentro ou para fora do carrinho. */
  private hop({ x, y }: Point): Promise<void> {
    const from = { x: this.hero.x, y: this.hero.y };
    playSound('roll');
    return new Promise((resolve) => {
      this.tweens.addCounter({
        from: 0,
        to: 1,
        duration: 300,
        onUpdate: (tween) => {
          const k = tween.getValue() ?? 1;
          this.hero.setPosition(
            from.x + (x - from.x) * k,
            from.y + (y - from.y) * k - Math.sin(k * Math.PI) * 16,
          );
        },
        onComplete: () => resolve(),
      });
    });
  }

  private addFoes(): void {
    const world = {
      hero: this.controller,
      shots: this.shots,
      resolve: (point: Point) => resolveMineCollision(point),
      onDeath: (dead: Foe) => {
        this.foes = this.foes.filter((foe) => foe !== dead);
        this.reward(dead.enemy.xp);
      },
    };
    this.foes = MINE_ENEMIES.map((spot) =>
      spot.enemy === 'marreta'
        ? new Marreta(this, spot, world)
        : new Lampiao(this, spot, world, this.fires),
    );
  }

  /** Fagulhas subindo do abismo e pó caindo do teto. */
  private createAir(): void {
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: 0, max: MINE.width },
        y: { min: MINE.pit.top + 60, max: MINE.pit.bottom },
        speedY: { min: -46, max: -14 },
        speedX: { min: -8, max: 8 },
        lifespan: { min: 1800, max: 4200 },
        alpha: { start: 0.9, end: 0 },
        scale: { min: 1, max: 2 },
        tint: FIRE_COLORS,
        blendMode: 'ADD',
        frequency: 34,
        advance: 4000,
      })
      .setDepth(this.front);
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: 0, max: MINE.width },
        y: { min: 0, max: MINE.height },
        speedY: { min: 14, max: 34 },
        lifespan: { min: 2400, max: 4800 },
        alpha: { values: [0, 0.6, 0] },
        tint: ROCK_COLORS,
        frequency: 70,
        advance: 4800,
      })
      .setDepth(this.front);
  }
}
