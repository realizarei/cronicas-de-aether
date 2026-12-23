import type * as Phaser from 'phaser';
import {
  cake,
  dudaPlay,
  ivoTalks,
  lastMinute,
  PROMISE,
  party,
  partyFight,
} from '@/content/dialogues/chapterOne';
import { hasLost } from '@/content/losses';
import {
  AURORA,
  BUILDINGS,
  CRITTERS,
  FOREST,
  GARLANDS,
  PARTY,
  PROPS,
  WINDOWS,
} from '@/content/maps/aurora';
import { auroraNpcs, duda } from '@/content/npcs/aurora';
import type { Npc } from '@/content/npcs/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { gainItem, progressStore, promise, score } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import { heroClass, heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { Ambience, MOONLIGHT } from '../effects/Ambience';
import { addGlow, addPulse, GOLD } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { TrainingDummy } from '../entities/TrainingDummy';
import { Villager } from '../entities/Villager';
import { openPanel } from '../systems/openPanel';
import { Brawl } from '../village/Brawl';
import { Butterfly } from '../village/Butterfly';
import { Chicken } from '../village/Chicken';
import { addFalls } from '../village/Falls';
import { hangGarland } from '../village/Garland';
import { AdventureScene, type Arrival, type Interaction } from './AdventureScene';
import { isVillageBlocked, resolveVillageCollision } from './villageLayout';

const key = (kind: string) => `village-${kind}`;
const SCENERY = [...BUILDINGS, ...PROPS, ...FOREST];
const WARM = 0xffc070;
const GRAY = 0x9a96a4;
const CAKE_XP = 30;
const isFlower = (kind: string) => /flower|bush|blossom/.test(kind);

const step = () => progressStore.getState().prologue;
const isGateOpen = () => !['fight', 'party'].includes(step());
const isParty = () => ['fight', 'party', 'leaving'].includes(step());

/** Vila de Aurora: a festa das lanternas, o bolo e, depois, a casa para onde se volta. */
export class VillageScene extends AdventureScene {
  protected readonly area = AURORA;
  private dummies: TrainingDummy[] = [];
  private gate: Phaser.GameObjects.Image | undefined;
  private brawl: Brawl | undefined;
  private ambience!: Ambience;
  private chickens: Chicken[] = [];
  private butterflies: Butterfly[] = [];
  private pulls = 0;
  private bets = 0;

  constructor() {
    super('Village');
  }

  override preload(): void {
    super.preload();
    const kinds = new Set([...SCENERY, ...PARTY].map((prop) => prop.kind));
    for (const kind of ['ground', 'shard', 'gate-open', ...kinds])
      this.load.image(key(kind), `assets/village/${kind}.png`);
    this.load.spritesheet(key('chicken'), 'assets/village/chicken.png', Chicken.FRAME);
    this.load.spritesheet(key('cat'), 'assets/village/cat.png', {
      frameWidth: 34,
      frameHeight: 24,
    });
    for (const npc of [...auroraNpcs, duda]) Villager.preload(this, npc);
  }

  protected spawnPoint(arrival: Arrival): Point {
    return arrival === 'walked' ? AURORA.gateSpawn : AURORA.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return resolveVillageCollision(point, isGateOpen());
  }

  protected blocksShot(point: Point): boolean {
    return isVillageBlocked(point);
  }

  protected targets(): readonly Target[] {
    return this.brawl ? this.brawl.targets : this.dummies;
  }

  protected buildWorld(): void {
    // Aurora é segura: as feridas fecham ao chegar.
    heroVitals.restore();
    this.add.image(0, 0, key('ground')).setOrigin(0);
    this.dummies = [];
    this.brawl = undefined;
    this.pulls = 0;
    this.bets = 0;
    const isPale = hasLost('flores', progressStore.getState().cravings);
    for (const { kind, x, y } of [...SCENERY, ...PARTY]) {
      if (kind === 'dummy') {
        this.dummies.push(new TrainingDummy(this, { x, y }, key(kind), () => {}));
        continue;
      }
      const image = this.add.image(x, y, key(kind)).setOrigin(0.5, 1).setDepth(y);
      if (kind === 'gate') this.gate = image;
      if (isPale && isFlower(kind)) image.setTint(GRAY);
    }
    this.showGate();
    this.createLights();
    this.createShard();
    this.createParticles();
    this.createCritters();
    addFalls(this, AURORA.waterfall, AURORA.creek.width);
    this.ambience = new Ambience(this, this.front - 1, MOONLIGHT);
    this.interactions = [
      ...[...auroraNpcs, duda].map((npc) =>
        this.addVillager(this.placed(npc), this.speechOf(npc.id)),
      ),
      ...this.partyGames(),
      this.gateInteraction(),
    ].map((item) => ({
      ...item,
      isActive: () => step() !== 'fight' && (item.isActive?.() ?? true),
    }));
    if (step() === 'fight') this.time.delayedCall(1500, () => void this.crash());
    if (step() === 'home') this.time.delayedCall(700, () => void this.comeHome());
  }

