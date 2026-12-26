import type * as Phaser from 'phaser';
import { FOES, type Foe, ROUNDS, RULES, type RuleId, ruleNames, winsOf } from '@/content/arena';
import {
  arenaLabels,
  arrival as arrivalLines,
  barTalks,
  bookLines,
  results,
  trophyLines,
  zuzuTalks,
} from '@/content/dialogues/arena';
import { ARENA } from '@/content/maps/arena';
import { arenaNpcs, marreta, pancada, trombeta, zuzu } from '@/content/npcs/arena';
import type { DialogueLine } from '@/core/dialogue/types';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect, type Rect } from '@/core/movement/rect';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { arenaArt, CONFETTI, loadArenaArt } from '../arena/art';
import { addCrowd, type Crowd } from '../arena/Crowd';
import { beginRematch, endRematch, type RematchResult } from '../arena/rematch';
import { heroVitals } from '../combat/heroVitals';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { Villager } from '../entities/Villager';
import { keepOutOfRect } from '../vitralia/obstacles';
import { AdventureScene } from './AdventureScene';

const { floor, bar, book, trophy, gate } = ARENA;
const WALLS: readonly Rect[] = [
  { left: bar.x - 88, right: bar.x + 88, top: 150, bottom: bar.y + 4 },
  { left: book.x - 16, right: book.x + 16, top: 180, bottom: book.y + 2 },
  { left: trophy.x - 14, right: trophy.x + 14, top: 160, bottom: trophy.y + 2 },
];
/** Nomes por página do livro, para caber na tela do celular. */
const PAGE = 4;
const clock = (seconds: number) =>
  seconds < 60
    ? `${seconds}s`
    : `${Math.floor(seconds / 60)}min${`${seconds % 60}`.padStart(2, '0')}`;
const pickOne = (lines: readonly string[]) => lines[Math.floor(Math.random() * lines.length)] ?? '';

/** Arenária: um coliseu, um bar e um livro que não esquece nenhuma luta. */
export class ArenaScene extends AdventureScene {
  protected readonly area = ARENA;
  protected override readonly respawn = 'Arena';
  private result: RematchResult | undefined;
  private hasBegun = false;
  private crowd!: Crowd;
  private door!: Phaser.GameObjects.Sprite;
  private heard = new Map<string, number>();

  constructor() {
    super('Arena');
  }

  override preload(): void {
    super.preload();
    loadArenaArt(this, ['hub', 'crowd', 'gate', 'bar', 'book', 'trophy']);
    for (const npc of arenaNpcs) Villager.preload(this, npc);
  }

  private get record() {
    return progressStore.getState().arena;
  }

  private get isOpen(): boolean {
    return this.record.step === 'won' || winsOf(this.record) >= ROUNDS;
  }

  protected spawnPoint(): Point {
    return ARENA.spawn;
  }

  protected resolveCollision(point: Point): Point {
    return WALLS.reduce(keepOutOfRect, keepInsideRect(point, floor));
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    this.hasBegun = false;
    // Antes da revanche o portão ainda estava fechado: é assim que ele abre na frente do jogador.
    const wasOpen = this.isOpen;
    this.result = endRematch();
    this.add.image(0, 0, arenaArt('hub')).setOrigin(0).setDepth(-1);
    this.crowd = addCrowd(this, ARENA.width);
    this.door = this.add
      .sprite(gate.x, gate.y, arenaArt('gate'), wasOpen ? 1 : 0)
      .setOrigin(0.5, 1)
      .setDepth(1);
    const put = (name: string, { x, y }: Point) =>
      this.add.image(x, y, arenaArt(name)).setOrigin(0.5, 1).setDepth(y);
    put('bar', bar);
    put('book', book);
    put('trophy', trophy);
    addGlow(this, trophy.x, trophy.y - 30, {
      radius: 34,
      alpha: 0.4,
      depth: trophy.y + 1,
      color: 0xf0c050,
    });
    this.interactions = [
      this.addVillager(zuzu, () => this.meetZuzu()),
      this.addVillager(trombeta, () => this.chat('trombeta')),
      this.addVillager(marreta, () => this.chat('marreta')),
      this.addVillager(pancada, () => this.chat('pancada')),
      { x: book.x, y: book.y + 14, label: arenaLabels.book, run: () => this.openBook() },
      {
        x: trophy.x,
        y: trophy.y + 14,
        label: arenaLabels.trophy,
        isSpent: () => true,
        run: () => this.say(this.record.step === 'won' ? trophyLines.after : trophyLines.before),
      },
      {
        x: gate.x,
        y: gate.y + 22,
        label: arenaLabels.gate,
        isActive: () => this.isOpen,
        isSpent: () => this.record.step === 'won',
        run: async () => {
          sessionStore.setState({ phase: 'playing' });
          this.leaveTo('ArenaFinal');
        },
      },
    ];
  }

