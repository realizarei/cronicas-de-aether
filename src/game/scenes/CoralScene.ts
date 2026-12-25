import type * as Phaser from 'phaser';
import { nacarAsks } from '@/content/dialogues/chapterFour';
import { PROMISE } from '@/content/dialogues/chapterOne';
import {
  coralLabels,
  HOUSE,
  houseLines,
  knotLines,
  knotWhispers,
  madreperolaTalks,
  sproutLines,
  urchinTip,
} from '@/content/dialogues/coral';
import {
  ANEMONES,
  CORAL_FLOOR,
  CORAL_PROPS,
  CORAL_VILLAGE,
  KNOTS,
  type Knot,
  TERRACES,
  URCHINS,
} from '@/content/maps/coralVillage';
import { coralNpcs, nacar } from '@/content/npcs/coralVillage';
import type { Ellipse, Point } from '@/core/movement/ellipse';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import {
  breakKnot,
  isBlessedByMaresia,
  progressStore,
  promise,
} from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow, addPulse } from '../effects/light';
import { Villager } from '../entities/Villager';
import { CORAL_COLORS, seaArt } from '../sea/art';
import { CoralKnot } from '../sea/CoralKnot';
import { Swimmer } from '../sea/Swimmer';
import { Tide } from '../sea/Tide';
import { Urchin } from '../sea/Urchin';
import { Partner } from '../systems/Partner';
import { AdventureScene, type Arrival } from './AdventureScene';
import { BUMPERS, isOnTerrace, resolveCoralCollision, URCHIN_TABLE } from './coralLayout';

const SWIM_SPEED = 0.8;
const KNOT_XP = 90;
const TRUTH_XP = 260;
const WARM = 0xffd27a;
const ANEMONE_FRAME = { frameWidth: 56, frameHeight: 48 };
const state = () => progressStore.getState().coral;

/** Vila de Coral: as casas crescem do jeito de quem mora nelas, e uma delas se fechou. */
export class CoralScene extends AdventureScene {
  protected readonly area = CORAL_VILLAGE;
  protected override readonly respawn = 'Coral';
  private tide!: Tide;
  private swimmer!: Swimmer;
  private partner: Partner | undefined;
  private partnerSwim: Swimmer | undefined;
  private house!: Phaser.GameObjects.Image;
  private knots: CoralKnot[] = [];
  private urchins: Urchin[] = [];
  private anemones: Phaser.GameObjects.Sprite[] = [];
  /** O aviso de como rolar ouriço aparece uma vez só. */
  private hasRolled = false;

  constructor() {
    super('Coral');
  }

  override preload(): void {
    super.preload();
    const kinds = [
      'village',
      'water',
      'house-shut',
      'house-bloom',
      'sprout',
      'rubble',
      ...[0, 1, 2].map((i) => `knot-${i}`),
      ...TERRACES.map((_, i) => `terrace-${i}`),
      ...[...CORAL_FLOOR, ...CORAL_PROPS].map(({ kind }) => kind),
    ];
    for (const kind of new Set(kinds)) this.load.image(seaArt(kind), `assets/sea/${kind}.png`);
    Partner.preload(this);
    this.load.spritesheet(seaArt('urchin'), 'assets/sea/urchin.png', Urchin.FRAME);
    this.load.spritesheet(seaArt('anemone'), 'assets/sea/anemone.png', ANEMONE_FRAME);
    for (const npc of [...coralNpcs, nacar]) Villager.preload(this, npc);
  }

  protected spawnPoint(_arrival: Arrival): Point {
    return CORAL_VILLAGE.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return resolveCoralCollision(point);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return this.urchins;
  }

  protected buildWorld(): void {
    heroVitals.restore();
    const { knots } = progressStore.getState();
    this.hasRolled = knots.length > 0;
    if (state() === 'unseen') progressStore.setState({ coral: 'arrived' });
    // Quem saiu no meio do último sussurro encontra a casa já aberta.
    if (knots.length >= KNOTS.length && ['arrived', 'asked'].includes(state()))
      progressStore.setState({ coral: 'open' });
    this.drawVillage();
    this.tide = new Tide(this, CORAL_VILLAGE, 0, this.front);
    this.swimmer = new Swimmer(this, this.hero);
    this.partner = Partner.join(this, this.hero, this.barks);
    this.partnerSwim = this.partner && new Swimmer(this, this.partner.villager);
    this.placeKnots();
    const { house, sprout } = CORAL_VILLAGE;
    const isTold = state() === 'told';
    this.interactions = [
      ...coralNpcs.map((npc) =>
        this.addVillager(npc, npc.id === 'madreperola' ? () => this.talkToElder() : undefined),
      ),
      ...(isTold
        ? [
            this.addVillager(nacar, () => this.talk(nacar.name, houseLines.after.slice(1))),
            {
              x: sprout.x,
              y: sprout.y + 10,
              label: coralLabels.sprout,
              run: () => this.talk('', sproutLines),
            },
          ]
        : [
            {
              x: house.x,
              y: house.y + 14,
              label: coralLabels.house,
              run: () =>
                state() === 'open' ? this.hearTruth() : this.talk(HOUSE, houseLines.shut),
            },
          ]),
      ...this.knots.map((knot) => ({
        x: knot.knot.x,
        y: knot.knot.y + 6,
        label: coralLabels.knot,
        isActive: () => !knot.isBroken && state() === 'asked',
        run: () => this.talk('', knotLines),
      })),
    ];
  }

