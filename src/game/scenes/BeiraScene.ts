import type * as Phaser from 'phaser';
import { beiraLines, girlTalks, skyLabels } from '@/content/dialogues/chapterSeven';
import { BEIRA, BEIRA_HOUSES } from '@/content/maps/altoraio';
import { beirinha } from '@/content/npcs/altoraio';
import { type Ellipse, keepInside, keepOutside, type Point } from '@/core/movement/ellipse';
import { inset } from '@/core/movement/walkways';
import { setMuffled } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { Villager } from '../entities/Villager';
import { KITE_COUNT, skyArt } from '../sky/art';
import { Partner } from '../systems/Partner';
import { AdventureScene } from './AdventureScene';

const FLOOR = inset(BEIRA.room, 14);
const HOUSES: Ellipse[] = BEIRA_HOUSES.map(({ x, y }) => ({ x, y: y - 12, rx: 40, ry: 15 }));
/** As casas que não aguentaram, quando o jogador foi atrás do pedaço primeiro. */
const LOST = [1, 3];

/** Beira, a vila que sobrou, numa chuva de pipas. */
export class BeiraScene extends AdventureScene {
  protected readonly area = BEIRA;
  protected override readonly respawn = 'Beira';
  private partner: Partner | undefined;
  private isBusy = false;

  constructor() {
    super('Beira');
  }

  override preload(): void {
    super.preload();
    for (const name of ['beira', 'beira-house', 'beira-broken', 'letter'])
      this.load.image(skyArt(name), `assets/sky/${name}.png`);
    Partner.preload(this);
    Villager.preload(this, beirinha);
  }

  protected spawnPoint(): Point {
    return BEIRA.spawn;
  }

  protected resolveCollision(point: Point): Point {
    let position = keepInside(point, FLOOR);
    for (const house of HOUSES) position = keepOutside(position, house);
    return keepInside(position, FLOOR);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    heroVitals.restore();
    this.isBusy = false;
    this.events.once('shutdown', () => setMuffled(false));
    this.add.image(0, 0, skyArt('beira')).setOrigin(0);
    const isBroken = progressStore.getState().beira === 'broken';
    for (const [i, { x, y }] of BEIRA_HOUSES.entries()) {
      const isLost = isBroken && LOST.includes(i);
      this.add
        .image(x, y, skyArt(isLost ? 'beira-broken' : 'beira-house'))
        .setOrigin(0.5, 1)
        .setDepth(y);
      if (!isLost)
        addGlow(this, x, y - 30, { radius: 56, alpha: 0.5, depth: y + 1, color: 0xffc070 });
    }
    this.partner = Partner.join(this, this.hero, this.barks);
    this.interactions = [
      this.addVillager({ ...beirinha, x: 424, y: 338 }, async () => {
        await this.tell(girlTalks.after);
        sessionStore.setState({ phase: 'playing' });
      }),
      {
        ...BEIRA.exit,
        label: skyLabels.back,
        run: async () => this.leaveTo('Altoraio', 'returned'),
      },
    ];
    this.rainKites(progressStore.getState().altoraio === 'told' ? 14 : 46);
  }

  protected tick(deltaMs: number): void {
    this.partner?.update(deltaMs, this.hero, []);
    this.growlTarget = this.partner?.villager;
    if (progressStore.getState().altoraio === 'defeated' && !this.isBusy) void this.celebrate();
  }