  override update(time: number, delta: number): void {
    super.update(time, delta);
    this.ambience.update();
    for (const chicken of this.chickens) chicken.update(Math.min(delta, 50), this.hero);
    for (const butterfly of this.butterflies) butterfly.update(time);
  }

  protected tick(deltaMs: number): void {
    this.brawl?.update(deltaMs);
    if (isGateOpen() && this.hero.y > AURORA.gateY) this.leaveTo('Forest');
  }

  protected override guideTarget(): Point | undefined {
    if (step() === 'party') return PARTY_SPOT;
    return step() === 'leaving' ? { x: AURORA.gate.x, y: AURORA.gateY } : undefined;
  }

  /** Na festa, Maelis desce para a praça com o bolo, e Ivo sai do dojo. */
  private placed(npc: Npc): Npc {
    if (!isParty()) return npc;
    if (npc.id === 'maelis') return { ...npc, ...PARTY_SPOT };
    if (npc.id === 'ivo') return { ...npc, x: 716, y: 640 };
    return npc;
  }

  private speechOf(id: string): ((usual: () => Promise<void>) => Promise<void>) | undefined {
    const free = (act: () => Promise<void>) => async (usual: () => Promise<void>) => {
      if (step() === 'party' || step() === 'leaving') {
        await act();
        sessionStore.setState({ phase: 'playing' });
      } else await usual();
    };
    if (id === 'maelis') return (usual) => (step() === 'party' ? this.takeCake() : usual());
    if (id === 'duda') return () => this.meetDuda();
    if (id === 'bram') return free(() => this.pullHammer());
    if (id === 'mercador') return free(() => this.playCups());
    if (id === 'ivo')
      return async () => {
        await this.tell(ivoTalks[Math.random() < 0.6 ? 0 : 1] ?? []);
        sessionStore.setState({ phase: 'playing' });
      };
    if (id === 'luri')
      return async (usual) => {
        await usual();
        await openPanel('support');
      };
    return undefined;
  }

  /** Três gosmas caem em cima da mesa de comida. */
  private async crash(): Promise<void> {
    if (sessionStore.getState().phase !== 'playing') {
      this.time.delayedCall(300, () => void this.crash());
      return;
    }
    let kills = 0;
    this.brawl = new Brawl({
      scene: this,
      hero: this.controller,
      shots: this.shots,
      resolve: (point) => this.resolveCollision(point),
      onKill: (left) => {
        kills += 1;
        this.reward(8);
        score('hero', 1);
        if (kills === 1) {
          score('guide', 3);
          this.bark(partyFight.firstKill);
        } else score('guide', 2);
        if (!left) this.time.delayedCall(700, () => void this.nextWave());
      },
    });
    this.brawl.next();
    await this.wait(720);
    playSound('stomp');
    playSparks(this, { x: 688, y: 530 }, [0xf0c078, 0xb8543a, 0x9ccc58], 40, this.front);
    await this.tell(partyFight.crash);
    sessionStore.setState({ phase: 'playing' });
    this.bark([...partyFight.start, ...partyFight.roll]);
  }

  private async nextWave(): Promise<void> {
    if (this.brawl?.next()) {
      progressStore.setState({ training: 'active' });
      heroVitals.restore();
      const { skill } = heroClass();
      addPulse(this, this.hero.x, this.hero.y - 14, { radius: 100, depth: this.front });
      showNotice(skill.name, `${skill.description} {Aperte Q|Toque na faísca}.`);
      this.bark([...partyFight.second, ...partyFight.combo]);
      return;
    }
    this.brawl = undefined;
    heroVitals.restore();
    await this.tell(partyFight.end);
    progressStore.setState({ prologue: 'party' });
    sessionStore.setState({ phase: 'playing' });
    showNotice('Festa das Lanternas', 'Dança, martelo, copos e bolo. Ninguém tem pressa.');
  }

