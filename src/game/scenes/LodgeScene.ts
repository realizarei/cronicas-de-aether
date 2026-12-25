import { lodgeLines } from '@/content/dialogues/chapterSix';
import type { Npc } from '@/content/npcs/types';
import type { Point } from '@/core/movement/ellipse';
import { setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { brasaArt } from '../brasa/art';
import { Hound } from '../brasa/Hound';
import { heroClass } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { Villager } from '../entities/Villager';
import { AdventureScene } from './AdventureScene';

const LODGE = { name: 'Hospedaria', width: 480, height: 340 };
const NAYA: Npc = { id: 'naya', name: 'Naya', x: 0, y: 0, talks: [] };
const YOURS = { x: 138, y: 202 };
const HERS = { x: 346, y: 202 };
const ROOM = { x: 240, y: 158 };

/** De madrugada, o Carvão leva o herói até uma cama que ninguém usou. */
export class LodgeScene extends AdventureScene {
  protected readonly area = LODGE;
  protected override readonly respawn = 'Lodge';

  constructor() {
    super('Lodge');
  }

  override preload(): void {
    super.preload();
    for (const name of ['room', 'bed-hers', 'bed-yours', 'loaf'])
      this.load.image(brasaArt(name), `assets/brasa/${name}.png`);
    Hound.preload(this);
    Villager.preload(this, NAYA);
  }

  protected spawnPoint(): Point {
    return YOURS;
  }

  protected resolveCollision(): Point {
    return { x: this.hero.x, y: this.hero.y };
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    this.hound?.destroy();
    this.hound = undefined;
    this.add.rectangle(0, 0, 480, 340, 0x0a0812).setOrigin(0);
    this.add.image(ROOM.x, ROOM.y, brasaArt('room'));
    this.add
      .image(YOURS.x, YOURS.y, brasaArt('bed-yours'))
      .setOrigin(0.5, 1)
      .setDepth(YOURS.y - 50);
    this.add
      .image(HERS.x, HERS.y, brasaArt('bed-hers'))
      .setOrigin(0.5, 1)
      .setDepth(HERS.y - 50);
    addGlow(this, ROOM.x, 74, { radius: 90, alpha: 0.4, depth: 2, color: 0xff8a3c });
    this.focus = { x: 240, y: 176 };
    this.interactions = [];
    this.time.delayedCall(500, () => void this.night());
  }

  protected tick(): void {}

  protected override settle(deltaMs: number): void {
    this.dog?.breathe(deltaMs);
  }

  private dog: Hound | undefined;

  private async night(): Promise<void> {
    // Quem recarregou depois do pão já viveu esta noite: a história segue lá fora.
    if (progressStore.getState().brasa === 'told') {
      this.leave();
      return;
    }
    sessionStore.setState({ phase: 'cutscene' });
    const { hero } = this;
    const dark = this.add
      .rectangle(0, 0, 480, 340, 0x0a0a2c, 0.62)
      .setOrigin(0)
      .setDepth(this.front - 2);
    hero.setPosition(YOURS.x, YOURS.y - 40).face('down');
    hero.setDepth(YOURS.y);
    const dog = new Hound(this, { x: 218, y: 214 });
    this.dog = dog;
    dog.act('lie', hero);
    await this.wait(2200);
    dog.act('sit', hero);
    playSound('pop');
    await this.wait(900);
    await dog.runTo({ x: YOURS.x + 52, y: YOURS.y + 2 }, 110);
    dog.act('sit', hero);
    await this.tell(lodgeLines.wakes);
    sessionStore.setState({ phase: 'cutscene' });
    await hero.walkTo(YOURS.x + 44, YOURS.y + 22);
    await dog.runTo({ x: HERS.x - 58, y: HERS.y + 14 }, 90);
    dog.act('sit', { x: HERS.x, y: HERS.y });
    await hero.walkTo(HERS.x - 44, HERS.y + 22);
    hero.face('right');
    this.tweens.add({
      targets: this.cameras.main,
      zoom: 1.5,
      duration: 1700,
      ease: 'Sine.easeInOut',
    });
    this.focus = { x: HERS.x - 16, y: HERS.y - 12 };
    await this.wait(2300);
    playSound('heart');
    await this.tell(lodgeLines.bed);
    sessionStore.setState({ phase: 'cutscene' });
    dog.act('growl', { x: 480, y: 0 });
    await this.wait(1700);
    this.cameras.main.fadeOut(1000, 6, 4, 14);
    await this.wait(1300);
    // De manhã.
    dark.destroy();
    this.cameras.main.setZoom(1);
    this.focus = { x: 240, y: 176 };
    hero.setPosition(196, 224).face('right');
    dog.settleAt({ x: 150, y: 232 });
    dog.act('growl', { x: 480, y: 0 });
    const naya = new Villager(this, { ...NAYA, x: 440, y: 226 });
    setSceneSong('brasaforte');
    this.cameras.main.fadeIn(900, 255, 226, 180);
    await this.wait(700);
    await naya.walkTo({ x: 252, y: 226 });
    naya.face('left');
    this.add.image(236, 204, brasaArt('loaf')).setDepth(240);
    await this.tell(lodgeLines.bread);
    progressStore.setState({ brasa: 'told' });
    sessionStore.setState({ phase: 'cutscene' });
    playSound('skill');
    for (const radius of [50, 100])
      addPulse(this, hero.x, hero.y - 14, { radius, depth: this.front, color: 0xffb040 });
    const { forgeSkill } = heroClass();
    showNotice(forgeSkill.name, `${forgeSkill.description} {Aperte [forge]|Toque na brasa}.`);
    await this.wait(4600);
    this.cameras.main.fadeOut(600, 10, 6, 14);
    await this.wait(700);
    this.leave();
  }

  private leave(): void {
    this.scene.start('Brasaforte', { arrival: 'lowered' });
  }
}
