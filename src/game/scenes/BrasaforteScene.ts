import type * as Phaser from 'phaser';
import { skyLabels } from '@/content/dialogues/chapterSeven';
import {
  bellSounds,
  bellTalks,
  brasaLabels,
  brasaTalks,
  campLines,
  houndLines,
  igneaTalks,
} from '@/content/dialogues/chapterSix';
import { BELLS, BRASA_PROPS, BRASAFORTE } from '@/content/maps/brasaforte';
import { brasaNpcs } from '@/content/npcs/brasaforte';
import type { DialogueLine } from '@/core/dialogue/types';
import type { Point } from '@/core/movement/ellipse';
import { setMuffled } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore, promise } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { brasaArt, LAVA_COLORS } from '../brasa/art';
import { Hound } from '../brasa/Hound';
import { floatText, playSparks } from '../combat/combatEffects';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { pixelTexture } from '../effects/textures';
import { Villager } from '../entities/Villager';
import { laughTogether } from '../sea/laughter';
import { skyArt } from '../sky/art';
import { Partner } from '../systems/Partner';
import { AdventureScene, type Arrival } from './AdventureScene';
import { resolveBrasaCollision } from './brasaLayout';

const step = () => progressStore.getState().brasa;
const GATE_REACH = 128;
/** Onde fica amarrada a balsa que sobe para Altoraio. */
const KITE_BOAT: Point = { x: 664, y: 850 };

/** Brasaforte, a cidade pendurada por correntes na boca de um vulcão. */
export class BrasaforteScene extends AdventureScene {
  protected readonly area = BRASAFORTE;
  protected override readonly respawn = 'Brasaforte';
  private partner: Partner | undefined;
  private porter: Hound | undefined;
  private wall: Phaser.GameObjects.Image | undefined;
  private isMeeting = false;
  private bells = 0;
  private rumble = 4000;

  constructor() {
    super('Brasaforte');
  }

  override preload(): void {
    super.preload();
    const kinds = new Set(BRASA_PROPS.map(({ kind }) => kind));
    for (const kind of [...kinds, 'city', 'wall', 'wall-down'])
      this.load.image(brasaArt(kind), `assets/brasa/${kind}.png`);
    this.load.image(skyArt('kite-boat'), 'assets/sky/kite-boat.png');
    Hound.preload(this);
    Partner.preload(this);
    for (const npc of brasaNpcs) Villager.preload(this, npc);
  }

