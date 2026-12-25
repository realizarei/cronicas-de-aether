import type * as Phaser from 'phaser';
import { bestNight, LAST_SCORE, stillDancing } from '@/content/dialogues/bestNight';
import { PROMISE } from '@/content/dialogues/chapterOne';
import type { DialogueLine } from '@/core/dialogue/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { cutsceneStore } from '@/shared/stores/cutsceneStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore, promise } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import { heroClass } from '../combat/heroVitals';
import { addGlow, addPulse, GOLD } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import type { Hero } from '../entities/Hero';
import { LoneArrow } from '../entities/LoneArrow';
import type { Villager } from '../entities/Villager';
import { lightCampfire } from '../forest/Campfire';
import type { Interaction } from '../scenes/AdventureScene';
import type { Companion } from '../systems/Companion';

const FIRE: Point = { x: 420, y: 590 };
/** A corda que desce até a lenha, na beira direita da praça. */
const ROPE: Point = { x: 640, y: 566 };
/** Onde se pisa ao subir de volta. */
export const ROPE_SPAWN: Point = { x: 612, y: 580 };
/** Quanto tempo a festa segura quem disse "já vou". */
const LATE_MS = 9000;
const PARTY_COLORS = [0xffb45c, 0xff8a5c, 0xffe27a, 0x8df3d4];

/** Onde cada um fica na praça nesta noite. */
export const FEAST_SPOTS: Record<string, Point> = {
  olma: { x: 502, y: 630 },
  tico: { x: 462, y: 618 },
  ysolde: { x: 526, y: 506 },
  cado: { x: 352, y: 548 },
  brisa: { x: 366, y: 588 },
  elva: { x: 396, y: 546 },
  pico: { x: 384, y: 616 },
};

/** O que a festa pede da cena da cidade. */
export interface FeastHost {
  scene: Phaser.Scene;
  hero: Hero;
  front: number;
  rope: string;
  tell: (lines: readonly DialogueLine[]) => Promise<void>;
  choose: (line: DialogueLine, options: readonly string[], isFading?: boolean) => Promise<number>;
  wait: (ms: number) => Promise<void>;
  companion: () => Companion | undefined;
  villager: (id: string) => Villager | undefined;
  look: (at: Point | undefined) => void;
  leave: () => void;
  /** A manhã seguinte: a cidade é montada de novo. */
  dawn: () => void;
}

const night = () => progressStore.getState().night;
const play = () => sessionStore.setState({ phase: 'playing' });

/** É a noite da festa: a árvore já dorme, e ainda não amanheceu. */
export const isFeastNight = () =>
  progressStore.getState().mother === 'lulled' && night() !== 'after';

/** A melhor noite. E, para quem volta sem ele, a mesma festa. */
export class Feast {
  readonly interactions: Interaction[];
  private late = LATE_MS;
  private arrow: LoneArrow | undefined;
  private hasDanced = false;
  private hasAskedTico = false;

  constructor(private readonly host: FeastHost) {
    const { scene } = host;
    lightCampfire(scene, FIRE);
    scene.add
      .image(ROPE.x + 14, ROPE.y - 2, host.rope)
      .setOrigin(0.5, 1)
      .setDepth(ROPE.y - 2);
    scene.add
      .particles(0, 0, pixelTexture(scene), {
        x: { min: 340, max: 660 },
        y: { min: 440, max: 640 },
        speedY: { min: -16, max: -5 },
        lifespan: { min: 2200, max: 4200 },
        alpha: { values: [0, 1, 1, 0] },
        scale: { min: 1, max: 2 },
        tint: PARTY_COLORS,
        blendMode: 'ADD',
        frequency: 80,
      })
      .setDepth(host.front);
    this.interactions = [
      {
        x: FIRE.x + 16,
        y: FIRE.y + 14,
        label: 'Sentar perto da fogueira',
        isActive: () => night() === 'feast',
        run: () => this.sitDown(),
      },
      {
        ...ROPE,
        label: 'Descer até a lenha',
        isActive: () => night() === 'alone' && this.late <= 0,
        run: async () => host.leave(),
      },
    ];
    scene.time.delayedCall(900, () => this.startDancing());
    if (night() === 'before' || night() === 'together')
      scene.time.delayedCall(1500, () => void this.welcome());
  }

