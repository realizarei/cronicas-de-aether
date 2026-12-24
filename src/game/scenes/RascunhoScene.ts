import {
  bookLines,
  eraserComes,
  extraTalks,
  liesLine,
  nayaTalks,
  paginaraLabels,
  type Story,
  stories,
  virgulaTalks,
} from '@/content/dialogues/chapterEleven';
import { RASCUNHO } from '@/content/maps/paginara';
import { trueNaya } from '@/content/npcs/cristalys';
import { figurante, princesa, sirSemFim, virgula } from '@/content/npcs/paginara';
import type { Npc } from '@/content/npcs/types';
import type { Point } from '@/core/movement/ellipse';
import { keepInsideRect } from '@/core/movement/rect';
import { playSound } from '@/shared/audio/playSound';
import { showNotice } from '@/shared/stores/noticeStore';
import { progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { playSparks } from '../combat/combatEffects';
import type { Target } from '../combat/target';
import { addGlow } from '../effects/light';
import { Villager } from '../entities/Villager';
import { loadPaginaraArt, PAPER_COLORS, paginaraArt } from '../paginara/art';
import { AdventureScene, type Arrival } from './AdventureScene';

const { floor, book, houses, house } = RASCUNHO;
const GUIDE_OF_BOOK: Npc = { ...virgula, ...RASCUNHO.virgula };
const NAYA: Npc = { ...trueNaya, ...RASCUNHO.naya };
const PEOPLE = [GUIDE_OF_BOOK, NAYA, sirSemFim, princesa, figurante];
const LATER = 'Deixa eu pensar';
/** Experiência por dar um final a alguém. */
const ENDING_XP = 60;
/** Folga em volta das paredes, do tamanho dos pés. */
const FEET = 7;

/** A vila dos personagens que os autores abandonaram, e o livro queimado. */
export class RascunhoScene extends AdventureScene {
  protected readonly area = RASCUNHO;
  protected override readonly respawn = 'Rascunho';
  private hasBegun = false;

  constructor() {
    super('Rascunho');
  }

  override preload(): void {
    super.preload();
    loadPaginaraArt(this, ['floor-draft', 'house', 'lectern', 'candle']);
    for (const npc of PEOPLE) Villager.preload(this, npc);
  }

  protected spawnPoint(_arrival: Arrival): Point {
    return RASCUNHO.spawn;
  }

  protected resolveCollision(point: Point): Point {
    let { x, y } = keepInsideRect(point, floor);
    for (const wall of houses) {
      const left = wall.x - house.width / 2 - FEET;
      const right = wall.x + house.width / 2 + FEET;
      const top = wall.y - house.depth - FEET;
      const bottom = wall.y + FEET;
      if (x <= left || x >= right || y <= top || y >= bottom) continue;
      // Sai pelo lado mais perto.
      const ways = [x - left, right - x, y - top, bottom - y];
      const way = ways.indexOf(Math.min(...ways));
      if (way === 0) x = left;
      else if (way === 1) x = right;
      else if (way === 2) y = top;
      else y = bottom;
    }
    return { x, y };
  }

  protected blocksShot(): boolean {
    return false;
  }

  protected targets(): readonly Target[] {
    return [];
  }

  protected buildWorld(): void {
    this.hasBegun = false;
    this.add.image(0, 0, paginaraArt('floor-draft')).setOrigin(0);
    for (const { x, y } of houses)
      this.add.image(x, y, paginaraArt('house')).setOrigin(0.5, 1).setDepth(y);
    this.add.image(book.x, book.y, paginaraArt('lectern')).setOrigin(0.5, 1).setDepth(book.y);
    addGlow(this, book.x, book.y - 34, {
      radius: 60,
      alpha: 0.55,
      depth: book.y + 1,
      color: 0xffc45a,
    });
    this.interactions = [
      {
        x: book.x,
        y: book.y + 8,
        label: paginaraLabels.book,
        run: () => this.readTheBook(),
      },
      this.addVillager(GUIDE_OF_BOOK, () => this.talkToVirgula()),
      this.addVillager(NAYA, () => this.talk(NAYA.name, nayaTalks.rascunho)),
      this.addVillager(sirSemFim, () => this.finish(stories.knight)),
      this.addVillager(princesa, () => this.finish(stories.princess)),
      this.addVillager(figurante, () => this.talk(figurante.name, extraTalks)),
    ];
  }

  protected tick(): void {
    if (!this.hasBegun) {
      this.hasBegun = true;
      if (['quill', 'arrived'].includes(progressStore.getState().paginara))
        progressStore.setState({ paginara: 'village' });
    }
    if (this.hero.y > RASCUNHO.exit) this.leaveTo('Library', 'returned');
  }

  private async talkToVirgula(): Promise<void> {
    const isOver = progressStore.getState().paginara === 'told';
    await this.tell(isOver ? virgulaTalks.after : virgulaTalks.done);
    sessionStore.setState({ phase: 'playing' });
  }

  /** Um personagem sem final pede uma ideia. */
  private async finish({ id, speaker, asks, options, answer, ends, after }: Story): Promise<void> {
    if (progressStore.getState().endings.includes(id)) {
      await this.talk(speaker, after);
      return;
    }
    await this.talk(speaker, asks.slice(0, -1));
    const question = { speaker, text: asks.at(-1) ?? '' };
    const picked = await this.choose(question, [...options, LATER]);
    sessionStore.setState({ phase: 'playing' });
    if (picked >= options.length) return;
    if (picked !== answer) {
      playSound('scratch');
      showNotice('Nada acontece', liesLine);
      return;
    }
    playSound('shimmer');
    const { x, y } = this.villagerOf(id === 'knight' ? sirSemFim.id : princesa.id) ?? this.hero;
    playSparks(this, { x, y: y - 20 }, PAPER_COLORS, 26, y + 6);
    await this.tell(ends);
    progressStore.setState({ endings: [...progressStore.getState().endings, id] });
    this.reward(ENDING_XP);
    sessionStore.setState({ phase: 'playing' });
  }

  private async readTheBook(): Promise<void> {
    const { paginara } = progressStore.getState();
    this.hero.face('up');
    if (paginara === 'told') {
      await this.tell(bookLines);
      sessionStore.setState({ phase: 'playing' });
      return;
    }
    // Quem já leu volta direto para a luta.
    const hasRead = paginara === 'book' || paginara === 'eraser' || paginara === 'returned';
    await this.tell(hasRead ? eraserComes : [...bookLines, ...eraserComes]);
    progressStore.setState({ paginara: 'book' });
    sessionStore.setState({ phase: 'cutscene' });
    playSound('rub');
    this.cameras.main.shake(600, 0.01);
    this.cameras.main.fadeOut(900, 255, 255, 255);
    await this.wait(1000);
    this.scene.start('Eraser', { arrival: 'walked' });
  }
}