  protected spawnPoint(arrival: Arrival): Point {
    if (arrival === 'returned') return { x: BRASAFORTE.lift.x + 46, y: BRASAFORTE.lift.y + 50 };
    if (arrival === 'lowered') return { x: 760, y: 520 };
    return BRASAFORTE.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return resolveBrasaCollision(point);
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    heroVitals.restore();
    this.isMeeting = false;
    this.porter = undefined;
    this.wall = undefined;
    bossStore.setState({ name: null, intro: null });
    this.events.once('shutdown', () => {
      bossStore.setState({ name: null, intro: null });
      setMuffled(false);
    });
    this.add.image(0, 0, brasaArt('city')).setOrigin(0);
    for (const { kind, x, y } of BRASA_PROPS) {
      const image = this.add.image(x, y, brasaArt(kind)).setOrigin(0.5, 1).setDepth(y);
      if (kind === 'gear') {
        image.setOrigin(0.5).setDepth(1);
        this.tweens.add({ targets: image, angle: 360, duration: 9000, repeat: -1 });
      }
      if (kind === 'fire-bowl')
        addGlow(this, x, y - 40, { radius: 56, alpha: 0.5, depth: y + 1, color: 0xffa045 });
      if (kind.startsWith('bell'))
        addGlow(this, x, y - 34, { radius: 22, alpha: 0.3, depth: y + 1, color: 0x9fd0ea });
    }
    const mouth = { x: BRASAFORTE.lift.x, y: 232 };
    const glow = addGlow(this, mouth.x, mouth.y, {
      radius: 150,
      alpha: 0.5,
      depth: 283,
      color: 0xff8a3c,
    });
    this.tweens.add({ targets: glow, alpha: 0.75, duration: 900, yoyo: true, repeat: -1 });
    const isTamed = !['unseen', 'heard'].includes(step());
    this.wall = this.add
      .image(BRASAFORTE.wall.x, BRASAFORTE.wall.y, brasaArt(isTamed ? 'wall-down' : 'wall'))
      .setOrigin(0.5, 1)
      .setDepth(BRASAFORTE.wall.y);
    if (!isTamed) {
      this.porter = new Hound(this, {
        x: BRASAFORTE.oldForge.x + 6,
        y: BRASAFORTE.oldForge.y + 14,
      });
      this.porter.act('growl', BRASAFORTE.spawn);
    }
    if (step() === 'told') {
      const boat = this.add
        .image(KITE_BOAT.x, KITE_BOAT.y, skyArt('kite-boat'))
        .setOrigin(0.5, 1)
        .setDepth(KITE_BOAT.y);
      this.tweens.add({
        targets: boat,
        y: boat.y - 5,
        duration: 1700,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
    this.partner = Partner.join(this, this.hero, this.barks);
    this.buildTalks();
    this.createHeat();
  }

  private buildTalks(): void {
    const { teo, lift } = BRASAFORTE;
    this.interactions = [
      ...brasaNpcs.map((npc) =>
        this.addVillager({ ...npc, talks: brasaTalks[npc.id] ?? npc.talks }, this.speechOf(npc.id)),
      ),
      ...BELLS.map((bell, i) => ({
        x: bell.x,
        y: bell.y + 10,
        label: brasaLabels.bell,
        run: async () => {
          playSound('shimmer');
          this.bells += 1;
          await this.talk('Sino', [bellSounds[i % bellSounds.length] ?? '']);
        },
      })),
      {
        x: teo.x,
        y: teo.y + 10,
        label: brasaLabels.teo,
        run: () => this.talk('', ['Um sino de vidro, vazio. Embaixo, um nome: “Téo”.']),
      },
      {
        x: lift.x,
        y: lift.y + 28,
        label: brasaLabels.lift,
        isActive: () => ['bells', 'met'].includes(step()) && this.hasOrders,
        run: async () => this.leaveTo('Crater'),
      },
      {
        x: KITE_BOAT.x - 26,
        y: KITE_BOAT.y - 6,
        label: skyLabels.climb,
        isActive: () => step() === 'told',
        run: async () => this.leaveTo('Altoraio'),
      },
      {
        ...BRASAFORTE.spawn,
        y: BRASAFORTE.spawn.y + 34,
        label: brasaLabels.leave,
        run: async () => this.leaveTo('Ashes'),
      },
    ];
  }

  private hasOrders = false;

  protected tick(deltaMs: number): void {
    this.partner?.update(deltaMs, this.hero, []);
    this.growlTarget = this.partner?.villager;
    this.porter?.breathe(deltaMs);
    const { oldForge } = BRASAFORTE;
    const near = Math.hypot(this.hero.x - oldForge.x, this.hero.y - oldForge.y - 40) < GATE_REACH;
    if (this.porter && step() === 'heard' && near && !this.isMeeting) void this.meetHound();
    this.rumble -= deltaMs;
    if (this.rumble > 0) return;
    this.rumble = 9000 + Math.random() * 8000;
    // A cidade balança nas correntes.
    this.cameras.main.shake(500, 0.0022);
    playSound('sink');
  }

  protected override settle(deltaMs: number): void {
    this.porter?.breathe(deltaMs);
  }

  private speechOf(id: string): ((usual: () => Promise<void>) => Promise<void>) | undefined {
    if (id === 'ignea') return () => this.talkToIgnea();
    if (id === 'cinira') return () => this.talkToCinira();
    return undefined;
  }

  private async tellOn(lines: readonly DialogueLine[]): Promise<void> {
    await this.tell(lines);
    sessionStore.setState({ phase: 'playing' });
  }

  private async talkToIgnea(): Promise<void> {
    const now = step();
    if (now === 'unseen') {
      await this.tell(igneaTalks.arrive);
      // A única vez em que ela não ri no fim.
      sessionStore.setState({ phase: 'cutscene' });
      setMuffled(true);
      await this.wait(2300);
      setMuffled(false);
      progressStore.setState({ brasa: 'heard' });
      return this.tellOn(igneaTalks.work);
    }
    if (now === 'heard') return this.tellOn(igneaTalks.heard);
    if (now === 'dog') return this.tellOn(igneaTalks.dog);
    if (now === 'told') return this.tellOn(igneaTalks.told);
    this.hasOrders = true;
    await this.tellOn(igneaTalks.bells);
    showNotice('O Rei Escória', 'Desça pelo elevador, na boca da grande forja.');
  }

  /** O sino vazio do filho do Bram. */
  private async talkToCinira(): Promise<void> {
    const now = step();
    if (now === 'unseen' || now === 'heard') {
      return this.tellOn(bellTalks.after);
    }
    if (now !== 'dog') return this.tellOn(bellTalks.after);
    this.focus = { x: BRASAFORTE.teo.x - 10, y: BRASAFORTE.teo.y - 30 };
    await this.tell(bellTalks.first);
    this.focus = undefined;
    if (progressStore.getState().gone.includes('bram')) await this.tell(bellTalks.gone);
    else {
      const answer = await this.choose(bellTalks.news, bellTalks.answers);
      if (answer === 0) promise('bram');
      await this.tell(answer === 0 ? bellTalks.sent : bellTalks.waits);
    }
    progressStore.setState({ brasa: 'bells' });
    sessionStore.setState({ phase: 'playing' });
  }

  /** O jogador se prepara para lutar. Carvão, não. */
  private async meetHound(): Promise<void> {
    const { porter, hero, wall } = this;
    if (!porter || !wall) return;
    this.isMeeting = true;
    sessionStore.setState({ phase: 'cutscene' });
    hero.face('left');
    this.focus = { x: porter.x + 40, y: porter.y };
    await this.tell(houndLines.gate);
    sessionStore.setState({ phase: 'cutscene' });
    porter.act('growl', hero);
    playSound('gate');
    this.cameras.main.shake(900, 0.008);
    bossStore.setState({ intro: { name: 'Carvão', title: 'O porteiro da forja velha' } });
    await this.wait(2500);
    bossStore.setState({ intro: null, name: 'Carvão', health: 5000, maxHealth: 5000 });
    playSound('warn');
    await this.wait(900);
    const jump = { x: hero.x - 30, y: hero.y + 4 };
    await porter.runTo({ x: jump.x - 50, y: jump.y }, 330);
    this.cameras.main.flash(120, 255, 200, 120);
    await porter.runTo(jump, 300);
    playSound('stomp');
    this.tweens.add({ targets: hero, x: hero.x + 16, duration: 120, yoyo: true });
    await this.wait(300);
    // Cheira. Cheira mais.
    porter.act('growl', hero);
    await this.wait(700);
    porter.act('bow', hero);
    for (let i = 0; i < 3; i++) {
      floatText(this, { x: porter.x + 14, y: porter.y - 50 }, 'snif', '#ffd9b0');
      playSound('pop');
      await this.wait(520);
    }
    await this.wait(600);
    bossStore.setState({ name: null });
    playSound('notice');
    porter.act('sit', hero);
    floatText(this, { x: porter.x, y: porter.y - 56 }, '♥', '#ff8a7a', true);
    await this.wait(1300);
    await this.tell(houndLines.joins.slice(0, 1));
    sessionStore.setState({ phase: 'cutscene' });
    // O rabo bate no muro até o muro desistir.
    await porter.runTo({ x: BRASAFORTE.wall.x + 36, y: BRASAFORTE.wall.y + 4 }, 260);
    porter.act('bow', { x: 900, y: 0 });
    this.focus = { x: BRASAFORTE.wall.x + 20, y: BRASAFORTE.wall.y - 20 };
    for (let i = 0; i < 6; i++) {
      playSound('stomp');
      this.tweens.add({ targets: wall, x: wall.x + (i % 2 ? 3 : -3), duration: 60, yoyo: true });
      playSparks(this, { x: wall.x, y: wall.y - 30 }, [0xc9aca4, 0x6f5664], 6, wall.y + 2);
      await this.wait(210 - i * 12);
    }
    wall.setTexture(brasaArt('wall-down'));
    playSound('gate');
    this.cameras.main.shake(400, 0.01);
    playSparks(this, { x: wall.x, y: wall.y - 24 }, [0xc9aca4, 0x9a7c80, 0x6f5664], 60, wall.y + 4);
    await this.wait(900);
    porter.act('sit', hero);
    await this.wait(700);
    await this.tell(houndLines.joins.slice(1));
    progressStore.setState({ brasa: 'dog' });
    this.reward(140);
    this.focus = undefined;
    porter.destroy();
    this.porter = undefined;
    this.hound = Hound.join(this, this.hero);
    showNotice('Carvão', 'Ele anda com você agora. Chegue perto para brincar.');
    await this.wait(1600);
    await this.camp();
  }

  /** No acampamento, ele rosna para a Naya. Todo mundo ri. */
  private async camp(): Promise<void> {
    const { partner, hound, hero } = this;
    if (!partner || !hound) {
      sessionStore.setState({ phase: 'playing' });
      return;
    }
    sessionStore.setState({ phase: 'cutscene' });
    const camera = this.cameras.main;
    camera.fadeOut(700, 10, 6, 14);
    await this.wait(900);
    const { x, y } = BRASAFORTE.camp;
    const naya = partner.villager;
    partner.hold(true);
    const fole = this.villagerOf('fole');
    const home = fole && { x: fole.x, y: fole.y };
    const fire = this.add.graphics().setDepth(y - 1);
    fire
      .fillStyle(0x382a3e)
      .fillEllipse(x, y, 34, 12)
      .fillStyle(0xf4702c)
      .fillTriangle(x - 10, y, x + 10, y, x, y - 26)
      .fillStyle(0xffe27a)
      .fillTriangle(x - 5, y, x + 5, y, x + 1, y - 15);
    const glow = addGlow(this, x, y - 12, { radius: 110, alpha: 0.6, depth: y, color: 0xffa045 });
    const dusk = this.add.rectangle(x, y, 1200, 900, 0x140a24, 0.4).setDepth(this.front - 3);
    hero.setPosition(x - 52, y + 6).face('right');
    naya.settleAt({ x: x + 54, y: y + 4 });
    naya.face('left');
    hound.act('lie', naya);
    hound.settleAt({ x: x - 6, y: y + 34 });
    fole?.settleAt({ x: x + 6, y: y - 30 });
    this.focus = { x, y: y + 16 };
    camera.fadeIn(800, 10, 6, 14);
    await this.wait(1500);
    hound.act('growl', naya);
    playSound('warn');
    await this.wait(900);
    await this.tell(campLines.growl);
    await this.tell(campLines.hat);
    sessionStore.setState({ phase: 'cutscene' });
    await laughTogether(this, [hero, naya, ...(fole ? [fole] : [])], (ms) => this.wait(ms));
    await this.tell(campLines.fole);
    sessionStore.setState({ phase: 'cutscene' });
    // Ela tira o chapéu. Ele continua.
    this.tweens.add({ targets: naya, y: naya.y + 4, duration: 260, yoyo: true });
    playSound('roll');
    await this.wait(1100);
    hound.act('growl', naya);
    playSound('warn');
    await this.wait(2600);
    camera.fadeOut(700, 10, 6, 14);
    await this.wait(900);
    fire.destroy();
    glow.destroy();
    dusk.destroy();
    if (home) fole?.settleAt(home);
    partner.hold(false);
    hound.act(null);
    this.focus = undefined;
    camera.fadeIn(600, 10, 6, 14);
    sessionStore.setState({ phase: 'playing' });
    this.isMeeting = false;
  }

  /** Fagulhas subindo da cratera. */
  private createHeat(): void {
    this.add
      .particles(0, 0, pixelTexture(this), {
        x: { min: -10, max: 490 },
        y: { min: 160, max: 290 },
        speedY: { min: -60, max: -18 },
        speedX: { min: -10, max: 14 },
        lifespan: { min: 2200, max: 4600 },
        alpha: { values: [0, 0.95, 0.4, 0] },
        scale: { min: 1, max: 2 },
        tint: LAVA_COLORS,
        frequency: 46,
        advance: 4000,
      })
      .setScrollFactor(0)
      .setDepth(this.front - 1);
  }
}
