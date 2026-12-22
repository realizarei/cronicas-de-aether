import { azharLabels } from '@/content/dialogues/azhar';
import { azharLines, caravanLabels, jasmimTalks, runLines } from '@/content/dialogues/caravan';
import { CARAVAN, CARAVAN_PROPS } from '@/content/maps/caravan';
import { caravanNpcs } from '@/content/npcs/caravan';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { isAzharCalm, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { caravanArt, DUST_COLORS } from '../caravan/art';
import { MelonRun } from '../caravan/MelonRun';
import { Turtle } from '../caravan/Turtle';
import { playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { Villager } from '../entities/Villager';
import { AdventureScene, type Arrival } from './AdventureScene';
import { resolveCaravanCollision } from './caravanLayout';

const STROLL = 42;
const RUN_XP = 200;
/** Onde a câmera olha enquanto se guia a cabeça. */
const RUN_VIEW: Point = { x: CARAVAN.neck.x, y: 846 };
const GIANT = { x: 500, from: 1640, to: 1250 };
const LOOKOUT = 1420;
const state = () => progressStore.getState().caravan;

/** Vila que anda pelo deserto nas costas da Vó Casca. */
export class CaravanScene extends AdventureScene {
  protected readonly area = CARAVAN;
  protected override readonly respawn = 'Caravan';
  private turtle!: Turtle;
  private run: MelonRun | undefined;

  constructor() {
    super('Caravan');
  }

  override preload(): void {
    super.preload();
    const kinds = [
      'sand',
      'shell',
      'leg',
      'fruit',
      'thorns',
      'azhar',
      'azhar-awake',
      ...CARAVAN_PROPS.map(({ kind }) => kind),
    ];
    for (const kind of new Set(kinds))
      this.load.image(caravanArt(kind), `assets/caravan/${kind}.png`);
    this.load.spritesheet(caravanArt('head'), 'assets/caravan/head.png', {
      frameWidth: 176,
      frameHeight: 232,
    });
    for (const npc of caravanNpcs) Villager.preload(this, npc);
  }

  protected spawnPoint(_arrival: Arrival): Point {
    return CARAVAN.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return resolveCaravanCollision(point);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    heroVitals.restore();
    this.run = undefined;
    if (state() === 'unseen') progressStore.setState({ caravan: 'arrived' });
    this.turtle = new Turtle(this);
    this.turtle.speed = state() === 'arrived' || isAzharCalm() ? STROLL : 0;
    this.turtle.hide(state() === 'asked');
    for (const { kind, x, y } of CARAVAN_PROPS) {
      this.add.image(x, y, caravanArt(kind)).setOrigin(0.5, 1).setDepth(y);
      if (kind === 'fire') this.addFire(x, y);
    }
    this.interactions = [
      ...caravanNpcs.map((npc) =>
        this.addVillager(npc, npc.id === 'jasmim' ? () => this.talkToJasmim() : undefined),
      ),
      {
        x: CARAVAN.ladder.x,
        y: CARAVAN.ladder.y + 14,
        label: caravanLabels.descend,
        run: async () => this.leaveTo('Oasis', 'slid'),
      },
      {
        ...CARAVAN.seat,
        label: caravanLabels.guide,
        isActive: () => state() === 'asked',
        run: () => this.guide(),
      },
      {
        ...CARAVAN.seat,
        label: azharLabels.go,
        isActive: () => state() === 'finished' && !isAzharCalm(),
        run: async () => this.leaveTo('Azhar'),
      },
    ];
    this.createAir();
  }

  protected tick(deltaMs: number): void {
    this.turtle.update(deltaMs);
  }

  protected override settle(deltaMs: number): void {
    // Um quadro longo, ao voltar para a aba, faria as coisas pularem a cabeça.
    const step = Math.min(deltaMs, 50);
    this.run?.update(step);
    this.turtle?.update(step);
  }

  private async talkToJasmim(): Promise<void> {
    const now = state();
    if (isAzharCalm()) return this.talk('Jasmim', jasmimTalks.calm);
    if (now === 'finished') return this.talk('Jasmim', jasmimTalks.finished);
    if (now === 'asked') return this.talk('Jasmim', jasmimTalks.asked);
    await this.say('Jasmim', jasmimTalks.arrived);
    await this.frighten();
    await this.talk('Jasmim', jasmimTalks.scared);
    progressStore.setState({ caravan: 'asked' });
    return undefined;
  }

  /** O chão treme, e a Vó se esconde no casco. */
  private async frighten(): Promise<void> {
    playSound('stomp');
    this.cameras.main.shake(1500, 0.009);
    this.focus = { x: CARAVAN.neck.x, y: 800 };
    await this.wait(700);
    this.turtle.speed = 0;
    this.turtle.feel('hurt', 1600);
    this.turtle.hide(true);
    playSparks(this, { x: CARAVAN.neck.x, y: 850 }, DUST_COLORS, 30, this.front);
    await this.wait(1500);
    this.focus = undefined;
    await this.wait(500);
  }

  private async guide(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    const { x, y } = CARAVAN.seat;
    await this.hero.walkTo(x, y);
    this.focus = RUN_VIEW;
    this.turtle.hide(false);
    playSound('shimmer');
    showNotice(runLines.tip.title, runLines.tip.text);
    await this.wait(1500);
    await new Promise<void>((resolve) => {
      this.run = new MelonRun(this, this.turtle, this.front, resolve);
    });
    this.run = undefined;
    await this.wait(500);
    await this.meetGiant();
  }

  /** A tartaruga para diante do rosto de Azhar, e um olho se abre. */
  private async meetGiant(): Promise<void> {
    const camera = this.cameras.main;
    this.turtle.speed = STROLL * 1.6;
    this.turtle.feel('blink', 900);
    camera.setBounds(0, 0, CARAVAN.width, LOOKOUT);
    const giant = this.add.image(GIANT.x, GIANT.from, caravanArt('azhar')).setDepth(0.15);
    this.focus = { x: GIANT.x, y: 900 };
    const slow = { speed: this.turtle.speed };
    await new Promise<void>((resolve) => {
      this.tweens.add({
        targets: giant,
        y: GIANT.to,
        duration: 5200,
        ease: 'Sine.easeOut',
        onComplete: () => resolve(),
      });
      this.tweens.add({
        targets: slow,
        speed: 0,
        duration: 5200,
        ease: 'Sine.easeIn',
        onUpdate: () => {
          this.turtle.speed = slow.speed;
        },
      });
    });
    this.turtle.speed = 0;
    await this.say('Jasmim', azharLines.arrive);
    this.focus = { x: GIANT.x, y: GIANT.to - 10 };
    await this.wait(1900);
    await this.say('Velho Omar', azharLines.omar);
    await this.wait(700);
    camera.shake(1700, 0.008);
    playSound('gate');
    playSparks(this, { x: GIANT.x, y: GIANT.to - 90 }, DUST_COLORS, 60, this.front);
    await this.wait(1300);
    giant.setTexture(caravanArt('azhar-awake'));
    const eyes = [-112, 112].map((side) =>
      addGlow(this, GIANT.x + side, GIANT.to - 2, {
        radius: 90,
        alpha: 0.7,
        depth: this.front,
        color: 0xffc861,
      }),
    );
    playSound('heart');
    await this.wait(1100);
    await this.say('???', azharLines.awake);
    await this.wait(900);
    giant.setTexture(caravanArt('azhar'));
    for (const eye of eyes) eye.destroy();
    await this.wait(700);
    this.focus = { x: CARAVAN.seat.x, y: CARAVAN.seat.y - 20 };
    await this.wait(2200);
    await this.say('Jasmim', azharLines.after);
    this.focus = undefined;
    await this.wait(500);
    camera.setBounds(0, 0, CARAVAN.width, CARAVAN.height);
    progressStore.setState({ caravan: 'finished' });
    await this.glimpse('turtle');
    this.reward(RUN_XP);
    showNotice('Azhar abriu os olhos', 'Quando estiver pronto, desça pela almofada da frente.');
  }

  private async say(speaker: string, lines: readonly string[]): Promise<void> {
    await this.talk(speaker, lines);
    sessionStore.setState({ phase: 'cutscene' });
  }

  private addFire(x: number, y: number): void {
    const glow = addGlow(this, x, y - 20, {
      radius: 62,
      alpha: 0.4,
      depth: y + 1,
      color: 0xffb060,
    });
    this.tweens.add({ targets: glow, alpha: 0.6, duration: 260, yoyo: true, repeat: -1 });
    this.add
      .particles(x, y - 20, pixelTexture(this), {
        x: { min: -7, max: 7 },
        speedY: { min: -30, max: -14 },
        lifespan: { min: 500, max: 1100 },
        alpha: { start: 1, end: 0 },
        scale: { start: 2, end: 1 },
        tint: [0xfffbd0, 0xffe07a, 0xffab45],
        frequency: 90,
      })
      .setDepth(y + 1);
  }

  /** Pétalas da árvore, levadas pelo vento. */
  private createAir(): void {
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: CARAVAN.tree.x - 90, max: CARAVAN.tree.x + 90 },
        y: { min: CARAVAN.tree.y - 160, max: CARAVAN.tree.y - 60 },
        speedX: { min: 10, max: 34 },
        speedY: { min: 6, max: 20 },
        lifespan: { min: 3500, max: 7000 },
        alpha: { values: [0, 1, 1, 0] },
        scale: { min: 1, max: 2 },
        tint: [0xffc9dc, 0xf58fb4, 0xfff4f8],
        frequency: 120,
        advance: 7000,
      })
      .setDepth(this.front);
  }
}