  protected tick(deltaMs: number): void {
    this.tide.update(deltaMs);
    const depth = isOnTerrace(this.hero) ? 0 : this.tide.level;
    this.swimmer.update(deltaMs, depth);
    this.controller.wading = depth > 0.5 && !isBlessedByMaresia() ? SWIM_SPEED : 1;
    this.moveUrchins(deltaMs);
    this.partner?.update(deltaMs, this.hero, []);
    if (this.partner)
      this.partnerSwim?.update(deltaMs, isOnTerrace(this.partner.villager) ? 0 : this.tide.level);
    if (this.hero.y < CORAL_VILLAGE.exitY) this.leaveTo('Maraveu', 'returned');
  }

  protected override settle(deltaMs: number): void {
    this.moveUrchins(Math.min(deltaMs, 50));
  }

  private drawVillage(): void {
    const { house, sprout } = CORAL_VILLAGE;
    this.add.image(0, 0, seaArt('village')).setOrigin(0);
    for (const { kind, x, y } of CORAL_FLOOR)
      this.add.image(x, y, seaArt(kind)).setOrigin(0.5, 1).setDepth(0.3);
    TERRACES.forEach(({ x, y, ry }, i) => {
      this.add
        .image(x, y + ry + 25, seaArt(`terrace-${i}`))
        .setOrigin(0.5, 1)
        .setDepth(Tide.DEPTH + 0.2);
    });
    for (const { kind, x, y } of CORAL_PROPS) {
      const image = this.add.image(x, y, seaArt(kind)).setOrigin(0.5, 1).setDepth(y);
      if (kind === 'bulb')
        addGlow(this, x, y - 57, { radius: 46, alpha: 0.5, depth: y + 1, color: WARM });
      if (kind.startsWith('house'))
        addGlow(this, x, y - 22, { radius: 40, alpha: 0.4, depth: y + 1, color: WARM });
      // Casa viva respira.
      if (kind.startsWith('house'))
        this.tweens.add({
          targets: image,
          scaleY: 1.018,
          duration: 1500 + (x % 7) * 90,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
    }
    const isTold = state() === 'told';
    this.house = this.add
      .image(house.x, house.y, seaArt(isTold ? 'house-bloom' : 'house-shut'))
      .setOrigin(0.5, 1)
      .setDepth(house.y);
    if (isTold) {
      this.lightHouse();
      this.add.image(sprout.x, sprout.y, seaArt('sprout')).setOrigin(0.5, 1).setDepth(sprout.y);
    }
    this.anemones = ANEMONES.map(({ x, y }) =>
      this.add.sprite(x, y, seaArt('anemone')).setOrigin(0.5, 0.94).setDepth(y),
    );
  }

  private placeKnots(): void {
    const { knots } = progressStore.getState();
    this.knots = KNOTS.map(
      (knot) =>
        new CoralKnot(this, knot, CORAL_VILLAGE.house, knots.includes(knot.id), (broken) =>
          this.onKnotBroken(broken),
        ),
    );
    const goals = () => this.knots.filter((knot) => !knot.isBroken).map(({ knot }) => knot);
    this.urchins = URCHINS.map(
      (home) => new Urchin(this, home, URCHIN_TABLE, goals, (bumper) => this.squash(bumper)),
    );
  }

  private moveUrchins(deltaMs: number): void {
    for (const knot of this.knots) knot.update(deltaMs);
    for (const urchin of this.urchins) {
      urchin.update(deltaMs, this.tide.isHigh);
      if (!urchin.isRolling) continue;
      if (!this.hasRolled) {
        this.hasRolled = true;
        showNotice(urchinTip.title, urchinTip.text);
      }
      const hit = this.knots.find((knot) => !knot.isBroken && knot.touches(urchin.position));
      if (!hit) continue;
      urchin.rebound(hit.knot);
      // Antes de ouvir Madrepérola os nós já quebram: ninguém perde uma boa tacada.
      hit.strike();
    }
  }

  private squash(bumper: Ellipse): void {
    const index = URCHIN_TABLE.bumpers.indexOf(bumper);
    const [anemone, spot] = [this.anemones[index], BUMPERS[index]];
    if (!anemone || !spot) return;
    playSound('pop');
    playSparks(this, { x: spot.x, y: spot.y - 16 }, CORAL_COLORS, 10, spot.y + 20);
    anemone.setFrame(1);
    this.time.delayedCall(170, () => anemone.setFrame(0));
  }

  private onKnotBroken({ id, x, y }: Knot): void {
    breakKnot(id);
    this.reward(KNOT_XP);
    void this.hearWhisper(id, { x, y });
  }

  /** A mentirinha presa no nó sai com um estalo. */
  private async hearWhisper(id: string, spot: Point): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    this.focus = { x: spot.x, y: spot.y - 20 };
    await this.wait(900);
    await this.talk(HOUSE, [knotWhispers[id] ?? '...']);
    if (progressStore.getState().knots.length < KNOTS.length) {
      this.focus = undefined;
      return;
    }
    sessionStore.setState({ phase: 'cutscene' });
    const { house } = CORAL_VILLAGE;
    this.focus = { x: house.x, y: house.y - 40 };
    await this.wait(900);
    playSound('stomp');
    this.cameras.main.shake(420, 0.004);
    this.tweens.add({ targets: this.house, scaleX: 1.05, duration: 160, yoyo: true, repeat: 1 });
    playSparks(this, { x: house.x, y: house.y - 70 }, CORAL_COLORS, 40, house.y + 2);
    await this.wait(1100);
    progressStore.setState({ coral: 'open' });
    this.focus = undefined;
    sessionStore.setState({ phase: 'playing' });
  }

  private async talkToElder(): Promise<void> {
    const now = state();
    if (now === 'unseen') return;
    await this.talk('Dona Madrepérola', madreperolaTalks[now]);
    if (now === 'arrived') progressStore.setState({ coral: 'asked' });
  }

  /** Nácar sai, diz a verdade, e a casa floresce. Aí ele devolve a pergunta. */
  private async hearTruth(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    const { house } = CORAL_VILLAGE;
    await this.hero.walkTo(house.x + 40, house.y + 44);
    this.hero.face('up');
    this.focus = { x: house.x, y: house.y - 10 };
    const boy = new Villager(this, nacar);
    boy.setAlpha(0);
    playSound('pop');
    this.tweens.add({ targets: boy, alpha: 1, duration: 400 });
    await this.wait(700);
    await this.say(nacar.name, houseLines.open);
    const elder = this.villagerOf('madreperola');
    elder?.settleAt({ x: house.x - 44, y: house.y + 42 });
    elder?.setAlpha(0).lookAt(boy);
    if (elder) this.tweens.add({ targets: elder, alpha: 1, duration: 500 });
    boy.lookAt({ x: house.x - 44, y: house.y + 42 });
    await this.wait(700);
    await this.say('Dona Madrepérola', [houseLines.hug]);
    await this.say(nacar.name, houseLines.truth);
    await this.bloom();
    boy.lookAt(this.hero);
    this.partner?.hold(true);
    await this.tell(nacarAsks.question);
    this.focus = undefined;
    // Quem vai acudir já está aqui; a lembrança traz cada um de volta para perto.
    boy.leave();
    const helpers = [
      nacar,
      ...coralNpcs.filter(({ id }) => ['baiacu', 'madreperola'].includes(id)),
    ];
    for (const { id } of helpers) this.dismissVillager(id);
    await this.remember('lie', helpers);
    // A lembrança acabou. Ela responde, e já está indo embora.
    await this.tell(nacarAsks.naya);
    const naya = this.partner?.villager;
    if (naya) await naya.walkTo({ x: naya.x - 8, y: naya.y - 54 });
    naya?.face('up');
    await this.wait(700);
    const answer = await this.choose(nacarAsks.sister, PROMISE);
    if (answer === 0) promise('nacar');
    await this.tell(nacarAsks.thanks);
    progressStore.setState({ coral: 'told' });
    this.reward(TRUTH_XP);
    this.cameras.main.fadeOut(500, 13, 10, 34);
    await this.wait(550);
    this.scene.restart({ arrival: 'returned' });
  }

  private async bloom(): Promise<void> {
    const { house } = CORAL_VILLAGE;
    playSound('gate');
    this.cameras.main.flash(600, 255, 236, 200);
    this.house.setTexture(seaArt('house-bloom')).setScale(0.86, 0.7);
    this.tweens.add({ targets: this.house, scale: 1, duration: 900, ease: 'Elastic.easeOut' });
    this.lightHouse();
    for (const radius of [90, 170])
      addPulse(this, house.x, house.y - 60, { radius, depth: this.front, color: WARM });
    playSparks(this, { x: house.x, y: house.y - 90 }, CORAL_COLORS, 70, this.front);
    await this.wait(1500);
  }

  private lightHouse(): void {
    const { x, y } = CORAL_VILLAGE.house;
    addGlow(this, x, y - 40, { radius: 100, alpha: 0.2, depth: y + 1, color: WARM });
  }

  private async say(name: string, lines: readonly string[]): Promise<void> {
    await this.talk(name, lines);
    sessionStore.setState({ phase: 'cutscene' });
  }
}