  private rainKites(count: number): void {
    for (let i = 0; i < count; i++) {
      const kite = this.add.image(0, 0, skyArt('kites'), i % KITE_COUNT).setDepth(this.front - 2);
      const drop = () => {
        const x = 60 + Math.random() * (BEIRA.width - 120);
        kite.setPosition(x, -40).setScale(0.6 + Math.random() * 0.5);
        this.tweens.add({
          targets: kite,
          x: x + (Math.random() - 0.5) * 200,
          y: BEIRA.height + 40,
          duration: 6500 + Math.random() * 5000,
          delay: Math.random() * 5000,
          onComplete: drop,
        });
      };
      drop();
      this.tweens.add({
        targets: kite,
        angle: { from: -24, to: 24 },
        duration: 900 + Math.random() * 700,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  private async celebrate(): Promise<void> {
    this.isBusy = true;
    const { hero, partner } = this;
    sessionStore.setState({ phase: 'cutscene' });
    partner?.hold(true);
    const naya = partner?.villager;
    naya?.settleAt({ x: hero.x - 62, y: hero.y + 8 });
    this.hound?.settleAt({ x: hero.x - 104, y: hero.y + 34 });
    this.hound?.act('sit', hero);
    const girl = this.villagerOf('beirinha');
    this.focus = { x: hero.x, y: hero.y - 46 };
    await this.wait(1600);
    await girl?.walkTo({ x: hero.x + 34, y: hero.y + 2 });
    girl?.face('left');
    hero.face('right');
    await this.tell(beiraLines.looked);
    sessionStore.setState({ phase: 'cutscene' });
    await this.wait(900);
    if (progressStore.getState().beira === 'broken') {
      await this.tell(beiraLines.broken);
      sessionStore.setState({ phase: 'cutscene' });
    }
    await this.dropLetter(naya);
    await this.givePrize();
    if (girl) this.moveVillager('beirinha', { x: 424, y: 338 }, true);
    partner?.hold(false);
    this.hound?.act(null);
    this.focus = undefined;
    sessionStore.setState({ phase: 'playing' });
    this.isBusy = false;
  }

  /** “Irmão, o bolo queimou de novo.” E, por um segundo, Naya olha para a carta com fome. */
  private async dropLetter(naya: Villager | undefined): Promise<void> {
    const { hero } = this;
    const letter = this.add
      .image(hero.x - 40, hero.y - 190, skyArt('letter'))
      .setDepth(this.front - 1);
    this.tweens.add({
      targets: letter,
      angle: { from: -26, to: 26 },
      duration: 520,
      yoyo: true,
      repeat: 3,
    });
    this.tweens.add({
      targets: letter,
      x: hero.x,
      y: hero.y - 18,
      duration: 3200,
      ease: 'Sine.easeInOut',
    });
    await this.wait(3300);
    hero.face('down');
    playSound('select');
    await this.tell(beiraLines.letter.slice(0, 2));
    sessionStore.setState({ phase: 'cutscene' });
    naya?.face('right');
    await this.tell(beiraLines.letter.slice(2));
    sessionStore.setState({ phase: 'cutscene' });
    if (naya) {
      setMuffled(true);
      this.focus = { x: naya.x + 10, y: naya.y - 12 };
      this.tweens.add({
        targets: this.cameras.main,
        zoom: 2,
        duration: 500,
        ease: 'Sine.easeInOut',
      });
      await this.wait(1700);
      naya.face('down');
      setMuffled(false);
      this.tweens.add({ targets: this.cameras.main, zoom: 1, duration: 400 });
      await this.wait(500);
    }
    this.tweens.add({ targets: letter, alpha: 0, duration: 400 });
    this.focus = { x: hero.x, y: hero.y - 46 };
    await this.wait(400);
  }

  private async givePrize(): Promise<void> {
    const { hero } = this;
    progressStore.setState({ altoraio: 'told' });
    playSound('skill');
    const kite: Phaser.GameObjects.Image = this.add
      .image(hero.x, hero.y - 150, skyArt('kites'), 1)
      .setScale(1.5)
      .setDepth(this.front);
    this.tweens.add({ targets: kite, y: hero.y - 58, duration: 1100, ease: 'Sine.easeOut' });
    await this.wait(1200);
    addPulse(this, hero.x, hero.y - 20, { radius: 100, depth: this.front, color: 0xffe27a });
    this.tweens.add({ targets: kite, alpha: 0, duration: 500 });
    showNotice(beiraLines.glide.title, beiraLines.glide.text);
    await this.wait(2600);
    kite.destroy();
  }
}
