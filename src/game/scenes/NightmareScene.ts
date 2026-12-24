import type * as Phaser from 'phaser';
import { dreamLabels, nightmareLines } from '@/content/dialogues/chapterTen';
import { NIGHTMARE_ROOM } from '@/content/maps/dream';
import { NIGHTMARE } from '@/content/nightmare';
import { auroraNpcs } from '@/content/npcs/aurora';
import type { Npc } from '@/content/npcs/types';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect } from '@/core/movement/rect';
import { SQUASH } from '@/game/combat/combatEffects';
import { setHeat, setSceneSong } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { showNotice } from '@/shared/stores/noticeStore';
import { type ProgressState, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { floatText, playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { DREAM_COLORS, dreamArt, loadDreamArt } from '../dream/art';
import { Hand } from '../dream/Hand';
import { dreamMark, Nightmare } from '../dream/Nightmare';
import type { Daylight } from '../effects/Darkness';
import { addGlow } from '../effects/light';
import { addMotes } from '../effects/motes';
import { Villager } from '../entities/Villager';
import { frameBoss } from '../systems/frameBoss';
import { AdventureScene } from './AdventureScene';

const { floor, center, spots, cover, door } = NIGHTMARE_ROOM;
/** Onde quem ficou para trás aparece, um lugar de cada vez. */
const LEFT_SPOTS: readonly Point[] = [
  { x: 140, y: 190 },
  { x: 500, y: 330 },
  { x: 500, y: 180 },
  { x: 140, y: 340 },
];
const LEFT_MS = 9000;
const LOG_BACK_MS = 6000;
const MAX_HANDS = 5;
const CHILD = 0.6;

type Phase = 'rooms' | 'small' | 'door';
type Watch = 'calm' | 'warn' | 'look';

/** A entrada completa só da primeira vez. */
let hasHeardEntry = false;

const go = (soniria: ProgressState['soniria']) => progressStore.setState({ soniria });
const savedPhase = (): Phase => {
  const { soniria } = progressStore.getState();
  return soniria === 'small' || soniria === 'door' ? soniria : 'rooms';
};

/** Quem ficou para trás em Aurora, com a cara de quem ficou. */
function leftBehind(): Npc {
  const { gone } = progressStore.getState();
  const found = auroraNpcs.find(({ id }) => gone.includes(id));
  const fallback = auroraNpcs.find(({ id }) => id === 'bram');
  return found ?? (fallback as Npc);
}

/** O Pesadelo: três salas, o tamanho de uma criança e uma porta fechada. */
export class NightmareScene extends AdventureScene {
  protected readonly area = NIGHTMARE_ROOM;
  protected override readonly respawn = 'Nightmare';
  private floorImage!: Phaser.GameObjects.Image;
  private marks!: Phaser.GameObjects.Graphics;
  private boss: Nightmare | undefined;
  private phase: Phase = 'rooms';
  private room = 0;
  private hasBegun = false;
  /** Do outro lado da porta já é de manhã. */
  private isMorning = false;
  private isTurning = false;
  /** O que a sala ou a fase desenhou, para sumir junto. */
  private props: Phaser.GameObjects.GameObject[] = [];
  private fuel = 0;
  private fire: Phaser.GameObjects.Sprite | undefined;
  private logs: { image: Phaser.GameObjects.Image; at: Point; back: number }[] = [];
  private carried: Phaser.GameObjects.Image | undefined;
  private hands: Hand[] = [];
  private handIn = 0;
  private friend: Villager | undefined;
  private friendSpot = 0;
  private friendIn = 0;
  private furniture: Phaser.GameObjects.Image[] = [];
  private giant: Phaser.GameObjects.Sprite | undefined;
  private watch: Watch = 'calm';
  private watchIn = 0;
  private hasBeenSeen = false;
  private refuge: Point = NIGHTMARE_ROOM.spawn;
  private doorImage: Phaser.GameObjects.Image | undefined;
  private knockIn = 0;
  private ring: { time: number; hasHit: boolean } | undefined;

  constructor() {
    super('Nightmare');
  }

  override preload(): void {
    super.preload();
    loadDreamArt(this, [
      'floor',
      'yard',
      'door',
      'door-open',
      'table',
      'chair',
      'bigbed',
      'wardrobe',
      'hearth',
      'fountain',
      'log',
      'hand',
      'nightmare',
    ]);
    Villager.preload(this, leftBehind());
  }

  protected spawnPoint(): Point {
    return NIGHTMARE_ROOM.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return keepInsideRect(point, floor);
  }

  protected override get daylight(): Daylight | undefined {
    return this.isMorning ? { dark: 0xfff6e8, night: 0 } : undefined;
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    if (this.isTurning) return [];
    if (this.phase === 'door') return [this.doorTarget];
    if (this.phase !== 'rooms' || !this.boss) return [];
    return [this.boss, ...this.hands.filter((hand) => hand.alive)];
  }

  /** Bater na porta não adianta nada. */
  private readonly doorTarget: Target = {
    center: { x: door.x, y: door.y - 30 },
    radius: 34,
    alive: true,
    hurt: () => floatText(this, { x: door.x, y: door.y - 40 }, '0', '#b57edc'),
  };

  protected buildWorld(): void {
    this.boss = undefined;
    this.phase = savedPhase();
    this.room = 0;
    this.hasBegun = false;
    this.isMorning = false;
    this.isTurning = false;
    this.props = [];
    this.logs = [];
    this.carried = undefined;
    this.hands = [];
    this.friend = undefined;
    this.furniture = [];
    this.giant = undefined;
    this.doorImage = undefined;
    this.ring = undefined;
    this.refuge = NIGHTMARE_ROOM.spawn;
    const clear = () => bossStore.setState({ name: null, intro: null });
    clear();
    this.events.once('shutdown', clear);
    this.floorImage = this.add.image(0, 0, dreamArt('floor')).setOrigin(0);
    this.marks = this.add.graphics().setDepth(2);
    // O luar das duas janelas tortas, e o pó que sobe em vez de descer.
    for (const x of [128, 512])
      addGlow(this, x, 52, { radius: 84, alpha: 0.5, depth: 1, color: 0xf7c8e0 });
    addMotes(this, NIGHTMARE_ROOM, { colors: DREAM_COLORS, count: 34, depth: this.front - 3 });
    this.interactions = [
      {
        x: door.x,
        y: door.y + 26,
        label: dreamLabels.open,
        isActive: () => this.phase === 'door' && !this.isTurning,
        run: () => this.openTheDoor(),
      },
    ];
  }

  protected tick(deltaMs: number): void {
    if (!this.hasBegun) {
      void this.begin();
      return;
    }
    if (this.isTurning) return;
    this.marks.clear();
    if (this.phase === 'rooms') this.fight(deltaMs);
    else if (this.phase === 'small') this.hide(deltaMs);
    else this.knocking(deltaMs);
  }

  private async begin(): Promise<void> {
    this.hasBegun = true;
    this.isTurning = true;
    sessionStore.setState({ phase: 'cutscene' });
    const { name, title, health } = NIGHTMARE;
    if (this.phase === 'rooms') {
      this.boss = new Nightmare(
        {
          scene: this,
          hero: this.controller,
          marks: this.marks,
          keep: (point) => this.resolveCollision(point),
          wound: (damage) => this.wound(damage),
          canBeHurt: () => this.canBeHurt(),
        },
        NIGHTMARE_ROOM.boss,
      );
      // Na apresentação, a tela é dele.
      this.focus = { x: this.boss.at.x, y: this.boss.at.y - 62 };
      if (!hasHeardEntry) {
        await this.tell(nightmareLines.enters);
        hasHeardEntry = true;
        sessionStore.setState({ phase: 'cutscene' });
        bossStore.setState({ intro: { name, title } });
        await this.wait(2400);
      }
      bossStore.setState({ intro: null, name, health, maxHealth: health });
      this.startRoom(0);
    } else if (this.phase === 'small') {
      bossStore.setState({
        name,
        health: health * (NIGHTMARE.rooms[2] ?? 0.5),
        maxHealth: health,
      });
      this.shrink();
    } else {
      bossStore.setState({ name, health: health * NIGHTMARE.doorShare, maxHealth: health });
      this.closeDoor();
    }
    setSceneSong(this.song);
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  // --- As três salas ---

  private startRoom(room: number): void {
    this.room = room;
    this.clearProps();
    setHeat(room);
    const info = nightmareLines.rooms[room];
    if (info) showNotice(info.title, info.text);
    if (room === 0) this.buildHearth();
    else if (room === 1) this.buildFountain();
    else this.buildFriend();
  }

  private keep<T extends Phaser.GameObjects.GameObject>(object: T): T {
    this.props.push(object);
    return object;
  }

  private clearProps(): void {
    for (const prop of this.props) prop.destroy();
    this.props = [];
    this.logs = [];
    this.carried = undefined;
    for (const hand of this.hands) hand.remove();
    this.hands = [];
    this.friend?.leave();
    this.friend = undefined;
  }

  private buildHearth(): void {
    this.bark([nightmareLines.wood]);
    this.fuel = 0.65;
    const fire = this.keep(
      this.add
        .sprite(center.x, center.y, dreamArt('hearth'), 0)
        .setOrigin(0.5, 0.85)
        .setDepth(center.y),
    );
    this.fire = fire;
    this.keep(
      addGlow(this, center.x, center.y - 16, {
        radius: 90,
        alpha: 0.7,
        depth: center.y + 1,
        color: 0xffab45,
      }),
    );
    this.logs = NIGHTMARE_ROOM.logs.map((at) => ({
      at,
      back: 0,
      image: this.keep(this.add.image(at.x, at.y, dreamArt('log')).setDepth(at.y)),
    }));
  }

  private buildFountain(): void {
    this.bark([nightmareLines.fountain]);
    this.handIn = 1200;
    this.keep(
      this.add
        .image(center.x, center.y + 10, dreamArt('fountain'))
        .setOrigin(0.5, 0.85)
        .setDepth(center.y),
    );
    this.keep(
      addGlow(this, center.x, center.y - 30, {
        radius: 76,
        alpha: 0.6,
        depth: center.y + 1,
        color: 0x8fe3ee,
      }),
    );
  }

  private buildFriend(): void {
    this.bark([nightmareLines.left]);
    this.friendSpot = 0;
    this.friendIn = LEFT_MS;
    const spot = LEFT_SPOTS[0] ?? center;
    this.friend = new Villager(this, { ...leftBehind(), ...spot });
    this.friend.setAlpha(0.8).setTint(0xd9a3e0);
  }

  private get radius(): number {
    const { min, max } = NIGHTMARE.fire;
    return min + (max - min) * this.fuel;
  }

  private canBeHurt(): boolean {
    const { boss, friend, hero } = this;
    if (!boss) return false;
    if (this.room === 0)
      return Math.hypot(boss.at.x - center.x, (boss.at.y - center.y) / SQUASH) < this.radius;
    if (this.room === 2 && friend)
      return Math.hypot(hero.x - friend.x, hero.y - friend.y) < NIGHTMARE.memory;
    return true;
  }

  private wound(damage: number): void {
    const { health, maxHealth } = bossStore.getState();
    const least = maxHealth * (NIGHTMARE.rooms[this.room] ?? 0.5);
    bossStore.setState({ health: Math.max(least, health - damage) });
  }

  private fight(deltaMs: number): void {
    const { boss, hero } = this;
    if (boss) {
      boss.update(deltaMs);
      this.focus = frameBoss(hero, boss.at, 150);
    }
    if (this.room === 0) this.tend(deltaMs);
    else if (this.room === 1) this.guard(deltaMs);
    else this.stay(deltaMs);
    const { health, maxHealth } = bossStore.getState();
    if (health > maxHealth * (NIGHTMARE.rooms[this.room] ?? 0.5)) return;
    if (this.room < NIGHTMARE.rooms.length - 1) void this.nextRoom();
    else void this.turnSmall();
  }

  /** A lenha: apanhar passando por cima, levar até o fogo. */
  private tend(deltaMs: number): void {
    const { fire } = NIGHTMARE;
    this.fuel = Math.max(0, this.fuel - deltaMs / fire.burnMs);
    const { x, y } = this.hero;
    this.fire?.setFrame(Math.floor(this.time.now / 180) % 2);
    for (const log of this.logs) {
      if (log.back > 0) {
        log.back -= deltaMs;
        if (log.back <= 0) log.image.setVisible(true);
      } else if (!this.carried && Math.hypot(x - log.at.x, y - log.at.y) < 18) {
        log.back = LOG_BACK_MS;
        log.image.setVisible(false);
        this.carried = this.keep(this.add.image(x, y - 34, dreamArt('log')));
        playSound('click');
      }
    }
    this.carried?.setPosition(x, y - 34).setDepth(y + 2);
    if (this.carried && Math.hypot(x - center.x, y - center.y) < 34) {
      this.carried.destroy();
      this.carried = undefined;
      this.fuel = Math.min(1, this.fuel + fire.log);
      playSound('skill');
      playSparks(this, center, [0xfff3b0, 0xff9238], 20, center.y + 6);
    }
    const reach = this.radius;
    this.marks
      .fillStyle(0xffd05a, 0.12)
      .fillEllipse(center.x, center.y, reach * 2, reach * 2 * SQUASH)
      .lineStyle(2, 0xffe27a, 0.8)
      .strokeEllipse(center.x, center.y, reach * 2, reach * 2 * SQUASH);
  }

  /** A fonte: mãos saem das bordas. A que chega cura o Pesadelo. */
  private guard(deltaMs: number): void {
    const { hands } = NIGHTMARE;
    this.handIn -= deltaMs;
    this.hands = this.hands.filter((hand) => hand.alive);
    if (this.handIn <= 0 && this.hands.length < MAX_HANDS) {
      this.handIn = hands.everyMs;
      const side = Math.random() < 0.5 ? floor.left + 6 : floor.right - 6;
      const from = { x: side, y: floor.top + 20 + Math.random() * (floor.bottom - floor.top - 30) };
      this.hands.push(new Hand(this, from, { x: center.x, y: center.y + 6 }));
      playSound('sink');
    }
    for (const hand of this.hands) {
      if (!hand.update(deltaMs)) continue;
      const { health, maxHealth } = bossStore.getState();
      const most = maxHealth * (NIGHTMARE.rooms[0] ?? 1);
      bossStore.setState({ health: Math.min(most, health + hands.heal) });
      floatText(this, { x: center.x, y: center.y - 50 }, `+${hands.heal}`, '#b57edc', true);
      playSound('flicker');
    }
  }

  /** Quem ficou: o círculo em volta de quem ficou para trás. */
  private stay(deltaMs: number): void {
    const { friend } = this;
    if (!friend) return;
    this.friendIn -= deltaMs;
    if (this.friendIn <= 0) {
      this.friendIn = LEFT_MS;
      this.friendSpot = (this.friendSpot + 1) % LEFT_SPOTS.length;
      friend.settleAt(LEFT_SPOTS[this.friendSpot] ?? center);
      playSound('shimmer');
    }
    friend.lookAt(this.hero);
    const reach = NIGHTMARE.memory;
    this.marks
      .fillStyle(0xf7c8e0, 0.14)
      .fillCircle(friend.x, friend.y, reach)
      .lineStyle(2, 0xf7c8e0, 0.85)
      .strokeCircle(friend.x, friend.y, reach);
  }

  private async nextRoom(): Promise<void> {
    this.isTurning = true;
    this.marks.clear();
    this.shots.clear();
    playSound('gate');
    this.cameras.main.flash(500, 181, 126, 220);
    this.cameras.main.shake(500, 0.008);
    this.startRoom(this.room + 1);
    await this.wait(900);
    this.isTurning = false;
  }

  // --- Do tamanho de uma criança ---

  private async turnSmall(): Promise<void> {
    this.isTurning = true;
    this.marks.clear();
    this.shots.clear();
    this.clearProps();
    this.barks.hush();
    sessionStore.setState({ phase: 'cutscene' });
    this.focus = undefined;
    this.boss?.vanish();
    this.boss = undefined;
    playSound('critical');
    this.cameras.main.flash(600, 247, 200, 224);
    this.cameras.main.shake(700, 0.012);
    await this.wait(900);
    this.hero.setPosition(NIGHTMARE_ROOM.spawn.x, NIGHTMARE_ROOM.spawn.y);
    this.phase = 'small';
    this.shrink();
    await this.tell(nightmareLines.shrinks);
    go('small');
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  private shrink(): void {
    setHeat(1);
    this.hero.setScale(CHILD);
    this.doorImage = this.add
      .image(door.x, door.y, dreamArt('door'))
      .setOrigin(0.5, 1)
      .setDepth(door.y - 40);
    this.giant = this.add
      .sprite(center.x, floor.top + 70, dreamArt('nightmare'), 0)
      .setOrigin(0.5, 0.97)
      .setAlpha(0.3)
      .setDepth(3);
    this.furniture = spots.map(({ kind, x, y }) =>
      this.add
        .image(x, y + cover.y, dreamArt(kind))
        .setOrigin(0.5, 1)
        .setDepth(y + cover.y),
    );
    this.watch = 'calm';
    this.watchIn = NIGHTMARE.watch.calmMs;
    showNotice('Se esconda', 'Quando ele olhar, fique embaixo de um móvel. Chegue à porta.');
  }

  private get hiding(): number {
    const { x, y } = this.hero;
    return spots.findIndex(
      (spot) => Math.abs(x - spot.x) <= cover.x && Math.abs(y - spot.y) <= cover.y,
    );
  }

  private hide(deltaMs: number): void {
    const hidden = this.hiding;
    for (const [i, image] of this.furniture.entries()) image.setAlpha(i === hidden ? 0.6 : 1);
    const found = spots[hidden];
    if (found) this.refuge = { x: found.x, y: found.y };
    for (const spot of spots) {
      this.marks.fillStyle(0x140c2c, 0.35).fillEllipse(spot.x, spot.y, cover.x * 2, cover.y * 2);
    }
    this.watchIn -= deltaMs;
    const { watch } = NIGHTMARE;
    const { giant } = this;
    if (this.watch === 'calm') {
      giant?.setFrame(5).setAlpha(0.3);
      if (this.watchIn <= 0) {
        this.watch = 'warn';
        this.watchIn = watch.warnMs;
        playSound('warn');
      }
    } else if (this.watch === 'warn') {
      giant?.setFrame(0).setAlpha(0.3 + 0.4 * (1 - this.watchIn / watch.warnMs));
      if (this.watchIn <= 0) {
        this.watch = 'look';
        this.watchIn = watch.lookMs;
        this.hasBeenSeen = false;
        playSound('heart');
      }
    } else {
      giant?.setFrame(4).setAlpha(0.9);
      this.marks
        .fillStyle(0xf7c8e0, 0.2)
        .fillRect(floor.left, floor.top, floor.right - floor.left, floor.bottom - floor.top);
      if (hidden < 0 && !this.hasBeenSeen) this.caught();
      if (this.watchIn <= 0) {
        this.watch = 'calm';
        this.watchIn = watch.calmMs;
      }
    }
    const { x, y } = this.hero;
    // Ele vem logo atrás, sempre debruçado por cima da criança.
    if (giant) {
      giant.setPosition(
        giant.x + (x - giant.x) * 0.04,
        giant.y + (Math.max(floor.top + 60, y - 26) - giant.y) * 0.05,
      );
      this.focus = frameBoss(this.hero, giant, 150);
    }
    if (Math.hypot(x - door.x, y - (door.y + 4)) < 26) void this.reachDoor();
  }

  private caught(): void {
    this.hasBeenSeen = true;
    playSound('scream');
    this.cameras.main.shake(300, 0.012);
    floatText(this, { x: this.hero.x, y: this.hero.y - 30 }, 'Visto!', '#f7c8e0', true);
    this.controller.hurt({
      damage: NIGHTMARE.damage.knock,
      critical: false,
      from: { x: center.x, y: floor.top },
      knockback: 0,
    });
    this.hero.setPosition(this.refuge.x, this.refuge.y);
  }

  private async reachDoor(): Promise<void> {
    this.isTurning = true;
    this.marks.clear();
    sessionStore.setState({ phase: 'cutscene' });
    playSound('gate');
    this.cameras.main.flash(500, 247, 200, 224);
    for (const object of [...this.furniture, this.giant]) object?.destroy();
    this.furniture = [];
    this.giant = undefined;
    this.focus = undefined;
    this.doorImage?.destroy();
    this.hero.setScale(1);
    this.hero.setPosition(door.x, door.y + 90);
    this.hero.face('up');
    this.phase = 'door';
    bossStore.setState({ health: NIGHTMARE.health * NIGHTMARE.doorShare });
    this.closeDoor();
    await this.wait(600);
    await this.tell(nightmareLines.door);
    go('door');
    this.isTurning = false;
    sessionStore.setState({ phase: 'playing' });
  }

  // --- A porta fechada ---

  private closeDoor(): void {
    setHeat(2);
    this.doorImage = this.add
      .image(door.x, door.y, dreamArt('door'))
      .setOrigin(0.5, 1)
      .setDepth(door.y - 40);
    this.knockIn = 900;
    showNotice('A porta', 'Chegue perto e abra.');
  }

  private knocking(deltaMs: number): void {
    this.knockIn -= deltaMs;
    if (this.knockIn <= 0) {
      this.knockIn = NIGHTMARE.knockMs;
      playSound('knock');
      this.cameras.main.shake(240, 0.007);
      if (this.doorImage)
        this.tweens.add({
          targets: this.doorImage,
          x: { from: door.x - 3, to: door.x },
          duration: 90,
          repeat: 2,
        });
      this.ring = { time: 0, hasHit: false };
    }
    // A pancada corre pelo chão: role por cima dela.
    const { ring } = this;
    if (!ring) {
      if (this.knockIn < 700) dreamMark(this.marks, door, 30, 1 - this.knockIn / 700);
      return;
    }
    ring.time += deltaMs;
    const reach = 20 + ring.time * 0.17;
    this.marks
      .lineStyle(7, 0xb57edc, 0.4)
      .strokeEllipse(door.x, door.y, reach * 2, reach * 2 * SQUASH)
      .lineStyle(3, 0xffffff, 0.9)
      .strokeEllipse(door.x, door.y, reach * 2, reach * 2 * SQUASH);
    const { x, y } = this.hero;
    if (!ring.hasHit && Math.abs(Math.hypot(x - door.x, (y - door.y) / SQUASH) - reach) < 9) {
      ring.hasHit = true;
      this.controller.hurt({
        damage: NIGHTMARE.damage.knock,
        critical: false,
        from: door,
        knockback: 90,
      });
    }
    if (ring.time > 1500) this.ring = undefined;
  }

  /** Vence quem abre. Do outro lado não há monstro. */
  private async openTheDoor(): Promise<void> {
    this.isTurning = true;
    this.marks.clear();
    this.ring = undefined;
    sessionStore.setState({ phase: 'cutscene' });
    this.hero.face('up');
    await this.wait(500);
    this.doorImage?.setTexture(dreamArt('door-open'));
    playSound('gate');
    bossStore.setState({ name: null });
    await this.wait(900);
    this.cameras.main.fadeOut(900, 255, 246, 226);
    await this.wait(1100);
    this.doorImage?.destroy();
    this.floorImage.setTexture(dreamArt('yard'));
    this.isMorning = true;
    this.hero.setPosition(center.x, center.y + 70);
    this.hero.face('up');
    this.cameras.main.fadeIn(1200, 255, 246, 226);
    setSceneSong('truth');
    await this.wait(2000);
    for (const text of nightmareLines.yard) {
      await this.tell([{ speaker: '', text }]);
      sessionStore.setState({ phase: 'cutscene' });
      await this.wait(900);
    }
    this.reward(NIGHTMARE.xp);
    go('woke');
    this.cameras.main.fadeOut(1400, 13, 10, 34);
    await this.wait(1600);
    this.scene.start('Cristalys', { arrival: 'walked' });
  }
}