  /** O bolo fica na mochila até a última cena do jogo. */
  private async takeCake(): Promise<void> {
    await this.tell([...cake.ah, ...cake.slice]);
    playSound('shimmer');
    addPulse(this, this.hero.x, this.hero.y - 14, { radius: 60, depth: this.front, color: GOLD });
    gainItem('bolo');
    this.reward(CAKE_XP);
    showNotice('Fatia de Bolo', 'Guarde para alguém.');
    await this.wait(2200);
    await this.tell(cake.after);
    progressStore.setState({ prologue: 'leaving', training: 'finished' });
    this.showGate();
    playSound('gate');
    sessionStore.setState({ phase: 'playing' });
  }

  /** A primeira promessa do jogo. Ninguém percebe que é importante. */
  private async meetDuda(): Promise<void> {
    const { promised, kept } = progressStore.getState();
    const done = () => sessionStore.setState({ phase: 'playing' });
    if (step() === 'party' || step() === 'leaving') {
      if (this.hasAskedDuda) await this.tell(party.dudaLater);
      else {
        await this.tell(party.duda);
        const answer = await this.choose(party.dudaAsks, PROMISE);
        if (answer === 0) promise('duda');
        await this.tell(answer === 0 ? party.dudaYes : party.dudaNo);
        this.hasAskedDuda = true;
      }
      return done();
    }
    if (kept.includes('duda')) {
      await this.tell(dudaPlay.after);
      return done();
    }
    await this.tell(dudaPlay.invite);
    await this.choose(dudaPlay.asks, dudaPlay.answers);
    playSparks(this, { x: 712, y: 410 }, [0x9ccc58, 0x5fa040, 0xffffff], 50, this.front);
    playSound('pop');
    await this.tell(dudaPlay.end);
    progressStore.setState({
      kept: [...kept, 'duda'],
      promised: promised.includes('duda') ? promised : [...promised, 'duda'],
    });
    this.reward(60);
    return done();
  }
  private hasAskedDuda = false;

  private partyGames(): Interaction[] {
    return [
      {
        x: AURORA.plaza.x - 128,
        y: AURORA.plaza.y + 44,
        label: 'Dançar',
        isActive: isParty,
        run: () => this.dance(),
      },
    ];
  }

  private async dance(): Promise<void> {
    const answer = await this.choose(party.danceAsks, ['Bora!', 'Depois.']);
    if (answer === 0) {
      const { x, y } = this.hero;
      for (let i = 0; i < 12; i++) {
        this.hero.face((['down', 'right', 'up', 'left'] as const)[i % 4] ?? 'down');
        this.tweens.add({ targets: this.hero, y: y - 7, duration: 110, yoyo: true });
        playSound(i % 3 ? 'select' : 'pop');
        playSparks(this, { x, y: y - 30 }, [0xffb45c, 0xff8a5c, 0xffe27a], 5, this.front);
        await this.wait(230);
      }
      await this.tell(party.dance);
    }
    sessionStore.setState({ phase: 'playing' });
  }

  private async pullHammer(): Promise<void> {
    const answer = await this.choose(party.hammerAsks, ['Puxar o martelo', 'Melhor não.']);
    if (answer !== 0) return;
    for (const line of party.hammer[Math.min(this.pulls, party.hammer.length - 1)] ?? []) {
      this.cameras.main.shake(260, 0.003);
      playSound('stomp');
      await this.tell([{ speaker: '', text: line }]);
    }
    this.pulls += 1;
    if (this.pulls >= party.hammer.length) await this.tell(party.hammerEnd);
  }

  /** O Mercador nunca perde: a bolinha não está em copo nenhum. */
  private async playCups(): Promise<void> {
    await this.choose(party.cupsAsks, party.cups);
    await this.tell(this.bets ? party.cupsAgain : party.cupsLost);
    this.bets += 1;
  }

  private async comeHome(): Promise<void> {
    await this.tell(lastMinute.home);
    progressStore.setState({ prologue: 'done' });
    sessionStore.setState({ phase: 'playing' });
    showNotice('Fim do capítulo 1', 'O que era aquilo, e por que a setinha apontou para lá?');
  }

  private showGate(): void {
    this.gate?.setTexture(key(isGateOpen() ? 'gate-open' : 'gate'));
  }

