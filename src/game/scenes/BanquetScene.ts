import type * as Phaser from 'phaser';
import { banquetLabels, guestLines, gulaLines } from '@/content/dialogues/banquet';
import { GULA } from '@/content/gula';
import { BANQUET, BANQUET_PROPS, GUESTS } from '@/content/maps/banquet';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { isGulaBeaten, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { banquetArt, LIGHT_COLORS } from '../banquet/art';
import { Cutlery } from '../banquet/Cutlery';
import { Dishes } from '../banquet/Dishes';
import { Host } from '../banquet/Host';
import { floatText, playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { AETHER, addGlow, addPulse, GOLD } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { AdventureScene, type Arrival, type Interaction } from './AdventureScene';
import { resolveBanquetCollision } from './banquetLayout';

const SEAT: Point = { x: 480, y: 292 };
const EXIT: Point = { x: 480, y: 398 };
const TREAT_REACH = 6;

/** A Mesa Sem Fim: a luta contra Gula, em cima do próprio jantar. */
export class BanquetScene extends AdventureScene {
  protected readonly area = BANQUET;
  protected override readonly respawn = 'Banquet';
  private host: Host | undefined;
  private dishes!: Dishes;
  private cutlery!: Cutlery;
  private treats: { image: Phaser.GameObjects.Image; at: Point; wait: number }[] = [];
  private isFighting = false;
  /** Quantos doces dourados o jogador comeu nesta luta. */
  private eaten = 0;

  constructor() {
    super('Banquet');
  }

  override preload(): void {
    super.preload();
    const kinds = [
      'hall',
      'plate',
      'fork',
      'donut',
      'treat',
      ...BANQUET_PROPS.map(({ kind }) => kind),
      ...GUESTS.map(({ kind }) => kind),
    ];
    for (const kind of new Set(kinds))
      this.load.image(banquetArt(kind), `assets/banquet/${kind}.png`);
    this.load.spritesheet(banquetArt('gula'), 'assets/banquet/gula.png', {
      frameWidth: 190,
      frameHeight: 153,
    });
  }

  protected spawnPoint(_arrival: Arrival): Point {
    return BANQUET.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return resolveBanquetCollision(point);
  }

  protected blocksShot({ x, y }: Point): boolean {
    const { table } = BANQUET;
    return x < table.left || x > table.right || y < table.top - 60 || y > table.bottom + 20;
  }

  protected targets(): readonly Target[] {
    if (!this.isFighting || !this.host) return [];
    return [...this.dishes.targets(), this.host];
  }

  protected buildWorld(): void {
    this.host = undefined;
    this.treats = [];
    this.isFighting = false;
    this.eaten = 0;
    const clearBoss = () => bossStore.setState({ name: null, intro: null });
    clearBoss();
    this.events.once('shutdown', clearBoss);
    this.add.image(0, 0, banquetArt('hall')).setOrigin(0);
    for (const { kind, x, y } of BANQUET_PROPS) {
      this.add.image(x, y, banquetArt(kind)).setOrigin(0.5, 1).setDepth(y);
      if (kind === 'candles') this.addFlames(x, y);
    }
    GUESTS.forEach(({ kind, x, y }, i) => {
      const guest = this.add.image(x, y, banquetArt(kind)).setOrigin(0.5, 1).setDepth(this.front);
      // Mastigando sem parar, até a luz deles voltar.
      if (!isGulaBeaten())
        this.tweens.add({
          targets: guest,
          y: y + 3,
          duration: 330 + i * 24,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
    });
    this.cutlery = new Cutlery(this, this.controller);
    this.dishes = new Dishes(
      this,
      this.controller,
      GULA.damage.plate,
      () => ({ x: this.host?.center.x ?? 0, y: BANQUET.floor.top - 20 }),
      () => this.host?.takeDish(),
    );
    if (!isGulaBeaten()) this.seatHost();
    this.interactions = isGulaBeaten() ? [this.exit()] : [...this.guests(), this.exit()];
    addGlow(this, BANQUET.host.x, 330, { radius: 330, alpha: 0.16, depth: 1, color: 0xffd9a0 });
    this.createAir();
  }

  protected tick(deltaMs: number): void {
    if (!this.isFighting) {
      if (!isGulaBeaten() && this.hero.y < BANQUET.startY) void this.begin();
      return;
    }
    this.host?.update(deltaMs);
    this.dishes.update(deltaMs);
    this.cutlery.update(deltaMs);
    this.refill(deltaMs);
    this.watchFight();
  }

  protected override settle(deltaMs: number): void {
    if (!isGulaBeaten()) this.host?.settle(deltaMs);
  }

  private seatHost(): void {
    this.host = new Host({
      scene: this,
      hero: this.controller,
      dishes: this.dishes,
      cutlery: this.cutlery,
      drag: (to, step) => {
        const [dx, dy] = [to.x - this.hero.x, to.y - this.hero.y];
        const far = Math.max(1, Math.hypot(dx, dy));
        const pull = Math.min(step, far);
        this.hero.setPosition(this.hero.x + (dx / far) * pull, this.hero.y + (dy / far) * pull);
      },
      wound: (damage) => {
        const { health, maxHealth } = bossStore.getState();
        const left = Math.max(0, Math.min(maxHealth, health - damage));
        bossStore.setState({ health: left });
        return left <= 0;
      },
      // Um quadro depois, para os pratos no ar terminarem de se mover.
      onEnd: () => this.time.delayedCall(1, () => void this.win()),
    });
  }

  private guests(): Interaction[] {
    return GUESTS.flatMap(({ x, talk }) =>
      talk
        ? [
            {
              x,
              y: BANQUET.floor.bottom - 4,
              label: talk === 'crianca' ? 'Falar com a criança' : 'Falar com quem está comendo',
              isActive: () => !this.isFighting,
              run: () => {
                this.hero.face('down');
                return this.talk(talk === 'crianca' ? 'Criança' : 'Convidado', guestLines[talk]);
              },
            },
          ]
        : [],
    );
  }

  private exit(): Interaction {
    return {
      ...EXIT,
      label: banquetLabels.leave,
      isActive: () => !this.isFighting,
      run: async () => this.leaveTo('Oasis', 'returned'),
    };
  }

  // Luta.

  private async begin(): Promise<void> {
    const firstTime = progressStore.getState().gula === 'unseen';
    this.isFighting = true;
    sessionStore.setState({ phase: 'cutscene' });
    this.hero.face('up');
    this.focus = { x: BANQUET.host.x, y: 228 };
    await this.wait(700);
    await this.say(GULA.name, firstTime ? gulaLines.welcome : gulaLines.again);
    if (firstTime) {
      bossStore.setState({ intro: { name: GULA.name, title: GULA.title } });
      this.cameras.main.shake(700, 0.005);
      await this.wait(2600);
    }
    const { name, health } = GULA;
    bossStore.setState({ intro: null, name, health, maxHealth: health });
    progressStore.setState({ gula: 'met' });
    for (const at of BANQUET.treats) this.addTreat(at);
    sessionStore.setState({ phase: 'playing' });
  }

  private watchFight(): void {
    this.focus = {
      x: BANQUET.host.x + (this.hero.x - BANQUET.host.x) * 0.7,
      y: 234 + (this.hero.y - BANQUET.floor.top) * 0.3,
    };
    const { health, maxHealth } = bossStore.getState();
    if (!this.host || this.host.isFurious || health > maxHealth * GULA.furyAt) return;
    this.host.isFurious = true;
    this.cameras.main.shake(600, 0.007);
    this.cameras.main.flash(260, 255, 210, 120);
    playSound('stomp');
    showNotice(gulaLines.fury, 'Rebata os pratos de volta para ele!');
  }

  private addTreat(at: Point): void {
    const image = this.add.image(at.x, at.y, banquetArt('treat')).setOrigin(0.5, 1).setDepth(at.y);
    const glow = addGlow(this, at.x, at.y - 16, {
      radius: 34,
      alpha: 0.5,
      depth: at.y + 1,
      color: GOLD,
    });
    this.tweens.add({
      targets: [image, glow],
      y: '-=4',
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    const treat = { image, at, wait: 0 };
    this.treats.push(treat);
    const has = () => this.isFighting && treat.wait <= 0;
    this.interactions.push({
      x: at.x,
      y: at.y + TREAT_REACH,
      label: banquetLabels.eat,
      isActive: has,
      run: async () => {
        if (!has()) return;
        treat.wait = GULA.treat.everyMs;
        image.setVisible(false);
        glow.setVisible(false);
        this.eat();
        this.events.once(`treat-${at.x}`, () => {
          image.setVisible(true);
          glow.setVisible(true);
        });
      },
    });
  }

  private eat(): void {
    this.eaten += 1;
    heroVitals.heal(heroVitals.stats.maxHealth * GULA.treat.share);
    this.host?.heal(GULA.treat.host);
    playSound('heal');
    playSparks(this, { x: this.hero.x, y: this.hero.y - 16 }, LIGHT_COLORS, 18, this.front);
    floatText(this, { x: this.hero.x, y: this.hero.y - 44 }, '...?', '#c9b8f5', true);
  }

  private refill(deltaMs: number): void {
    for (const treat of this.treats) {
      if (treat.wait <= 0) continue;
      treat.wait -= deltaMs;
      if (treat.wait <= 0) this.events.emit(`treat-${treat.at.x}`);
    }
  }

  /** Ninguém derruba Gula. Alguém senta para comer com ele. */
  private async win(): Promise<void> {
    const { host } = this;
    if (!host) return;
    sessionStore.setState({ phase: 'cutscene' });
    this.shots.clear();
    this.dishes.clear();
    this.cutlery.clear();
    for (const { image } of this.treats) image.setVisible(false);
    this.events.removeAllListeners(`treat-${BANQUET.treats[0]?.x}`);
    bossStore.setState({ name: null });
    this.cameras.main.flash(400, 255, 230, 190);
    this.cameras.main.shake(400, 0.008);
    host.tire();
    this.focus = { x: BANQUET.host.x, y: 236 };
    await host.centerUp(900);
    await this.wait(500);
    await this.say(GULA.name, gulaLines.tired);
    await this.hero.walkTo(SEAT.x, SEAT.y);
    this.hero.face('up');
    await this.wait(400);
    await this.say('', gulaLines.share);
    await this.wait(900);
    await this.say(GULA.name, gulaLines.taste);
    host.smile();
    playSound('notice');
    await this.wait(600);
    await this.say(GULA.name, gulaLines.giveBack);
    if (this.eaten) await this.say(GULA.name, gulaLines.ate);
    await this.returnLights();
    host.shrink(1300);
    playSound('sink');
    await this.wait(1500);
    this.host = undefined;
    await this.say('Estrela Mãe', gulaLines.star);
    this.focus = { x: 560, y: 368 };
    await this.wait(700);
    await this.say('Criança', gulaLines.child);
    await this.wait(400);
    this.focus = undefined;
    this.isFighting = false;
    progressStore.setState({ gula: 'defeated' });
    this.interactions = [this.exit()];
    await this.glimpse('bread');
    sessionStore.setState({ phase: 'playing' });
    this.reward(GULA.xp);
    showNotice('As lembranças voltaram', 'Volte ao Oásis e veja o Seu Tonho.');
  }

  /** O pedaço da Estrela vai para o herói, e as lembranças, para quem está à mesa. */
  private async returnLights(): Promise<void> {
    const from = { x: BANQUET.host.x, y: BANQUET.host.y - 36 };
    playSound('shimmer');
    this.cameras.main.flash(400, 201, 255, 248);
    for (const radius of [90, 160, 240])
      addPulse(this, from.x, from.y, { radius, depth: this.front, color: AETHER });
    this.focus = { x: BANQUET.host.x, y: 320 };
    const goals = [...GUESTS.map(({ x, y }) => ({ x, y: y - 70 })), this.hero];
    await Promise.all(
      goals.map(
        ({ x, y }, i) =>
          new Promise<void>((resolve) => {
            const light = addGlow(this, from.x, from.y, {
              radius: 26,
              alpha: 1,
              depth: this.front + 1,
              color: i % 2 ? GOLD : AETHER,
            });
            const arc = 60 + i * 12;
            this.tweens.addCounter({
              from: 0,
              to: 1,
              delay: i * 160,
              duration: 1300,
              ease: 'Sine.easeInOut',
              onUpdate: (tween) => {
                const k = tween.getValue() ?? 1;
                light.setPosition(
                  from.x + (x - from.x) * k,
                  from.y + (y - 12 - from.y) * k - Math.sin(k * Math.PI) * arc,
                );
              },
              onComplete: () => {
                addPulse(this, light.x, light.y, {
                  radius: 50,
                  depth: this.front + 1,
                  color: GOLD,
                });
                light.destroy();
                resolve();
              },
            });
          }),
      ),
    );
    await this.wait(500);
  }

  private async say(speaker: string, lines: readonly string[]): Promise<void> {
    await this.talk(speaker, lines);
    sessionStore.setState({ phase: 'cutscene' });
  }

  private addFlames(x: number, y: number): void {
    for (const side of [-23, 0, 23]) {
      const flame = addGlow(this, x + side, y - 92, {
        radius: 34,
        alpha: 0.5,
        depth: y + 1,
        color: 0xffc070,
      });
      this.tweens.add({
        targets: flame,
        alpha: 0.75,
        duration: 260 + side * 3 + 80,
        yoyo: true,
        repeat: -1,
      });
    }
  }

  /** Luzinhas subindo da mesa. */
  private createAir(): void {
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: 0, max: BANQUET.width },
        y: { min: 120, max: BANQUET.height },
        speedY: { min: -16, max: -5 },
        speedX: { min: -5, max: 5 },
        lifespan: { min: 2600, max: 5000 },
        alpha: { values: [0, 1, 0.3, 1, 0] },
        scale: { min: 1, max: 2 },
        tint: [0xffe07a, 0xfffbd0, 0xc9fff6],
        blendMode: 'ADD',
        frequency: 70,
        advance: 5000,
      })
      .setDepth(this.front);
  }
}
