import type * as Phaser from 'phaser';
import {
  ashLabels,
  cries,
  cutShort,
  type Neighbor,
  rescued,
} from '@/content/dialogues/chapterFive';
import { auroraNpcs } from '@/content/npcs/aurora';
import type { Hit } from '@/core/combat/types';
import type { DialogueLine } from '@/core/dialogue/types';
import type { Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow, GOLD } from '../effects/light';
import { Villager } from '../entities/Villager';
import type { Barks } from '../systems/Barks';
import { ashArt, EMBERS } from './Blaze';
import { SHADE, Shade } from './Shade';

export const SPOTS: Record<Neighbor, Point> = {
  bram: { x: 322, y: 528 },
  ivo: { x: 600, y: 930 },
  mercador: { x: 822, y: 712 },
};
const SAFE: Point = { x: 600, y: 420 };
const BEAM_BLOWS = 7;
const HEAVES = 5;
const CRY_EVERY = 5200;
const NEEDED = 2;

export interface RescueHost {
  scene: Phaser.Scene;
  hero: Target;
  barks: Barks;
  front: number;
  resolve: (point: Point) => Point;
  tell: (lines: readonly DialogueLine[]) => Promise<void>;
  wait: (ms: number) => Promise<void>;
  resume: () => void;
  reward: (xp: number) => void;
  /** Salvou dois. O terceiro não deu tempo. */
  onOver: (lost: Neighbor) => void;
}

/** Bram na forja, Ivo no portão e o Mercador debaixo do telhado. Dá tempo de salvar dois. */
export class Rescues {
  shades: Shade[] = [];
  readonly beam: Target;
  private readonly left = new Set<Neighbor>(['bram', 'ivo', 'mercador']);
  private readonly people = new Map<Neighbor, Villager>();
  private beamImage: Phaser.GameObjects.Image;
  private heapImage: Phaser.GameObjects.Image;
  private blows = BEAM_BLOWS;
  private heaves = 0;
  private cryIn = 2600;
  private turn = 0;
  private isBusy = false;

  constructor(private readonly host: RescueHost) {
    const { scene } = host;
    for (const id of this.left) {
      const npc = auroraNpcs.find((one) => one.id === id);
      if (!npc) continue;
      const person = new Villager(scene, { ...npc, ...SPOTS[id] });
      person.setVisible(id === 'ivo');
      this.people.set(id, person);
    }
    const { bram, mercador, ivo } = SPOTS;
    this.beamImage = scene.add
      .image(bram.x, bram.y + 4, ashArt('beam'))
      .setOrigin(0.5, 1)
      .setDepth(bram.y + 4);
    this.heapImage = scene.add
      .image(mercador.x, mercador.y + 10, ashArt('heap'))
      .setOrigin(0.5, 1)
      .setDepth(mercador.y + 10);
    this.beam = {
      center: { x: bram.x, y: bram.y - 16 },
      radius: 30,
      get alive() {
        return true;
      },
      hurt: (hit) => this.hitBeam(hit),
    };
    for (let i = 0; i < 5; i++) {
      const a = Math.PI + (i / 4) * Math.PI;
      this.addShade({ x: ivo.x + Math.cos(a) * 74, y: ivo.y + Math.sin(a) * 52 - 8 }, ivo);
    }
    for (const at of [
      { x: 430, y: 590 },
      { x: 380, y: 640 },
      { x: 742, y: 748 },
      { x: 900, y: 760 },
      { x: 596, y: 780 },
    ])
      this.addShade(at);
  }

  get targets(): readonly Target[] {
    return this.left.has('bram') ? [...this.shades, this.beam] : this.shades;
  }

  get interaction() {
    const { mercador } = SPOTS;
    return {
      x: mercador.x,
      y: mercador.y + 22,
      label: ashLabels.heap,
      isActive: () => this.left.has('mercador') && !this.isBusy && this.left.size > 1,
      run: () => this.heave(),
    };
  }

  update(deltaMs: number): void {
    this.shades = this.shades.filter((shade) => shade.update(deltaMs));
    if (this.left.size < NEEDED || this.isBusy) return;
    this.cryIn -= deltaMs;
    if (this.cryIn > 0 || this.host.barks.isBusy) return;
    this.cryIn = CRY_EVERY;
    const who = [...this.left][this.turn % this.left.size];
    const lines = who && cries[who];
    if (who && lines)
      this.cry(who, lines[Math.min(lines.length - 1, Math.floor(this.turn / 3))] ?? '');
    this.turn += 1;
  }

