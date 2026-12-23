import type * as Phaser from 'phaser';
import { banter } from '@/content/dialogues/chapterOne';
import { guideCheer, guideTips } from '@/content/dialogues/guide';
import { guideName, guides } from '@/content/guides';
import type { Point } from '@/core/movement/ellipse';
import { heroStore } from '@/shared/stores/heroStore';
import { progressStore, score } from '@/shared/stores/progressStore';
import { heroClass } from '../combat/heroVitals';
import { Guide } from '../entities/Guide';
import type { Barks } from './Barks';

const FIRST_TIP_MS = 1600;
const PAUSE_MS = 3200;
/** De quantas em quantas quedas ele abre a boca. */
const BRAG_EVERY = 4;

/** Comentários já feitos a este personagem desde que o jogo abriu. */
let said = new Set<string>();
let kills = 0;

/** Um personagem novo ouve tudo de novo. */
export function forgetTips(): void {
  said = new Set();
  kills = 0;
}

const isSulking = () => progressStore.getState().isSulking;

/** O guia dentro de uma cena: anda junto, aponta o caminho, comenta e rouba no placar. */
export class Companion {
  readonly guide: Guide;
  readonly name: string;
  private wait = FIRST_TIP_MS;
  private away = false;

  /** Devolve nada se o jogador não tem guia. */
  static create(scene: Phaser.Scene, hero: Point, barks: Barks): Companion | undefined {
    const { guide, night } = progressStore.getState();
    // Ele foi buscar lenha, ou já não está mais em lugar nenhum.
    const isAway = night === 'alone' && scene.scene.key !== 'Woodlot';
    if (isAway || night === 'lost' || night === 'after') return undefined;
    const kind = guides.find(({ id }) => id === guide);
    return kind && new Companion(scene, hero, kind, barks);
  }

  private constructor(
    private readonly scene: Phaser.Scene,
    hero: Point,
    kind: (typeof guides)[number],
    private readonly barks: Barks,
  ) {
    this.name = guideName(kind);
    this.guide = new Guide(scene, kind, hero);
  }

  /** `playing` é falso nas conversas e cenas, em que ele acompanha calado. */
  update(deltaMs: number, hero: Point, playing: boolean, target?: Point): void {
    if (!this.away) this.guide.update(deltaMs, hero, target);
    if (!playing || this.away || this.barks.isBusy || isSulking()) return;
    this.wait -= deltaMs;
    if (this.wait <= 0) this.tip();
  }

  /** Sai de perto durante a luta, mas não sem torcer. */
  stepAside(): void {
    this.away = true;
    this.guide.setVisible(false);
    this.say(guideCheer);
  }

  /** Onde ele está, para quem vai jogar alguma coisa. */
  get position(): Point {
    return this.guide.position;
  }

  /** Alguém caiu em cima dele. */
  squash(): void {
    this.guide.squash();
  }

  /** Some da cena, sem dizer nada. */
  hide(): void {
    this.away = true;
    this.guide.setVisible(false);
  }

  /** Fica parado longe do jogador, de costas. */
  waitAt(spot: Point): void {
    this.guide.appearAt(spot);
  }

  comeBack(to: Point): void {
    this.away = false;
    this.guide.comeTo(to);
  }

  say(text: string): void {
    if (isSulking()) return;
    this.barks.play([{ speaker: this.name, text }]);
    this.wait = PAUSE_MS;
  }

  /** Um inimigo caiu. O ponto é do jogador, e o guia arruma um jeito de ganhar também. */
  countKill(): void {
    score('hero', 1);
    if (isSulking()) return;
    kills += 1;
    const { guidePoints, heroPoints } = progressStore.getState();
    score('guide', guidePoints <= heroPoints ? 2 : Math.random() < 0.7 ? 1 : 0);
    if (kills % BRAG_EVERY || this.barks.isBusy) return;
    const lines = Math.random() < 0.75 ? banter.steals : banter.heroAhead;
    this.say(lines[Math.floor(Math.random() * lines.length)] ?? '');
  }

  private tip(): void {
    this.wait = PAUSE_MS;
    const { health, maxHealth } = heroStore.getState();
    const moment = {
      area: this.scene.scene.key,
      progress: progressStore.getState(),
      health: health / Math.max(1, maxHealth),
      melee: heroClass().attack.kind === 'melee',
    };
    const tip = guideTips.find(({ id, when }) => !said.has(id) && when(moment));
    if (!tip) return;
    said.add(tip.id);
    // As duas versões da dica do Rei são a mesma dica.
    if (tip.id === 'rei-de-perto') said.add('rei');
    this.say(tip.text);
  }
}