  protected tick(): void {
    if (this.hasBegun) return;
    this.hasBegun = true;
    if (this.record.step === 'unseen') void this.greet();
    else if (this.result) void this.announce(this.result);
  }

  private async say(lines: readonly DialogueLine[]): Promise<void> {
    await this.tell(lines);
    sessionStore.setState({ phase: 'playing' });
  }

  private async greet(): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    this.focus = { x: 320, y: 140 };
    this.crowd.cheer(CONFETTI);
    await this.tell(arrivalLines);
    this.focus = undefined;
    progressStore.setState({ arena: { ...this.record, step: 'entered' } });
    sessionStore.setState({ phase: 'playing' });
  }

  /** Cada um tem as suas conversas, em roda. */
  private async chat(id: keyof typeof barTalks): Promise<void> {
    const talks = barTalks[id];
    const turn = this.heard.get(id) ?? 0;
    this.heard.set(id, turn + 1);
    await this.say(talks[turn % talks.length] ?? []);
  }

  private async meetZuzu(): Promise<void> {
    const { step } = this.record;
    const turn = this.heard.get('zuzu') ?? 0;
    this.heard.set('zuzu', turn + 1);
    const { mine, finale } = progressStore.getState();
    // Só quem já enfrentou as duas nota que faltam nomes no livro.
    if (turn % 2 === 1 && mine === 'told' && finale === 'peace') await this.say(zuzuTalks.missing);
    else if (step === 'won') await this.say(zuzuTalks.after);
    else await this.say(this.isOpen ? zuzuTalks.ready : zuzuTalks.waiting);
  }

  private async announce({ foe, rule, outcome, seconds }: RematchResult): Promise<void> {
    sessionStore.setState({ phase: 'cutscene' });
    this.focus = { x: 320, y: 140 };
    const { best } = this.record;
    if (outcome === 'won') {
      const isRecord = best[`${foe.id}:${rule}`] === seconds;
      this.crowd.cheer(CONFETTI);
      showNotice(
        `${foe.name}: ${clock(seconds)}`,
        isRecord
          ? 'O seu melhor tempo até agora.'
          : `O seu melhor tempo é ${clock(best[`${foe.id}:${rule}`] ?? seconds)}.`,
      );
      await this.tell([
        { speaker: trombeta.name, text: isRecord ? results.record : pickOne(results.won) },
      ]);
      if (this.isOpen && this.door.frame.name !== '1' && Number(this.door.frame.name) !== 1) {
        playSound('gate');
        this.cameras.main.shake(500, 0.005);
        this.door.setFrame(1);
        await this.tell(results.opens);
      }
    } else await this.tell([{ speaker: trombeta.name, text: pickOne(results[outcome]) }]);
    this.focus = undefined;
    sessionStore.setState({ phase: 'playing' });
  }

  /** Quem, com que regra, e a luta acontece de novo. */
  private async openBook(): Promise<void> {
    const progress = progressStore.getState();
    const known = FOES.filter(({ isBeaten }) => isBeaten(progress));
    if (!known.length) {
      await this.say(bookLines.empty);
      return;
    }
    const foe = await this.pickFoe(known);
    const rule = foe && (await this.pickRule(foe));
    if (!foe || !rule) {
      sessionStore.setState({ phase: 'playing' });
      return;
    }
    sessionStore.setState({ phase: 'cutscene' });
    playSound('scratch');
    this.cameras.main.fadeOut(600, 13, 10, 34);
    await this.wait(660);
    heroVitals.restore();
    beginRematch(this, foe, rule);
  }

  private async pickFoe(known: readonly Foe[]): Promise<Foe | undefined> {
    const { best } = this.record;
    const labelOf = ({ id, name }: Foe) => {
      const done = RULES.filter((rule) => best[`${id}:${rule}`] !== undefined).length;
      return done ? `${name} (${done}/${RULES.length})` : name;
    };
    for (let from = 0; ; ) {
      const page = known.slice(from, from + PAGE);
      const hasMore = known.length > PAGE;
      const options = [...page.map(labelOf), ...(hasMore ? [bookLines.more] : []), bookLines.close];
      const answer = await this.choose(bookLines.who, options);
      if (page[answer]) return page[answer];
      if (!hasMore || answer !== page.length) return undefined;
      from = from + PAGE >= known.length ? 0 : from + PAGE;
    }
  }

  private async pickRule(foe: Foe): Promise<RuleId | undefined> {
    const { step, best } = this.record;
    // As outras regras são o prêmio da final.
    if (step !== 'won') return 'comum';
    const answer = await this.choose(bookLines.how, [
      ...RULES.map((rule) => {
        const time = best[`${foe.id}:${rule}`];
        return time ? `${ruleNames[rule].name}: ${clock(time)}` : ruleNames[rule].name;
      }),
      bookLines.close,
    ]);
    const rule = RULES[answer];
    if (rule && rule !== 'comum') showNotice(ruleNames[rule].name, ruleNames[rule].text);
    return rule;
  }
}
