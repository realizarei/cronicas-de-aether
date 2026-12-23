import type * as Phaser from 'phaser';
import { LULLABY } from '@/content/dialogues/cantiga';
import { HERO } from '@/content/dialogues/chapterOne';
import { insomnia } from '@/content/dialogues/chapterTwo';
import { motherLines } from '@/content/dialogues/heartwood';
import { MOTHER, STAR_GIFT } from '@/content/heartwood';
import { CHOIR, CHOIR_TRUNKS, HEARTWOOD, TRUNK_PADS } from '@/content/maps/heartwood';
import { cantigaNpcs } from '@/content/npcs/cantiga';
import { guards } from '@/content/npcs/guards';
import { raizaltaNpcs } from '@/content/npcs/raizalta';
import { DARA_BRUISED } from '@/content/puppeteer';
import type { SongId } from '@/content/songs';
import { keepInside, type Point } from '@/core/movement/ellipse';
import { setBossSong, setHeat, setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { isMotherLulled, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { AETHER, addGlow, addPulse, GOLD } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { BouncePad } from '../entities/BouncePad';
import { Villager } from '../entities/Villager';
import { Hearts } from '../heartwood/Hearts';
import { Keepers } from '../heartwood/Keepers';
import { Lullaby } from '../heartwood/Lullaby';
import { EMBERS, type Grove, type GroveAct, heartArt, onFloor } from '../heartwood/stage';
import { TREE_MOODS, Tree } from '../heartwood/Tree';
import { Trunks } from '../heartwood/Trunks';
import { AdventureScene } from './AdventureScene';

const PAD = 'raizalta-pad';
const STAR = 'king-star-piece';
const PAD_REACH = 13;
const MIDDLE = 1;
const CHOIR_RISE = 190;

/** Quem cai na luta volta da parte em que estava. Some ao fechar o jogo. */
let reached: 'hearts' | 'turn' | 'choir' = 'hearts';

/** A Dara que apanhou demais não desce para ajudar. */
const helpers = () => {
  const { roots } = progressStore.getState();
  return guards.filter(
    ({ id }) => roots.includes(id) && !(id === 'dara' && roots.includes(DARA_BRUISED)),
  );
};

/** A luta contra a árvore-mãe. Ninguém vence: o que se faz é cantar até ela dormir. */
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
  private keepers: Keepers | undefined;
  /** Só falta o último verso, e a tecla aparece sem explicação. */
  private isLastVerse = false;
  private isHushed = false;
  private embers: Phaser.GameObjects.Particles.ParticleEmitter | undefined;

  constructor() {
    super('Heartwood');
  }

  override preload(): void {
    super.preload();
    const names = [
      'ground',
      'trunk-side',
      'trunk-middle',
      'trunk-choir',
      'branch',
      'heart',
      'heart-asleep',
    ];
    const scenery = ['thicket', 'crown-rage', 'crown-calm'];
    const faces = TREE_MOODS.map((mood) => `tree-${mood}`);
    for (const name of [...names, ...scenery, ...faces])
      this.load.image(heartArt(name), `assets/heartwood/${name}.png`);
    this.load.image(PAD, 'assets/raizalta/pad.png');
    this.load.image(STAR, 'assets/king/star-piece.png');
    for (const { id } of CHOIR) Villager.preload(this, singerOf(id));
    for (const npc of [...guards, singerOf('toren')]) Villager.preload(this, npc);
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
    this.keepers = undefined;
    this.isLastVerse = false;
    this.isHushed = false;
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
    const { hero } = this;
    this.interactions = [
      {
        get x() {
          return hero.x;
        },
        get y() {
          return hero.y;
        },
        label: '♪',
        isActive: () => this.isLastVerse,
        run: () => this.singLast(),
      },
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
      y: (this.choir.length ? 378 : 338) + (Math.min(this.hero.y, 500) - 448) * 0.4,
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

  protected override get song(): SongId | undefined {
    return this.isHushed ? undefined : super.song;
  }

  private async begin(): Promise<void> {
    const firstTime = progressStore.getState().mother !== 'met';
    this.fighting = true;
    this.hero.face('up');
    if (firstTime) await this.tell(insomnia.touch);
    sessionStore.setState({ phase: 'cutscene' });
    this.focus = { x: HEARTWOOD.face.x, y: HEARTWOOD.face.y + 50 };
    await this.wait(800);
    this.tree.feel('drowsy');
    this.cameras.main.shake(500, 0.003);
    await this.wait(firstTime ? 1000 : 400);
    this.tree.feel('awake');
    this.cameras.main.shake(300, 0.005);
    await this.tell(firstTime ? insomnia.wake : insomnia.again);
    this.tree.feel('rage');
    this.lightEmbers();
    playSparks(this, { x: HEARTWOOD.face.x, y: HEARTWOOD.face.y + 80 }, EMBERS, 50, this.front);
    if (firstTime) bossStore.setState({ intro: { name: MOTHER.name, title: MOTHER.title } });
    this.cameras.main.shake(1500, 0.007);
    await this.wait(firstTime ? 2700 : 900);
    bossStore.setState({ intro: null });
    if (firstTime) await this.tell(insomnia.rules);
    progressStore.setState({ mother: 'met' });
    if (reached === 'hearts') this.startHearts();
    else if (reached === 'turn') await this.turnOver(false);
    else await this.callChoir(false);
  }

  /** Fala no meio de uma cena, sem devolver o controle ao jogador. */
  private async speak(speaker: string, lines: readonly string[]): Promise<void> {
    await this.talk(speaker, lines);
    sessionStore.setState({ phase: 'cutscene' });
  }

  private setSleep(health: number): void {
    bossStore.setState({ name: MOTHER.sleep, health, maxHealth: 100 });
  }

  private startHearts(): void {
    this.setSleep(0);
    this.act = new Hearts(this.grove, {
      onHeart: (asleep) => {
        const text = insomnia.hearts[asleep - 1];
        if (text) this.bark([{ speaker: '@guia', text }]);
      },
      onDone: () => void this.turnOver(true),
    });
    sessionStore.setState({ phase: 'playing' });
    showNotice('Faça ela dormir', 'Fique parado perto de cada coração para cantar.');
  }

  private changeAct(): void {
    this.act?.destroy();
    this.act = undefined;
    this.shots.clear();
  }

  /** Para a luta entre uma parte e outra. Falso se o jogador já caiu. */
  private pauseFight(): boolean {
    if (!this.controller.alive) return false;
    sessionStore.setState({ phase: 'cutscene' });
    this.changeAct();
    this.barks.hush();
    this.hero.setAlpha(1);
    this.trunk = MIDDLE;
    return true;
  }

  /** Ela acorda de vez, e a sala inteira vira. O que era chão agora é teto. */
  private async turnOver(isLive: boolean): Promise<void> {
    if (isLive && !this.pauseFight()) return;
    reached = 'turn';
    sessionStore.setState({ phase: 'cutscene' });
    this.focus = { x: HEARTWOOD.face.x, y: HEARTWOOD.face.y + 60 };
    this.setSleep(MOTHER.steps.hearts);
    this.tree.feel('awake');
    await this.wait(900);
    this.cameras.main.shake(900, 0.011);
    this.tree.feel('rage');
    if (isLive) await this.tell(insomnia.turn);
    await this.spin(true);
    const saved = helpers();
    this.keepers = new Keepers(this, [singerOf('toren'), ...saved]);
    this.focus = { x: HEARTWOOD.face.x, y: 440 };
    await this.wait(1500);
    await this.tell(saved.length ? insomnia.guards : insomnia.noGuards);
    heroVitals.heal(heroVitals.stats.maxHealth * MOTHER.respite);
    setHeat(1);
    this.act = new Lullaby(
      this.grove,
      {
        verse: 'joca',
        from: MOTHER.steps.hearts,
        to: MOTHER.steps.turn,
        route: [1, 0, 1, 2],
        stayMs: 5200,
        // Quem não foi salvo faz falta: cada mão que ninguém segura cai no jogador.
        hands: saved.length >= 4 ? 1 : saved.length >= 2 ? 2 : 3,
        attackMs: 1900,
        sweepEvery: 3,
      },
      () => void this.callChoir(true),
    );
    sessionStore.setState({ phase: 'playing' });
    showNotice('A luz se move', 'Fique dentro dela para o verso andar.');
  }

  /** A sala dá uma volta inteira, e no meio dela o mundo já está do outro jeito. */
  private async spin(isOver: boolean): Promise<void> {
    const camera = this.cameras.main;
    const { hero } = this;
    playSound('stomp');
    camera.shake(1700, 0.006);
    this.companion?.guide.setVisible(false);
    await new Promise<void>((resolve) => {
      let hasTurned = false;
      this.tweens.addCounter({
        from: 0,
        to: 1,
        duration: 1900,
        ease: 'Cubic.easeInOut',
        onUpdate: (tween) => {
          const t = tween.getValue() ?? 1;
          camera.setRotation(t * Math.PI * 2 * (isOver ? 1 : -1));
          camera.setZoom(1 + Math.sin(t * Math.PI) * 0.9);
          if (hasTurned || t < 0.5) return;
          hasTurned = true;
          camera.flash(260, 255, 200, 140);
          this.tree.overturn(isOver);
          hero.setPosition(HEARTWOOD.spawn.x, HEARTWOOD.spawn.y);
          for (const x of [130, 380, 630]) playSparks(this, { x, y: 440 }, EMBERS, 24, this.front);
        },
        onComplete: () => {
          camera.setRotation(0).setZoom(1);
          resolve();
        },
      });
    });
    this.companion?.comeBack(hero);
  }

  /** O povo inteiro desce para cantar. Cada voz é alguém que o jogador ajudou. */
  private async callChoir(isLive: boolean): Promise<void> {
    if (isLive && !this.pauseFight()) return;
    reached = 'choir';
    sessionStore.setState({ phase: 'cutscene' });
    this.setSleep(MOTHER.steps.turn);
    this.focus = { x: HEARTWOOD.face.x, y: 440 };
    this.tree.feel('sad');
    if (isLive) await this.spin(false);
    this.tree.feel('sad');
    this.keepers?.letGo();
    await this.wait(500);
    await this.raiseChoir();
    await this.tell(insomnia.choir);
    heroVitals.heal(heroVitals.stats.maxHealth * MOTHER.respite);
    setHeat(2);
    this.act = new Lullaby(
      this.grove,
      {
        verse: 'nere',
        from: MOTHER.steps.turn,
        to: MOTHER.steps.choir,
        route: [1, 1, 0, 1, 2],
        stayMs: 4200,
        hands: 1,
        attackMs: 2400,
        sweepEvery: 4,
      },
      () => void this.hushAll(),
    );
    sessionStore.setState({ phase: 'playing' });
  }

  /** Todos se calam. A tecla aparece, e ninguém explica nada. */
  private async hushAll(): Promise<void> {
    if (!this.pauseFight()) return;
    this.isHushed = true;
    setBossSong(undefined);
    setSceneSong(undefined);
    this.embers?.stop();
    this.tree.feel('drowsy');
    this.hero.face('up');
    await this.wait(1200);
    await this.tell(insomnia.silence);
    this.isLastVerse = true;
    sessionStore.setState({ phase: 'playing' });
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
    this.isLastVerse = false;
    sessionStore.setState({ phase: 'cutscene' });
    this.hero.face('up');
    this.focus = { x: HEARTWOOD.face.x + (this.hero.x - HEARTWOOD.face.x) * 0.6, y: 370 };
    const hands = this.cupHands();
    await this.wait(1300);
    for (const radius of [60, 110, 180]) {
      addPulse(this, this.hero.x, this.hero.y - 14, { radius, depth: this.front, color: AETHER });
      playSound('shimmer');
      await this.wait(300);
    }
    await this.tell([{ speaker: HERO, text: LULLABY.lost }]);
    await this.wait(900);
    this.focus = { x: HEARTWOOD.face.x, y: HEARTWOOD.face.y + 60 };
    this.tree.feel('awake');
    await this.wait(1100);
    await this.tell(insomnia.known);
    this.tree.feel('drowsy');
    setSceneSong('lullaby');
    await this.wait(900);
    await this.tell(insomnia.sleep);
    this.tree.feel('asleep');
    bossStore.setState({ health: 100 });
    await this.wait(1200);
    bossStore.setState({ name: null });
    reached = 'hearts';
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
    const nurses = ['tico', 'ysolde', 'olma'];
    // Quem vai acudir sai do coro.
    for (const singer of this.choir) if (nurses.includes(singer.npc.id)) singer.leave();
    await this.remember('hunger', nurses.map(singerOf));
    progressStore.setState({ mother: 'lulled' });
    this.focus = undefined;
    this.fighting = false;
    this.keepers?.destroy();
    this.keepers = undefined;
    this.isHushed = false;
    setSceneSong(this.song);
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
