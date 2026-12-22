import type * as Phaser from 'phaser';
import { LULLABY } from '@/content/dialogues/cantiga';
import { motherLines } from '@/content/dialogues/heartwood';
import { MOTHER, STAR_GIFT } from '@/content/heartwood';
import { CHOIR, CHOIR_TRUNKS, HEARTWOOD, TRUNK_PADS } from '@/content/maps/heartwood';
import { cantigaNpcs } from '@/content/npcs/cantiga';
import { raizaltaNpcs } from '@/content/npcs/raizalta';
import { keepInside, type Point } from '@/core/movement/ellipse';
import { bossStore } from '@/shared/stores/bossStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { playerStore } from '@/shared/stores/playerStore';
import { isMotherLulled, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { AETHER, addGlow, addPulse, GOLD } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { BouncePad } from '../entities/BouncePad';
import { Villager } from '../entities/Villager';
import { Lullaby } from '../heartwood/Lullaby';
import { EMBERS, type Grove, type GroveAct, heartArt, onFloor } from '../heartwood/stage';
import { TREE_MOODS, Tree } from '../heartwood/Tree';
import { Trunks } from '../heartwood/Trunks';
import { Wrath } from '../heartwood/Wrath';
import { AdventureScene } from './AdventureScene';

const PAD = 'raizalta-pad';
const STAR = 'king-star-piece';
const PAD_REACH = 13;
const MIDDLE = 1;
const CHOIR_RISE = 190;

/** A luta contra a árvore-mãe: fúria até os troncos afundarem, e depois uma canção de ninar. */
export class HeartwoodScene extends AdventureScene {
  protected readonly area = HEARTWOOD;
  protected override readonly respawn = 'Heartwood';
  private act: GroveAct | undefined;
  private grove!: Grove;
  private tree!: Tree;
  private trunks!: Trunks;
  private pads: { pad: BouncePad; plan: (typeof TRUNK_PADS)[number] }[] = [];
  private trunk = MIDDLE;
  private fighting = false;
  /** Quem subiu para cantar. */
  private choir: Villager[] = [];
  private embers: Phaser.GameObjects.Particles.ParticleEmitter | undefined;

  constructor() {
    super('Heartwood');
  }

  override preload(): void {
    super.preload();
    const names = ['ground', 'trunk-side', 'trunk-middle', 'trunk-choir', 'branch', 'thirst'];
    const scenery = ['thicket', 'crown-rage', 'crown-calm'];
    const faces = TREE_MOODS.map((mood) => `tree-${mood}`);
    for (const name of [...names, ...scenery, ...faces])
      this.load.image(heartArt(name), `assets/heartwood/${name}.png`);
    this.load.image(PAD, 'assets/raizalta/pad.png');
    this.load.image(STAR, 'assets/king/star-piece.png');
    for (const { id } of CHOIR) Villager.preload(this, singerOf(id));
  }

  protected spawnPoint(): Point {
    return HEARTWOOD.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return keepInside(point, onFloor(this.trunk));
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return this.act?.targets() ?? [];
  }

  protected buildWorld(): void {
    this.act = undefined;
    this.fighting = false;
    this.trunk = MIDDLE;
    this.embers = undefined;
    this.choir = [];
    bossStore.setState({ name: null, intro: null });
    this.events.once('shutdown', () => bossStore.setState({ name: null, intro: null }));
    this.add.image(0, 0, heartArt('ground')).setOrigin(0).setDepth(0);
    this.tree = new Tree(this, 'asleep');
    this.trunks = new Trunks(this);
    this.pads = TRUNK_PADS.map((plan) => ({
      plan,
      pad: new BouncePad(this, plan, PAD, PAD_REACH),
    }));
    this.grove = {
      scene: this,
      hero: this.hero,
      target: this.controller,
      shots: this.shots,
      tree: this.tree,
      trunks: this.trunks,
      heroTrunk: () => this.trunk,
      isVaulting: () => this.isVaulting,
      throwTo: (trunk) => this.jumpTo(trunk, onFloor(trunk)),
      wound: (damage, limit) => {
        const health = Math.max(limit, bossStore.getState().health - damage);
        bossStore.setState({ health });
        return health <= limit;
      },
    };
    this.createAir();
    this.interactions = [
      {
        ...HEARTWOOD.spawn,
        y: 420,
        label: 'Encostar na árvore-mãe',
        isActive: () => !this.fighting && !isMotherLulled(),
        run: () => this.begin(),
      },
      {
        x: HEARTWOOD.spawn.x,
        y: 500,
        label: 'Voltar para a cidade',
        isActive: () => !this.fighting,
        run: async () => this.leaveTo('Raizalta', 'returned'),
      },
    ];
  }

  protected tick(deltaMs: number): void {
    if (this.act) this.act.update(deltaMs);
    else this.tree.update(deltaMs);
    if (this.fighting) this.frame();
    if (this.isVaulting) return;
    for (const { pad, plan } of this.pads) {
      const open = this.trunks.isUp(plan.from) && this.trunks.isUp(plan.to);
      pad.image.setAlpha(open ? 1 : 0.35);
      if (plan.from !== this.trunk || !pad.steppedBy(this.hero) || !open) continue;
      pad.squash();
      this.jumpTo(plan.to, plan.landing);
      return;
    }
  }

  protected override settle(deltaMs: number): void {
    if (this.act) this.act.settle(deltaMs);
    else this.tree.update(deltaMs);
  }

  /** Mantém o rosto dela à vista enquanto acompanha o jogador. */
  private frame(): void {
    const { width } = HEARTWOOD;
    this.focus = {
      x: width / 2 + (this.hero.x - width / 2) * 0.72,
      y: (this.act instanceof Lullaby ? 378 : 352) + (Math.min(this.hero.y, 500) - 448) * 0.4,
    };
  }

  private jumpTo(trunk: number, at: Point): void {
    this.trunk = trunk;
    this.vault({ x: at.x, y: at.y }, () => {
      // O tronco afundou enquanto o jogador voava até ele.
      if (this.trunks.isUp(trunk)) return;
      const next = trunk === MIDDLE ? 0 : MIDDLE;
      this.jumpTo(next, onFloor(next));
    });
  }

  private async begin(): Promise<void> {
    const firstTime = progressStore.getState().mother !== 'met';
    const say = (lines: readonly string[]) => this.speak(MOTHER.name, lines);
    this.fighting = true;
    this.hero.face('up');
    if (firstTime) await this.speak('Você', motherLines.touch);
    sessionStore.setState({ phase: 'cutscene' });
    this.focus = { x: HEARTWOOD.face.x, y: HEARTWOOD.face.y + 50 };
    await this.wait(800);
    this.tree.feel('drowsy');
    this.cameras.main.shake(500, 0.003);
    await this.wait(firstTime ? 1000 : 400);
    this.tree.feel('awake');
    this.cameras.main.shake(300, 0.005);
    await say(firstTime ? motherLines.wake : motherLines.again);
    this.tree.feel('rage');
    this.lightEmbers();
    playSparks(this, { x: HEARTWOOD.face.x, y: HEARTWOOD.face.y + 80 }, EMBERS, 50, this.front);
    if (firstTime) bossStore.setState({ intro: { name: MOTHER.name, title: MOTHER.title } });
    this.cameras.main.shake(1500, 0.007);
    await this.wait(firstTime ? 2700 : 900);
    bossStore.setState({
      intro: null,
      name: MOTHER.name,
      health: MOTHER.health,
      maxHealth: MOTHER.health,
    });
    progressStore.setState({ mother: 'met' });
    this.act = new Wrath(this.grove, {
      onThirst: () => {
        this.cameras.main.shake(500, 0.006);
        showNotice('Flores da sede!', 'Elas devolvem vida à árvore. Destrua as três.');
      },
      onPain: () => void this.callChoir(),
    });
    sessionStore.setState({ phase: 'playing' });
  }

  /** Fala no meio de uma cena, sem devolver o controle ao jogador. */
  private async speak(speaker: string, lines: readonly string[]): Promise<void> {
    await this.talk(speaker, lines);
    sessionStore.setState({ phase: 'cutscene' });
  }

  private changeAct(): void {
    this.act?.destroy();
    this.act = undefined;
    this.shots.clear();
  }

  /** Bater só a mantém acordada. O povo sobe em troncos menores e começa a cantar. */
  private async callChoir(): Promise<void> {
    if (!this.controller.alive) return;
    sessionStore.setState({ phase: 'cutscene' });
    this.changeAct();
    this.focus = { x: HEARTWOOD.face.x, y: HEARTWOOD.face.y + 60 };
    this.cameras.main.shake(900, 0.01);
    await this.speak(MOTHER.name, motherLines.pain);
    this.tree.feel('sad');
    this.focus = { x: HEARTWOOD.face.x, y: 465 };
    await this.wait(500);
    await this.raiseChoir();
    await this.speak('Rainha Ysolde', motherLines.ysolde);
    await this.speak('Vovó Olma', motherLines.olma);
    this.tree.feel('rage');
    this.cameras.main.shake(400, 0.006);
    heroVitals.heal(heroVitals.stats.maxHealth * MOTHER.respite);
    bossStore.setState({ name: 'Sono da árvore-mãe', health: 0, maxHealth: 100 });
    this.act = new Lullaby(this.grove, () => void this.singLast());
    sessionStore.setState({ phase: 'playing' });
    showNotice('Cante com eles', 'Fique dentro da luz para o verso andar.');
  }

  private raiseChoir(): Promise<void> {
    const parts: Phaser.GameObjects.Components.Transform[] = [];
    for (const { x, y, ry } of CHOIR_TRUNKS)
      parts.push(
        this.add
          .image(x, y - ry - 6, heartArt('trunk-choir'))
          .setOrigin(0.5, 0)
          .setDepth(y - ry),
      );
    for (const { id, x, y } of CHOIR) {
      const singer = new Villager(this, { ...singerOf(id), x, y });
      singer.face('up');
      this.choir.push(singer);
      parts.push(singer);
      parts.push(addGlow(this, x, y - 14, { radius: 30, alpha: 0.4, depth: y + 1, color: GOLD }));
    }
    for (const part of parts) part.y += CHOIR_RISE;
    return new Promise((resolve) => {
      this.tweens.add({
        targets: parts,
        y: `-=${CHOIR_RISE}`,
        duration: 1300,
        ease: 'Back.easeOut',
        onComplete: () => resolve(),
      });
    });
  }

  /** O último verso é só do jogador, e ela reconhece a voz. */
  private async singLast(): Promise<void> {
    if (!this.controller.alive) return;
    sessionStore.setState({ phase: 'cutscene' });
    this.changeAct();
    this.embers?.stop();
    this.hero.setAlpha(1);
    this.hero.face('up');
    this.focus = { x: HEARTWOOD.face.x + (this.hero.x - HEARTWOOD.face.x) * 0.6, y: 370 };
    await this.wait(900);
    await this.speak('Silêncio', motherLines.silence);
    const hands = this.cupHands();
    await this.wait(1500);
    for (const radius of [60, 110, 180]) {
      addPulse(this, this.hero.x, this.hero.y - 14, { radius, depth: this.front, color: AETHER });
      await this.wait(240);
    }
    await this.speak(playerStore.getState().name ?? 'Você', [LULLABY.lost]);
    bossStore.setState({ health: 92 });
    await this.wait(800);
    this.focus = { x: HEARTWOOD.face.x, y: HEARTWOOD.face.y + 60 };
    this.tree.feel('awake');
    await this.wait(900);
    await this.speak(MOTHER.name, motherLines.known);
    this.tree.feel('drowsy');
    await this.wait(700);
    await this.speak(MOTHER.name, motherLines.sleep);
    this.tree.feel('asleep');
    bossStore.setState({ health: 100 });
    await this.wait(1200);
    bossStore.setState({ name: null });
    for (const hand of hands)
      this.tweens.add({
        targets: hand,
        y: hand.y - 400,
        duration: 2200,
        ease: 'Sine.easeIn',
        onComplete: () => hand.destroy(),
      });
    this.blossom();
    await this.wait(1600);
    await this.takeStar();
  }

  /** Os galhos descem devagar e, em vez de bater, abrigam o jogador. */
  private cupHands(): Phaser.GameObjects.Image[] {
    const { x, y } = this.hero;
    return [-1, 1].map((side) => {
      const hand = this.add
        .image(x + side * 34, y - 260, heartArt('branch'))
        .setOrigin(0.5, 1)
        .setFlipX(side > 0)
        .setAngle(side * -4)
        .setDepth(y + 1);
      this.tweens.add({ targets: hand, y: y + 10, duration: 1700, ease: 'Sine.easeOut' });
      return hand;
    });
  }

  private async takeStar(): Promise<void> {
    const from = { x: HEARTWOOD.face.x, y: HEARTWOOD.face.y + 84 };
    const star = this.add.image(from.x, from.y, STAR).setDepth(this.front).setScale(0);
    const glow = addGlow(this, from.x, from.y, { radius: 90, alpha: 0.8, depth: this.front });
    addPulse(this, from.x, from.y, { radius: 160, depth: this.front });
    this.tweens.add({ targets: star, scale: 1, duration: 900, ease: 'Back.easeOut' });
    await this.wait(1300);
    const above = { x: this.hero.x, y: this.hero.y - 48 };
    this.focus = { x: above.x, y: above.y + 10 };
    this.tweens.add({ targets: [star, glow], ...above, duration: 1500, ease: 'Sine.easeInOut' });
    this.hero.face('down');
    await this.wait(1700);
    await this.speak('Estrela Mãe', motherLines.star);
    this.tweens.add({ targets: star, y: this.hero.y - 8, scale: 0, duration: 500 });
    this.tweens.add({ targets: glow, alpha: 0, duration: 900 });
    await this.wait(500);
    this.cameras.main.flash(400, 166, 244, 238);
    for (const radius of [70, 130, 200])
      addPulse(this, this.hero.x, this.hero.y - 14, { radius, depth: this.front });
    // Por um instante, a sombra do jogador é maior do que devia.
    const shade = this.add
      .ellipse(this.hero.x, this.hero.y, 20, 8, 0x0d0a22, 0.75)
      .setDepth(this.hero.y - 1);
    this.tweens.add({
      targets: shade,
      scaleX: 7,
      scaleY: 6,
      duration: 700,
      yoyo: true,
      ease: 'Sine.easeInOut',
      onComplete: () => shade.destroy(),
    });
    await this.wait(1700);
    star.destroy();
    glow.destroy();
    // "Ainda sobra fome?" A pergunta da Estrela puxa a primeira lembrança.
    const helpers = ['tico', 'ysolde', 'olma'];
    // Quem vai acudir sai do coro.
    for (const singer of this.choir) if (helpers.includes(singer.npc.id)) singer.leave();
    await this.remember('hunger', helpers.map(singerOf));
    progressStore.setState({ mother: 'lulled' });
    this.focus = undefined;
    this.fighting = false;
    this.reward(MOTHER.xp);
    sessionStore.setState({ phase: 'playing' });
    await this.wait(2600);
    showNotice(STAR_GIFT.name, STAR_GIFT.description);
  }

  private createAir(): void {
    if (isMotherLulled()) this.blossom();
    addGlow(this, HEARTWOOD.width / 2, 440, {
      radius: 230,
      alpha: 0.2,
      depth: 0.6,
      color: 0xffd9a0,
    });
  }

  /** Fagulhas subindo enquanto ela está em brasa. */
  private lightEmbers(): void {
    this.embers = this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: 0, max: HEARTWOOD.width },
        y: { min: 260, max: HEARTWOOD.height },
        speedY: { min: -44, max: -16 },
        speedX: { min: -12, max: 12 },
        lifespan: { min: 1600, max: 3400 },
        alpha: { values: [0, 1, 0.6, 0] },
        scale: { min: 1, max: 2 },
        tint: EMBERS,
        blendMode: 'ADD',
        frequency: 26,
      })
      .setDepth(this.front);
  }

  /** Folhas douradas caindo devagar, com ela dormindo. */
  private blossom(): void {
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: 0, max: HEARTWOOD.width },
        y: { min: 90, max: HEARTWOOD.height },
        speedY: { min: 8, max: 20 },
        speedX: { min: -9, max: 9 },
        lifespan: { min: 4000, max: 7000 },
        alpha: { values: [0, 1, 1, 0] },
        scale: { min: 1, max: 2 },
        tint: [0xfff0a8, 0xf2bd4c, 0xa3d168],
        frequency: 45,
      })
      .setDepth(this.front);
  }
}

function singerOf(id: string) {
  const npc = [...raizaltaNpcs, ...cantigaNpcs].find((other) => other.id === id);
  if (!npc) throw new Error(`Falta quem canta: ${id}`);
  return npc;
}