  /** A fala de cada morador nesta noite, ou nada para ele seguir a de sempre. */
  speechOf(id: string): (() => Promise<void>) | undefined {
    if (night() === 'lost') {
      if (id === 'tico') return () => this.whereIsHe();
      return () => this.say(id === 'olma' ? stillDancing.olma : stillDancing.others);
    }
    if (id === 'runo') return () => this.say(bestNight.runo);
    if (id === 'olma') return () => this.danceWithOlma();
    if (id === 'tico') return () => this.askTico();
    if (id === 'ysolde') return () => this.say(bestNight.ysolde);
    return undefined;
  }

  update(deltaMs: number): void {
    if (night() !== 'alone') return;
    this.late -= deltaMs;
    if (this.late > 0) return;
    // A setinha treme sozinha, apontando para onde ele foi.
    this.arrow ??= new LoneArrow(this.host.scene, this.host.hero);
    this.arrow.tremble(ROPE);
  }

  private async say(lines: readonly DialogueLine[]): Promise<void> {
    await this.host.tell(lines);
    play();
  }

  private startDancing(): void {
    const { scene, villager } = this.host;
    for (const [i, id] of [
      'olma',
      'tico',
      'cado',
      'brisa',
      'elva',
      'pico',
      'runo',
      'sanna',
    ].entries()) {
      const dancer = villager(id);
      if (!dancer) continue;
      const { y } = dancer;
      scene.tweens.add({
        targets: dancer,
        y: y - 5,
        duration: 170,
        delay: i * 60,
        yoyo: true,
        repeat: -1,
        ease: 'Quad.easeOut',
      });
      scene.time.addEvent({
        delay: 680 + i * 40,
        loop: true,
        callback: () => dancer.active && dancer.setFlipX(!dancer.flipX),
      });
    }
  }

  private async welcome(): Promise<void> {
    if (sessionStore.getState().phase !== 'playing') {
      this.host.scene.time.delayedCall(300, () => void this.welcome());
      return;
    }
    progressStore.setState({ night: 'feast' });
    await this.host.tell(bestNight.arrival);
    showNotice('A melhor noite', 'Runo, Vovó Olma, Tico, a fogueira. Ninguém tem pressa.');
    play();
  }

  private async danceWithOlma(): Promise<void> {
    const { scene, hero, front, choose, wait, companion } = this.host;
    const answer = await choose(bestNight.olmaAsks, bestNight.olmaAnswers);
    if (answer !== 0) {
      await this.say(bestNight.olmaLater);
      return;
    }
    const { x, y } = hero;
    for (let i = 0; i < 16; i++) {
      hero.face((['down', 'right', 'up', 'left'] as const)[i % 4] ?? 'down');
      scene.tweens.add({ targets: hero, y: y - 7, duration: 100, yoyo: true });
      playSound(i % 3 ? 'select' : 'pop');
      playSparks(scene, { x, y: y - 28 }, PARTY_COLORS, 5, front);
      if (i % 4 === 3) companion()?.squash();
      await wait(Math.max(110, 250 - i * 11));
    }
    this.hasDanced = true;
    await this.say(bestNight.olmaWins);
  }

  private async askTico(): Promise<void> {
    const { tell, choose } = this.host;
    if (this.hasAskedTico) {
      await this.say(bestNight.tico.slice(1));
      return;
    }
    await tell(bestNight.tico);
    const answer = await choose(bestNight.ticoAsks, PROMISE);
    if (answer === 0) promise('tico');
    this.hasAskedTico = true;
    await this.say(answer === 0 ? bestNight.ticoYes : bestNight.ticoNo);
  }

