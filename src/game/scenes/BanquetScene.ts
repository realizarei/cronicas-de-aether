import type * as Phaser from 'phaser';
import { banquetLabels, guestLines, gulaLines, SWEET_NAMES } from '@/content/dialogues/banquet';
import { HERO } from '@/content/dialogues/chapterOne';
import { GULA } from '@/content/gula';
import { BANQUET, BANQUET_PROPS, GUESTS } from '@/content/maps/banquet';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect } from '@/core/movement/rect';
import { setHeat, setMuffled } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { isGulaBeaten, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { banquetArt, LIGHT_COLORS } from '../banquet/art';
import { Cutlery } from '../banquet/Cutlery';
import { Diners } from '../banquet/Diners';
import { Dishes } from '../banquet/Dishes';
import { Host } from '../banquet/Host';
import { offerThrice } from '../banquet/Offer';
import { Tilt } from '../banquet/Tilt';
import { floatText, playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { AETHER, addGlow, addPulse, GOLD } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { AdventureScene, type Arrival, type Interaction } from './AdventureScene';
import { resolveBanquetCollision } from './banquetLayout';

const SEAT: Point = { x: 480, y: 292 };
const EXIT: Point = { x: 480, y: 380 };
const TREAT_REACH = 6;

/** As partes do jantar. */
type Course = 'table' | 'tilt' | 'offer';

/** A Mesa Sem Fim: a luta contra Gula, em cima do próprio jantar. */
export class BanquetScene extends AdventureScene {
  protected readonly area = BANQUET;
  protected override readonly respawn = 'Banquet';
  private host: Host | undefined;
  private dishes!: Dishes;
  private cutlery!: Cutlery;
  private diners!: Diners;
  private tilt: Tilt | undefined;
  private course: Course = 'table';
  private isTurning = false;
  private isEnding = false;
  private peppers = 0;
  /** Comida e castiçais em cima da mesa, com as chamas de cada um. */
  private props: { image: Phaser.GameObjects.Image; lights: Phaser.GameObjects.Image[] }[] = [];
  private treats: {
    image: Phaser.GameObjects.Image;
    glow: Phaser.GameObjects.Image;
    at: Point;
    wait: number;
  }[] = [];
  private isFighting = false;

  constructor() {
    super('Banquet');
  }

  override preload(): void {
    super.preload();
    const kinds = [
      'hall',
      'plate',
      'rake',
      'pepper',
      'bread',
      'donut',
      'treat',
      ...BANQUET_PROPS.map(({ kind }) => kind),
      ...GUESTS.map(({ kind }) => kind),
    ];
    for (const kind of new Set(kinds))
      this.load.image(banquetArt(kind), `assets/banquet/${kind}.png`);
    this.load.spritesheet(banquetArt('gula'), 'assets/banquet/gula.png', {
      frameWidth: 218,
      frameHeight: 168,
    });
  }

  protected spawnPoint(_arrival: Arrival): Point {
    return BANQUET.spawn;
  }

  protected resolveCollision(point: Point): Point {
    // Com a mesa inclinada, não sobra nada em cima dela.
    return this.course === 'table'
      ? resolveBanquetCollision(point)
      : keepInsideRect(point, BANQUET.floor);
  }

  protected blocksShot({ x, y }: Point): boolean {
    const { table } = BANQUET;
    return x < table.left || x > table.right || y < table.top - 60 || y > table.bottom + 20;
  }

  protected targets(): readonly Target[] {
    if (!this.isFighting || !this.host) return [];
    return [...this.dishes.targets(), ...(this.tilt?.targets() ?? []), this.host];
  }

  protected buildWorld(): void {
    this.host = undefined;
    this.treats = [];
    this.isFighting = false;
    this.props = [];
    this.tilt = undefined;
    this.course = 'table';
    this.isTurning = false;
    this.isEnding = false;
    this.peppers = 0;
    const clearBoss = () => bossStore.setState({ name: null, intro: null });
    clearBoss();
    this.events.once('shutdown', () => {
      clearBoss();
      setMuffled(false);
    });
    this.add.image(0, 0, banquetArt('hall')).setOrigin(0);
    for (const { kind, x, y } of BANQUET_PROPS) {
      const image = this.add.image(x, y, banquetArt(kind)).setOrigin(0.5, 1).setDepth(y);
      this.props.push({ image, lights: kind === 'candles' ? this.addFlames(x, y) : [] });
    }
    this.diners = new Diners(this, this.front, !isGulaBeaten());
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
    if (this.isTurning) return;
    this.host?.update(deltaMs);
    this.tilt?.update(deltaMs);
    this.dishes.update(deltaMs);
    this.cutlery.update(deltaMs);
    this.refill(deltaMs);
    this.watchFight();
  }

  protected override settle(deltaMs: number): void {
    if (!isGulaBeaten() && !this.isEnding) this.host?.settle(deltaMs);
  }

  private seatHost(): void {
    this.host = new Host({
      scene: this,
      hero: this.controller,
      dishes: this.dishes,
      cutlery: this.cutlery,
      diners: this.diners,
      say: (text) => this.bark([{ speaker: GULA.name, text }]),
      drag: (to, step) => {
        const [dx, dy] = [to.x - this.hero.x, to.y - this.hero.y];
        const far = Math.max(1, Math.hypot(dx, dy));
        const pull = Math.min(step, far);
        this.hero.setPosition(this.hero.x + (dx / far) * pull, this.hero.y + (dy / far) * pull);
      },
      wound: (damage) => {
        const { health, maxHealth } = bossStore.getState();
        // Ninguém vence Gula batendo: cada parte do jantar tem um piso.
        const floor =
          maxHealth * { table: GULA.tiltAt, tilt: GULA.offerAt, offer: 0.01 }[this.course];
        bossStore.setState({
          health: Math.round(
            Math.max(Math.min(floor, health), Math.min(maxHealth, health - damage)),
          ),
        });
      },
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
    this.focus = { x: BANQUET.host.x, y: 214 };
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
      y: 186 + (this.hero.y - BANQUET.floor.top) * 0.64,
    };
    const { health, maxHealth } = bossStore.getState();
    const { host } = this;
    if (!host) return;
    if (this.course === 'tilt') {
      if (health <= maxHealth * GULA.offerAt) void this.stopFighting();
      return;
    }
    if (health <= maxHealth * GULA.tiltAt) return void this.tipTable();
    if (host.isFurious || health > maxHealth * GULA.furyAt) return;
    host.isFurious = true;
    setHeat(1);
    this.cameras.main.shake(600, 0.007);
    this.cameras.main.flash(260, 255, 210, 120);
    playSound('stomp');
    showNotice(gulaLines.fury, 'Rebata os pratos de volta para ele!');
  }

  /** A virada: a mesa inclina, e tudo o que está nela escorrega para a boca dele. */
  private async tipTable(): Promise<void> {
    const { host } = this;
    if (!host || this.isTurning) return;
    this.isTurning = true;
    this.clearTable();
    host.become('tilt');
    for (const { image, glow } of this.treats) {
      image.setVisible(false);
      glow.setVisible(false);
    }
    this.focus = { x: BANQUET.host.x, y: 220 };
    await host.centerUp(500);
    await this.tell(gulaLines.tilt.map((text) => ({ speaker: GULA.name, text })));
    sessionStore.setState({ phase: 'cutscene' });
    setHeat(2);
    playSound('drill');
    this.cameras.main.shake(1500, 0.009);
    this.tweens.add({ targets: this.cameras.main, zoom: 1.07, rotation: 0.035, duration: 900 });
    this.props.forEach(({ image, lights }, i) => {
      for (const light of lights) light.destroy();
      this.tweens.add({
        targets: image,
        x: host.mouth.x,
        y: host.mouth.y,
        angle: image.x < BANQUET.host.x ? 70 : -70,
        scale: 0.3,
        delay: 200 + i * 130,
        duration: 780,
        ease: 'Quad.easeIn',
        onComplete: () => {
          playSound('pop');
          playSparks(this, host.mouth, LIGHT_COLORS, 10, BANQUET.host.y + 4);
          image.destroy();
        },
      });
    });
    await this.wait(2200);
    this.tweens.add({
      targets: this.cameras.main,
      rotation: -0.035,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.course = 'tilt';
    this.tilt = new Tilt({
      scene: this,
      hero: this.controller,
      mouth: () => host.mouth,
      slide: (dx, dy) => this.hero.setPosition(this.hero.x + dx, this.hero.y + dy),
      onPepper: () => this.swallowPepper(),
      onFall: () => this.fallInMouth(),
    });
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
    showNotice('Corra para baixo!', 'Bata nas pimentas para jogar na boca dele.');
  }

  private swallowPepper(): void {
    const { host, tilt } = this;
    if (!host || this.course !== 'tilt') return;
    this.peppers += 1;
    host.burn();
    tilt?.rest(1500);
    playSparks(this, host.mouth, [0xfff3b0, 0xff9a3c, 0xe2382e], 40, this.front);
    this.cameras.main.shake(300, 0.01);
    const { spicy } = gulaLines;
    this.bark([{ speaker: GULA.name, text: spicy[(this.peppers - 1) % spicy.length] ?? '' }]);
    if (this.peppers < GULA.tilt.peppers) return;
    const { maxHealth } = bossStore.getState();
    bossStore.setState({ health: Math.round(maxHealth * GULA.offerAt) });
  }

  /** Caiu na boca: ele morde e cospe lá embaixo. */
  private fallInMouth(): void {
    const { hero, host } = this;
    if (!host) return;
    playSound('stomp');
    this.cameras.main.shake(300, 0.013);
    playSparks(this, host.mouth, LIGHT_COLORS, 26, this.front);
    this.controller.hurt({
      damage: GULA.damage.fall,
      critical: false,
      from: host.mouth,
      knockback: 0,
    });
    hero.setPosition(hero.x, BANQUET.floor.bottom - 6);
  }

  private clearTable(): void {
    this.shots.clear();
    this.dishes.clear();
    this.cutlery.clear();
    this.tilt?.clear();
    this.tilt = undefined;
    this.barks.hush();
  }

  /** Ele para de bater. A vida está no fim, e o doce está ali. */
  private async stopFighting(): Promise<void> {
    const { host, hero } = this;
    if (!host || this.isTurning) return;
    this.isTurning = true;
    sessionStore.setState({ phase: 'cutscene' });
    this.clearTable();
    this.course = 'offer';
    host.become('offer');
    const camera = this.cameras.main;
    this.tweens.killTweensOf(camera);
    this.tweens.add({
      targets: camera,
      zoom: 1,
      rotation: 0,
      duration: 260,
      ease: 'Bounce.easeOut',
    });
    camera.flash(240, 255, 230, 190);
    camera.shake(700, 0.014);
    playSound('stomp');
    // A mesa bate de volta no lugar, e quem estava em cima vai junto.
    const { health, stats } = heroVitals;
    const extra = health / stats.maxHealth - GULA.hunger;
    if (extra > 0) heroVitals.crush(extra);
    this.tweens.add({ targets: hero, angle: 90, y: 362, duration: 420, ease: 'Quad.easeIn' });
    this.focus = { x: BANQUET.host.x, y: 220 };
    setHeat(0);
    setMuffled(true);
    await this.wait(1500);
    this.tweens.add({ targets: hero, angle: 0, duration: 500 });
    await this.wait(700);
    await this.say(GULA.name, gulaLines.drops);
    await offerThrice({
      scene: this,
      hero,
      front: this.front,
      say: (speaker, lines) => this.say(speaker, lines),
      choose: (line, options) => this.choose(line, options),
      wait: (ms) => this.wait(ms),
      eat: async () => {
        this.eat();
        await this.wait(4200);
      },
    });
    setMuffled(false);
    await this.win();
  }

  private addTreat(at: Point): void {
    const image = this.add.image(at.x, at.y, banquetArt('treat')).setOrigin(0.5, 1).setDepth(at.y);
    const glow = addGlow(this, at.x, at.y - 16, {
      radius: 34,
      alpha: 0.22,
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
    const treat = { image, glow, at, wait: 0 };
    this.treats.push(treat);
    const has = () => this.isFighting && this.course === 'table' && treat.wait <= 0;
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
          image.setVisible(this.course === 'table');
          glow.setVisible(this.course === 'table');
        });
      },
    });
  }

  /** A vida volta na hora, e um nome vai embora. */
  private eat(): void {
    heroVitals.heal(heroVitals.stats.maxHealth * GULA.treat.share);
    playSound('heal');
    const { hero } = this;
    playSparks(this, { x: hero.x, y: hero.y - 16 }, LIGHT_COLORS, 30, this.front);
    const { forgotten } = progressStore.getState();
    const lost = SWEET_NAMES.find(({ name }) => !forgotten.includes(name));
    if (!lost) return;
    progressStore.setState({ forgotten: [...forgotten, lost.name] });
    this.fadeName(lost.name);
    this.bark([{ speaker: HERO, text: lost.fades }]);
  }

  /** O nome sai de dentro do herói e vai se apagando, letra por letra, a caminho da boca. */
  private fadeName(name: string): void {
    const letters = [...name].map((letter, i) => ({ letter, i }));
    for (const { letter, i } of letters)
      this.time.delayedCall(i * 130, () => {
        const { x, y } = this.hero;
        const at = { x: x + (i - letters.length / 2) * 8, y: y - 48 };
        floatText(this, at, letter, '#6ef3e0', true);
        const light = addGlow(this, at.x, at.y, {
          radius: 16,
          alpha: 0.9,
          depth: this.front + 1,
          color: AETHER,
        });
        this.tweens.add({
          targets: light,
          x: this.host?.mouth.x ?? x,
          y: this.host?.mouth.y ?? 0,
          duration: 900,
          ease: 'Quad.easeIn',
          onComplete: () => light.destroy(),
        });
      });
    this.time.delayedCall(letters.length * 130 + 500, () =>
      floatText(this, { x: this.hero.x, y: this.hero.y - 48 }, '???', '#c9b8f5', true),
    );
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
    this.isEnding = true;
    sessionStore.setState({ phase: 'cutscene' });
    this.clearTable();
    for (const { image, glow } of this.treats) {
      image.setVisible(false);
      glow.setVisible(false);
    }
    bossStore.setState({ name: null });
    this.cameras.main.flash(400, 255, 230, 190);
    this.cameras.main.shake(400, 0.008);
    host.tire();
    this.focus = { x: BANQUET.host.x, y: 220 };
    await host.centerUp(900);
    await this.wait(500);
    await this.say(GULA.name, gulaLines.tired);
    await this.hero.walkTo(SEAT.x, SEAT.y);
    this.hero.face('up');
    await this.wait(400);
    const loaves = [-24, 20].map((dx) =>
      this.add.image(SEAT.x + dx, SEAT.y - 6, banquetArt('bread')).setDepth(this.front),
    );
    await this.say('', gulaLines.share);
    this.tweens.add({ targets: loaves[0], x: host.mouth.x, y: host.mouth.y - 60, duration: 700 });
    await this.wait(900);
    for (const loaf of loaves) loaf.destroy();
    host.smile();
    await this.say(GULA.name, gulaLines.taste);
    playSound('notice');
    await this.wait(600);
    await this.say(GULA.name, gulaLines.giveBack);
    await this.returnLights();
    await this.returnNames();
    host.shrink(1300);
    playSound('sink');
    await this.wait(1500);
    this.host = undefined;
    heroVitals.heal(heroVitals.stats.maxHealth);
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

  /** Os nomes voltam um por um. Quem foi esquecido vai lembrar disso. */
  private async returnNames(): Promise<void> {
    const { forgotten, hurtByForgetting } = progressStore.getState();
    if (!forgotten.length) return;
    for (const name of forgotten) {
      playSound('notice');
      addPulse(this, this.hero.x, this.hero.y - 14, { radius: 60, depth: this.front, color: GOLD });
      floatText(this, { x: this.hero.x, y: this.hero.y - 48 }, `${name}!`, '#ffe07a', true);
      await this.wait(850);
    }
    progressStore.setState({
      forgotten: [],
      hurtByForgetting: [...new Set([...hurtByForgetting, ...forgotten])],
    });
    await this.say(GULA.name, gulaLines.ate);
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
    this.diners.returnAll();
    await this.wait(1700);
    this.diners.calm();
  }

  private async say(speaker: string, lines: readonly string[]): Promise<void> {
    await this.talk(speaker, lines);
    sessionStore.setState({ phase: 'cutscene' });
  }

  private addFlames(x: number, y: number): Phaser.GameObjects.Image[] {
    return [-23, 0, 23].map((side) => {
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
      return flame;
    });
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
