import type * as Phaser from 'phaser';
import { ivoTraining, LESSONS, type LessonId } from '@/content/dialogues/ivoTraining';
import {
  AURORA,
  BUILDINGS,
  CRITTERS,
  FOREST,
  GARLANDS,
  PROPS,
  WINDOWS,
} from '@/content/maps/aurora';
import { auroraNpcs, IVO } from '@/content/npcs/aurora';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { heroClass, heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { Ambience, MOONLIGHT } from '../effects/Ambience';
import { addGlow, addPulse } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { CrateDrill } from '../entities/CrateDrill';
import { TrainingDummy } from '../entities/TrainingDummy';
import { Villager } from '../entities/Villager';
import { openPanel } from '../systems/openPanel';
import { Butterfly } from '../village/Butterfly';
import { Chicken } from '../village/Chicken';
import { addFalls } from '../village/Falls';
import { hangGarland } from '../village/Garland';
import { AdventureScene, type Arrival, type Interaction } from './AdventureScene';
import { isVillageBlocked, resolveVillageCollision } from './villageLayout';

const key = (kind: string) => `village-${kind}`;
const SCENERY = [...BUILDINGS, ...PROPS, ...FOREST];
const WARM = 0xffc070;

const isGateOpen = () => progressStore.getState().training === 'finished';

/** Vila de Aurora: o primeiro lugar seguro, com moradores e o treino do Mestre Ivo. */
export class VillageScene extends AdventureScene {
  protected readonly area = AURORA;
  private dummies: TrainingDummy[] = [];
  private gate: Phaser.GameObjects.Image | undefined;
  private crates: CrateDrill | undefined;
  private ambience!: Ambience;
  private chickens: Chicken[] = [];
  private butterflies: Butterfly[] = [];
  /** O Mestre Ivo está falando entre uma lição e outra. */
  private teaching = false;

  constructor() {
    super('Village');
  }

  override preload(): void {
    super.preload();
    const kinds = new Set(SCENERY.map((prop) => prop.kind));
    for (const kind of ['ground', 'shard', 'gate-open', ...kinds])
      this.load.image(key(kind), `assets/village/${kind}.png`);
    this.load.spritesheet(key('chicken'), 'assets/village/chicken.png', Chicken.FRAME);
    this.load.spritesheet(key('cat'), 'assets/village/cat.png', {
      frameWidth: 34,
      frameHeight: 24,
    });
    for (const npc of auroraNpcs) Villager.preload(this, npc);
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
    return this.dummies;
  }

  protected buildWorld(): void {
    // Aurora é segura: as feridas fecham ao chegar.
    heroVitals.restore();
    this.add.image(0, 0, key('ground')).setOrigin(0);
    this.dummies = [];
    this.crates = undefined;
    this.teaching = false;
    for (const { kind, x, y } of SCENERY) {
      if (kind === 'dummy') {
        this.dummies.push(
          new TrainingDummy(this, { x, y }, key(kind), () => this.practice('attack')),
        );
        continue;
      }
      const image = this.add.image(x, y, key(kind)).setOrigin(0.5, 1).setDepth(y);
      if (kind === 'gate') this.gate = image;
    }
    this.showGate();
    this.createLights();
    this.createShard();
    this.createParticles();
    this.createCritters();
    addFalls(this, AURORA.waterfall, AURORA.creek.width);
    this.ambience = new Ambience(this, this.front - 1, MOONLIGHT);
    this.interactions = [
      ...auroraNpcs.map((npc) => this.addVillager(npc, this.speechOf(npc.id))),
      this.gateInteraction(),
    ];
  }

  override update(time: number, delta: number): void {
    super.update(time, delta);
    this.ambience.update();
    for (const chicken of this.chickens) chicken.update(Math.min(delta, 50), this.hero);
    for (const butterfly of this.butterflies) butterfly.update(time);
  }

  protected tick(deltaMs: number): void {
    this.drill(deltaMs);
    if (isGateOpen() && this.hero.y > AURORA.gateY) this.leaveTo('Forest');
  }

  private showGate(): void {
    this.gate?.setTexture(key(isGateOpen() ? 'gate-open' : 'gate'));
  }

  protected override guideTarget(): Point | undefined {
    const { training, lesson, enteredForest } = progressStore.getState();
    if (training === 'finished')
      return enteredForest ? undefined : { x: AURORA.gate.x, y: AURORA.gateY };
    if (training !== 'active') return IVO;
    return LESSONS[lesson]?.id === 'attack' ? this.dummies[0]?.center : undefined;
  }

  protected override onHeroMove(move: 'roll' | 'skill'): void {
    this.practice(move);
    // Treinando a habilidade, a mana não pode faltar.
    if (move === 'skill' && this.isPractising('skill')) heroVitals.restore();
  }

  private speechOf(id: string): ((usual: () => Promise<void>) => Promise<void>) | undefined {
    if (id === 'ivo') return () => this.talkToIvo();
    if (id === 'luri')
      return async (usual) => {
        await usual();
        await openPanel('support');
      };
    return undefined;
  }

  private isPractising(id: LessonId): boolean {
    const { training, lesson } = progressStore.getState();
    return !this.teaching && training === 'active' && LESSONS[lesson]?.id === id;
  }

  /** Os caixotes só caem durante a lição de esquiva. */
  private drill(deltaMs: number): void {
    if (this.isPractising('dodge')) {
      this.crates ??= new CrateDrill(this, key('crate'), () => this.practice('dodge'));
      this.crates.update(deltaMs, this.hero);
    } else if (this.crates) {
      this.crates.destroy();
      this.crates = undefined;
    }
  }

  /** Conta mais uma vez da lição em andamento. */
  private practice(id: LessonId): void {
    if (!this.isPractising(id)) return;
    const { lesson, trainingHits } = progressStore.getState();
    progressStore.setState({ trainingHits: trainingHits + 1 });
    if (trainingHits + 1 >= (LESSONS[lesson]?.goal ?? 0)) void this.passLesson(lesson + 1);
  }

  /** O Mestre Ivo emenda a próxima lição de longe, sem o jogador precisar voltar até ele. */
  private async passLesson(next: number): Promise<void> {
    this.teaching = true;
    await this.wait(900);
    const lesson = LESSONS[next];
    if (lesson) {
      progressStore.setState({ lesson: next, trainingHits: 0 });
      if (lesson.id === 'skill') this.awakenSkill();
      await this.talk(IVO.name, lesson.intro);
    } else {
      progressStore.setState({ training: 'done' });
      await this.graduate();
    }
    this.teaching = false;
  }

  private awakenSkill(): void {
    heroVitals.restore();
    const { skill } = heroClass();
    addPulse(this, this.hero.x, this.hero.y - 14, { radius: 100, depth: this.front });
    showNotice(skill.name, `${skill.description} {Aperte Q|Toque na faísca}.`);
  }

  /** Conversa com o Mestre Ivo, que passa o treino e depois libera o portão. */
  private async talkToIvo(): Promise<void> {
    const { training, lesson } = progressStore.getState();
    if (training === 'new') {
      progressStore.setState({ training: 'active', lesson: 0, trainingHits: 0 });
      await this.talk(IVO.name, [...ivoTraining.new, ...(LESSONS[0]?.intro ?? [])]);
    } else if (training === 'active') await this.talk(IVO.name, LESSONS[lesson]?.intro ?? []);
    else if (training === 'done') await this.graduate();
    else await this.talk(IVO.name, ivoTraining.finished);
  }

  private async graduate(): Promise<void> {
    await this.talk(IVO.name, ivoTraining.done);
    progressStore.setState({ training: 'finished' });
    this.showGate();
    playSound('stomp');
    showNotice('Portão aberto', 'A Floresta Sussurrante espera ao sul.');
  }

  private gateInteraction(): Interaction {
    return {
      x: AURORA.gate.x,
      y: AURORA.gate.y - 60,
      label: 'Ver o portão',
      isActive: () => !isGateOpen(),
      run: () =>
        this.talk('Portão', [
          'Trancado. Do outro lado começa a Floresta Sussurrante.',
          'O Mestre Ivo decide quem pode passar.',
        ]),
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