  /** O placar, o telhado e a lenha. */
  private async sitDown(): Promise<void> {
    const { scene, hero, tell, choose, wait, look, companion, leave } = this.host;
    sessionStore.setState({ phase: 'cutscene' });
    const camera = scene.cameras.main;
    camera.fadeOut(500, 6, 4, 15);
    await wait(650);
    hero.setPosition(FIRE.x + 34, FIRE.y + 10).face('left');
    companion()?.comeBack({ x: FIRE.x + 12, y: FIRE.y + 16 });
    look({ x: FIRE.x + 14, y: FIRE.y - 30 });
    progressStore.setState({ guidePoints: LAST_SCORE.guide, heroPoints: LAST_SCORE.hero });
    camera.fadeIn(900, 6, 4, 15);
    await wait(1200);
    // O jogo só comenta a dança se ela aconteceu.
    await tell(
      this.hasDanced ? bestNight.score : bestNight.score.filter((_, i) => i !== 1 && i !== 2),
    );
    await wait(1500);
    const answer = await choose(bestNight.woodAsks, bestNight.woodAnswers);
    look(undefined);
    if (answer === 0) {
      progressStore.setState({ night: 'together' });
      play();
      leave();
      return;
    }
    const friend = companion();
    await friend?.guide.walkTo({ x: 520, y: 616 });
    await friend?.guide.walkTo(ROPE);
    friend?.hide();
    progressStore.setState({ night: 'alone' });
    play();
  }

  /** O Cláudio esquenta na mão do herói, com a cor da setinha. */
  private async wakeStone(): Promise<void> {
    const { scene, hero, front, wait } = this.host;
    playSound('heart');
    const light = addGlow(scene, hero.x, hero.y - 12, {
      radius: 60,
      alpha: 0,
      depth: front,
      color: GOLD,
    });
    scene.tweens.add({ targets: light, alpha: 0.9, duration: 1300, ease: 'Sine.easeIn' });
    await wait(1400);
    scene.cameras.main.shake(500, 0.004);
    playSound('shimmer');
    for (const radius of [60, 120, 200]) {
      addPulse(scene, hero.x, hero.y - 14, { radius, depth: front, color: GOLD });
      await wait(220);
    }
    scene.tweens.add({
      targets: light,
      alpha: 0,
      duration: 900,
      onComplete: () => light.destroy(),
    });
    await wait(700);
  }

  /** As respostas se apagam antes de ele conseguir dizer, e ficam vazias. */
  private async whereIsHe(): Promise<void> {
    const { scene, hero, choose, tell, wait, dawn } = this.host;
    await choose(stillDancing.tico, stillDancing.answers, true);
    sessionStore.setState({ phase: 'cutscene' });
    await wait(1400);
    const camera = scene.cameras.main;
    camera.fadeOut(2200, 6, 4, 15);
    await wait(2600);
    cutsceneStore.setState({
      active: true,
      canSkip: false,
      subtitle: { text: stillDancing.dawn, isCaption: true },
    });
    await wait(3000);
    cutsceneStore.setState({ active: false, subtitle: null });
    hero.setPosition(FIRE.x + 34, FIRE.y + 10).face('down');
    camera.fadeIn(1500, 6, 4, 15);
    await wait(1700);
    const arrow = new LoneArrow(scene, hero);
    playSound('shimmer');
    const glimmer = arrow.glimmer();
    await wait(500);
    await tell(stillDancing.voice);
    await glimmer;
    arrow.destroy();
    await wait(900);
    await tell(stillDancing.answer);
    await this.wakeStone();
    camera.fadeOut(1400, 6, 4, 15);
    await wait(1600);
    progressStore.setState({ night: 'after' });
    dawn();
    const { bondSkill } = heroClass();
    showNotice(bondSkill.name, `${bondSkill.description} {Aperte [bond]|Toque na pedra}.`);
  }
}