  /** O grito vem do lado em que a pessoa está. */
  private cry(who: Neighbor, text: string): void {
    const { scene, barks } = this.host;
    const speaker = this.people.get(who)?.npc.name ?? '';
    barks.play([{ speaker, text }]);
    const { x, y } = SPOTS[who];
    const { scrollX, scrollY, width, height } = scene.cameras.main;
    const at = {
      x: Math.max(scrollX + 40, Math.min(scrollX + width - 40, x)),
      y: Math.max(scrollY + 60, Math.min(scrollY + height - 60, y - 30)),
    };
    floatText(scene, at, '!', '#ffb040', true);
  }

  private addShade(at: Point, prey?: Point): void {
    const { scene, hero, resolve, reward } = this.host;
    this.shades.push(
      new Shade(
        scene,
        at,
        hero,
        resolve,
        () => {
          reward(SHADE.xp);
          const around = this.shades.filter(
            (one) => one.alive && Math.hypot(one.center.x - 600, one.center.y - 910) < 190,
          );
          // Quando só sobra um, já não dá tempo.
          if (this.left.has('ivo') && this.left.size >= NEEDED && !around.length)
            void this.save('ivo');
        },
        prey,
      ),
    );
  }

  private hitBeam({ critical }: Hit): void {
    if (this.isBusy) return;
    this.blows -= critical ? 2 : 1;
    const { scene } = this.host;
    playSound('stomp');
    playSparks(scene, this.beam.center, [...EMBERS, 0x46354a], 12, SPOTS.bram.y + 20);
    scene.tweens.add({ targets: this.beamImage, x: SPOTS.bram.x + 3, duration: 40, yoyo: true });
    if (this.blows > 0) return;
    this.beamImage.destroy();
    playSparks(scene, this.beam.center, [0x6d5560, 0x46354a, 0xf0603a], 40, SPOTS.bram.y + 20);
    void this.save('bram');
  }

  private async heave(): Promise<void> {
    const { scene, resume } = this.host;
    this.heaves += 1;
    playSound('stomp');
    const { x, y } = SPOTS.mercador;
    playSparks(scene, { x, y: y - 10 }, [0x7a6672, 0x54424f, 0xf0603a], 16, y + 20);
    scene.tweens.add({ targets: this.heapImage, y: '-=5', angle: 2, duration: 130, yoyo: true });
    floatText(
      scene,
      { x, y: y - 50 },
      ['Força!', 'Vai...!', 'Mais um pouco!', 'Vai, VAI!'][this.heaves % 4] ?? '',
      '#ffe07a',
      true,
    );
    if (this.heaves < HEAVES) {
      resume();
      return;
    }
    scene.tweens.add({ targets: this.heapImage, alpha: 0, x: x + 40, duration: 400 });
    await this.save('mercador');
  }

  private async save(who: Neighbor): Promise<void> {
    if (!this.left.delete(who)) return;
    this.isBusy = true;
    const { tell, wait, resume, reward, barks } = this.host;
    barks.hush();
    const person = this.people.get(who);
    person?.setVisible(true);
    person?.lookAt(this.host.hero.center);
    await wait(400);
    await tell(rescued[who]);
    reward(70);
    if (person) void this.sendAway(person);
    const isLast = this.left.size < NEEDED;
    if (!isLast) {
      this.isBusy = false;
      this.cryIn = 3000;
      resume();
      return;
    }
    await this.loseLast();
  }

  /** Corre para longe e some na fumaça. */
  private async sendAway(person: Villager): Promise<void> {
    const { scene, wait } = this.host;
    void person.walkTo(SAFE);
    await wait(900);
    scene.tweens.add({ targets: person, alpha: 0, duration: 700 });
    await wait(750);
    person.leave();
  }

  /** O terceiro grito para no meio. Ninguém explica. */
  private async loseLast(): Promise<void> {
    const [lost] = [...this.left];
    if (!lost) return;
    const { scene, wait, barks, resume, front, onOver } = this.host;
    resume();
    await wait(1500);
    this.cry(lost, cutShort[lost]);
    await wait(2300);
    barks.hush();
    for (const shade of this.shades) shade.melt();
    const { x, y } = SPOTS[lost];
    this.people.get(lost)?.leave();
    this.people.delete(lost);
    const light = addGlow(scene, x, y - 20, {
      radius: 22,
      alpha: 1,
      depth: front + 1,
      color: GOLD,
    });
    scene.tweens.add({ targets: light, y: y - 70, duration: 1400, ease: 'Sine.easeOut' });
    await wait(1500);
    scene.tweens.add({
      targets: light,
      x: 600,
      y: 470,
      duration: 1700,
      ease: 'Sine.easeIn',
      onComplete: () => light.destroy(),
    });
    onOver(lost);
  }
}
