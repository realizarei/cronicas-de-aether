import type * as Phaser from 'phaser';
import { PROMISE } from '@/content/dialogues/chapterOne';
import { afternoon } from '@/content/dialogues/chapterThree';
import type { DialogueLine } from '@/core/dialogue/types';
import type { Point } from '@/core/movement/ellipse';
import { setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { gainItem, progressStore, promise } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import type { Hero } from '../entities/Hero';
import type { Villager } from '../entities/Villager';
import { ambarraArt } from './art';

const FIRE = [0xfff3b0, 0xffb347, 0xe8623a];
const LANES = [462, 500, 540];
const RACE = { from: 962, to: 616, ms: 5200 };

export interface AfternoonHost {
  scene: Phaser.Scene;
  hero: Hero;
  front: number;
  tell: (lines: readonly DialogueLine[]) => Promise<void>;
  choose: (line: DialogueLine, options: readonly string[]) => Promise<number>;
  wait: (ms: number) => Promise<void>;
  villager: (id: string) => Villager | undefined;
  look: (at: Point | undefined) => void;
}

/** Naya percebe, não pergunta nada, e arrasta o herói pelo bazar. */
export class Afternoon {
  constructor(private readonly host: AfternoonHost) {}

  async run(): Promise<void> {
    const { tell, look } = this.host;
    await tell(afternoon.invites);
    setSceneSong('afternoon');
    await this.pepper();
    await this.race();
    await this.mannequin();
    await this.tea();
    look(undefined);
  }

  /** Troca de lugar com a tela apagada. */
  private async cut(hero: Point, naya: Point, look: Point): Promise<void> {
    const { scene, wait, villager } = this.host;
    sessionStore.setState({ phase: 'cutscene' });
    const camera = scene.cameras.main;
    camera.fadeOut(320, 13, 10, 34);
    await wait(420);
    this.host.hero.setPosition(hero.x, hero.y);
    villager('naya')?.settleAt(naya);
    this.host.look(look);
    await wait(500);
    camera.fadeIn(420, 13, 10, 34);
    await wait(600);
  }

  private async pepper(): Promise<void> {
    const { scene, hero, front, tell, choose, wait, villager } = this.host;
    await this.cut({ x: 462, y: 930 }, { x: 494, y: 932 }, { x: 470, y: 890 });
    hero.face('up');
    const naya = villager('naya');
    naya?.face('up');
    const answer = await choose(afternoon.pepperAsks, afternoon.pepperAnswers);
    sessionStore.setState({ phase: 'cutscene' });
    const eater = answer === 0 ? hero : (naya ?? hero);
    playSound('pop');
    await wait(700);
    for (let i = 0; i < 14; i++) {
      playSparks(scene, { x: eater.x, y: eater.y - 26 }, FIRE, 8, front);
      scene.tweens.add({ targets: eater, x: eater.x + (i % 2 ? 3 : -3), duration: 50, yoyo: true });
      if (i % 4 === 0) playSound('skill');
      await wait(95);
    }
    await tell(answer === 0 ? afternoon.pepperHero : afternoon.pepperNaya);
  }

  /** Três tapetes, uma rua, e uma criança que carrega água todo dia. */
  private async race(): Promise<void> {
    const { scene, hero, front, tell, wait, villager, look } = this.host;
    const [left = 0, middle = 0, right = 0] = LANES;
    await this.cut({ x: middle, y: RACE.from }, { x: right, y: RACE.from }, { x: middle, y: 900 });
    const [naya, nuri] = [villager('naya'), villager('nuri')];
    const home = nuri && { x: nuri.x, y: nuri.y };
    nuri?.settleAt({ x: left, y: RACE.from });
    const riders = [nuri, hero, naya].map((rider, i) => ({
      rider,
      x: LANES[i] ?? middle,
      rug: scene.add
        .image(LANES[i] ?? middle, RACE.from + 6, ambarraArt('carpet'))
        .setDepth(RACE.from - 1)
        .setTint([0xffffff, 0xffc0c0, 0xc0e0ff][i] ?? 0xffffff),
    }));
    hero.face('up');
    naya?.face('up');
    nuri?.face('up');
    await tell(afternoon.race);
    sessionStore.setState({ phase: 'cutscene' });
    playSound('wind');
    await new Promise<void>((resolve) => {
      scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: RACE.ms,
        onUpdate: (tween) => {
          const t = tween.getValue() ?? 1;
          const places = [Math.min(1, t * 1.35) ** 1.1, t * 0.74 + Math.sin(t * 9) * 0.05, t * 0.8];
          riders.forEach(({ rider, rug, x }, i) => {
            const y = RACE.from + (RACE.to - RACE.from) * Math.max(0, places[i] ?? 0);
            // Só um dos três sabe dirigir.
            const sway = Math.sin(t * (i ? 26 : 9) + i * 2) * (i ? 13 : 2);
            rug
              .setPosition(x + sway, y + 6)
              .setAngle(sway * 0.9)
              .setDepth(front - 2);
            rider?.setPosition(x + sway, y).setDepth(front - 1);
          });
          look({ x: middle, y: hero.y - 40 });
          if (Math.random() < 0.3)
            playSparks(scene, { x: hero.x, y: hero.y + 8 }, [0xffe29a, 0xe8a254], 2, front - 3);
        },
        onComplete: () => resolve(),
      });
    });
    scene.cameras.main.shake(300, 0.008);
    playSound('stomp');
    playSparks(scene, hero, [0xffe29a, 0xe8a254, 0xffffff], 40, front);
    scene.tweens.add({
      targets: hero,
      angle: 360,
      duration: 500,
      onComplete: () => hero.setAngle(0),
    });
    await wait(900);
    await tell(afternoon.raceLost);
    for (const { rug } of riders) rug.destroy();
    for (const { rider } of riders)
      if (rider !== hero) (rider as Villager | undefined)?.settleShadow();
    if (home) nuri?.settleAt(home);
  }

  private async mannequin(): Promise<void> {
    const { scene, hero, front, tell, wait, villager } = this.host;
    await this.cut({ x: 470, y: 850 }, { x: 500, y: 846 }, { x: 470, y: 806 });
    const doll = scene.add.image(526, 836, ambarraArt('mannequin')).setOrigin(0.5, 1).setDepth(836);
    hero.face('left');
    await tell(afternoon.farah.slice(0, 1));
    sessionStore.setState({ phase: 'cutscene' });
    const naya = villager('naya');
    naya?.face('right');
    await wait(350);
    if (naya) scene.tweens.add({ targets: naya, y: naya.y - 12, duration: 120, yoyo: true });
    scene.tweens.add({ targets: doll, angle: 92, duration: 420, ease: 'Bounce.easeOut' });
    await wait(430);
    playSound('stomp');
    scene.cameras.main.shake(200, 0.007);
    playSparks(scene, { x: 560, y: 836 }, [0xf4e6cc, 0xff8a63, 0x7ff0dc], 34, front);
    await wait(700);
    await tell(afternoon.farah.slice(1));
    doll.destroy();
  }

  /** Três xícaras, uma delas para a pedra. */
  private async tea(): Promise<void> {
    const { hero, tell, choose, wait, villager } = this.host;
    await this.cut({ x: 770, y: 476 }, { x: 836, y: 478 }, { x: 802, y: 446 });
    const [naya, nuri] = [villager('naya'), villager('nuri')];
    hero.face('right');
    naya?.face('left');
    villager('samir')?.face('down');
    await tell(afternoon.tea);
    await wait(700);
    await tell(afternoon.napkin);
    playSound('shimmer');
    gainItem('guardanapo');
    showNotice('Guardanapo da Naya', 'Tem um peixinho no canto.');
    sessionStore.setState({ phase: 'cutscene' });
    await wait(2300);
    const home = nuri && { x: nuri.x, y: nuri.y };
    nuri?.settleAt({ x: 800, y: 560 });
    await nuri?.walkTo({ x: 802, y: 500 });
    nuri?.face('up');
    await tell(afternoon.letter);
    const answer = await choose(afternoon.samirAsks, PROMISE);
    if (answer === 0) promise('samir');
    progressStore.setState({ tea: 'done' });
    if (home) nuri?.settleAt(home);
  }
}