  private gateInteraction(): Interaction {
    return {
      x: AURORA.gate.x,
      y: AURORA.gate.y - 60,
      label: 'Ver o portão',
      isActive: () => !isGateOpen(),
      run: () => this.talk('', ['Fechado por causa da festa. Do outro lado, a floresta cochicha.']),
    };
  }

  private createLights(): void {
    for (const { kind, x, y } of PROPS) {
      if (kind !== 'lamp') continue;
      addGlow(this, x, y - 55, { radius: 40, alpha: 0.42, depth: y + 1, color: WARM });
    }
    for (const { kind, x, y } of BUILDINGS)
      for (const [dx, dy] of WINDOWS[kind] ?? [])
        addGlow(this, x + dx, y + dy, { radius: 26, alpha: 0.34, depth: y + 1, color: WARM });
    for (const [from, to] of GARLANDS) hangGarland(this, from, to, this.front);
    const forge = BUILDINGS.find(({ kind }) => kind === 'house-forge');
    if (!forge) return;
    const fire = addGlow(this, forge.x - 34, forge.y - 20, {
      radius: 66,
      alpha: 0.45,
      depth: forge.y + 1,
      color: 0xff8a3d,
    });
    this.tweens.add({
      targets: fire,
      alpha: 0.7,
      duration: 260,
      yoyo: true,
      repeat: -1,
      ease: 'Stepped',
      easeParams: [3],
    });
  }

  /** O pedaço da Estrela Mãe que flutua sobre a fonte. */
  private createShard(): void {
    const fountain = PROPS.find(({ kind }) => kind === 'fountain');
    if (!fountain) return;
    const { x, y } = fountain;
    const top = y - 84;
    addGlow(this, x, top - 24, { radius: 74, alpha: 0.5, depth: y + 1 });
    const shard = this.add
      .image(x, top, key('shard'))
      .setOrigin(0.5, 1)
      .setDepth(y + 2);
    this.tweens.add({
      targets: shard,
      y: top - 5,
      duration: 1600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private createCritters(): void {
    const { chickens, cat, butterflies } = CRITTERS;
    this.chickens = Array.from(
      { length: chickens.count },
      () => new Chicken(this, key('chicken'), chickens, chickens.reach),
    );
    this.butterflies = butterflies.map((spot, i) => new Butterfly(this, spot, i));
    const sleeper = this.add
      .sprite(cat.x, cat.y, key('cat'))
      .setOrigin(0.5, 1)
      .setDepth(cat.y + 2);
    // Respira devagar e, de vez em quando, espia com um olho só.
    this.time.addEvent({
      delay: 850,
      loop: true,
      callback: () => {
        const isPeeking = Math.random() > 0.86;
        sleeper.setFrame(isPeeking ? 2 : Number(sleeper.frame.name) === 1 ? 0 : 1);
      },
    });
  }

  private createParticles(): void {
    const pixel = pixelTexture(this);
    this.add
      .particles(0, 0, pixel, {
        x: { min: -40, max: AURORA.width },
        y: { min: -20, max: AURORA.height },
        speedX: { min: 8, max: 22 },
        speedY: { min: 6, max: 16 },
        lifespan: { min: 4000, max: 7000 },
        alpha: { values: [0, 1, 1, 0] },
        scale: { min: 1, max: 2 },
        tint: [0xffb45c, 0xffe27a, 0x9fb4ff],
        blendMode: 'ADD',
        frequency: 90,
        advance: 7000,
      })
      .setDepth(this.front);

    // Fumaça das chaminés: deslocamento da boca em relação ao pé de cada casa.
    const chimneys: Record<string, [number, number]> = {
      'house-maelis': [50, -154],
      'house-forge': [-41, -142],
      'house-orange': [36, -132],
      'house-teal': [-38, -134],
    };
    for (const { kind, x, y } of BUILDINGS) {
      const mouth = chimneys[kind];
      if (!mouth) continue;
      this.add
        .particles(x + mouth[0], y + mouth[1], pixel, {
          x: { min: -3, max: 3 },
          speedX: { min: 3, max: 9 },
          speedY: { min: -16, max: -9 },
          lifespan: 2600,
          scale: { start: 3, end: 8 },
          alpha: { start: 0.5, end: 0 },
          tint: [0xffffff, 0xd8cfe8],
          frequency: 260,
          advance: 2600,
        })
        .setDepth(y + 1);
    }
  }
}

/** Onde Maelis distribui o bolo. */
const PARTY_SPOT: Point = { x: 470, y: 610 };
