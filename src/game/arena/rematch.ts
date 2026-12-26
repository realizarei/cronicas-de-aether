import type * as Phaser from 'phaser';
import type { Foe, Habit, RuleId } from '@/content/arena';
import { bossStore } from '@/shared/stores/bossStore';
import { heroStore } from '@/shared/stores/heroStore';
import { type ProgressState, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { heroVitals } from '../combat/heroVitals';
import { rematchState } from './rematchState';

export type Outcome = 'won' | 'lost' | 'quit';
export interface RematchResult {
  foe: Foe;
  rule: RuleId;
  outcome: Outcome;
  seconds: number;
}

interface Rematch {
  foe: Foe;
  rule: RuleId;
  /** A viagem como estava. Volta inteira no fim, ganhando ou perdendo. */
  before: ProgressState;
  level: number;
  xp: number;
  startedAt: number;
  outcome: Outcome | undefined;
  seconds: number;
}

let current: Rematch | undefined;
/** Tempo para ver o chefe cair antes de voltar ao pátio. */
const AFTER_MS = 1500;

export const isRematch = () => current !== undefined;

/** Guarda a viagem, volta ao ponto da luta e entra nela. Nada é salvo até o fim. */
export function beginRematch(scene: Phaser.Scene, foe: Foe, rule: RuleId): void {
  const before = progressStore.getState();
  const { level, xp } = heroStore.getState();
  current = { foe, rule, before, level, xp, startedAt: 0, outcome: undefined, seconds: 0 };
  rematchState.rule = rule;
  progressStore.setState({ ...(foe.before as Partial<ProgressState>), stripped: 0 });
  heroVitals.restore();
  scene.scene.start(foe.scene, { arrival: 'walked' });
}

/** Devolve a viagem como estava. Só o que a tecla levou e o que Zuzu anotou continua valendo. */
function restore(): Rematch | undefined {
  const done = current;
  if (!done) return undefined;
  const { cravings, arena } = progressStore.getState();
  current = undefined;
  rematchState.rule = undefined;
  progressStore.setState(
    { ...done.before, cravings: Math.max(cravings, done.before.cravings), arena },
    true,
  );
  heroVitals.resume(done.level, done.xp);
  return done;
}

/** Acaba a revanche e diz como foi. */
export function endRematch(): RematchResult | undefined {
  const done = restore();
  if (!done) return undefined;
  const { foe, rule, outcome = 'quit', seconds } = done;
  if (outcome === 'won') {
    const { arena } = progressStore.getState();
    const key = `${foe.id}:${rule}`;
    const best = Math.min(arena.best[key] ?? Number.POSITIVE_INFINITY, seconds);
    progressStore.setState({ arena: { ...arena, best: { ...arena.best, [key]: best } } });
  }
  return { foe, rule, outcome, seconds };
}

/** Sair para o menu no meio não deixa marca nenhuma. */
export const dropRematch = () => void restore();

/** Se esta cena não faz parte da revanche, é hora de voltar ao pátio. */
export const leadsAway = (scene: string) => current !== undefined && current.foe.scene !== scene;

export function loseRematch(): void {
  if (current && !current.outcome) current.outcome = 'lost';
}

/** Zuzu conta o que o jogador faz. */
export function noteMove(move: string): void {
  if (!current || !['roll', 'swing', 'heavy'].includes(move)) return;
  const { arena } = progressStore.getState();
  const habit = move as Habit;
  progressStore.setState({
    arena: { ...arena, notes: { ...arena.notes, [habit]: arena.notes[habit] + 1 } },
  });
}

/** Acompanha a luta: começa a contar quando a barra aparece e acaba quando ela some. */
export function watchRematch(scene: Phaser.Scene): void {
  const match = current;
  if (match?.foe.scene !== scene.scene.key) return;
  /** A última vez em que o jogador perdeu o controle: a conversa do fim não conta no tempo. */
  let fellAt = 0;
  const finish = () => {
    if (current !== match || match.outcome || !scene.sys.isActive() || heroVitals.isDown) return;
    match.outcome = 'won';
    // Alguns chefes caem antes de a cena começar: aí o fim é agora.
    const isPlaying = sessionStore.getState().phase === 'playing';
    const endedAt = isPlaying ? scene.time.now : fellAt || scene.time.now;
    match.seconds = Math.max(1, Math.round((endedAt - match.startedAt) / 1000));
    scene.time.delayedCall(AFTER_MS, () => scene.cameras.main.fadeOut(500, 13, 10, 34));
    scene.time.delayedCall(AFTER_MS + 560, () =>
      scene.scene.start('Arena', { arrival: 'returned' }),
    );
  };
  const offBoss = bossStore.subscribe(({ name }, was) => {
    if (name && !was.name && !match.startedAt) match.startedAt = scene.time.now;
    if (!name && was.name && match.startedAt && !match.foe.isOver) finish();
  });
  const offPhase = sessionStore.subscribe(({ phase }, was) => {
    if (was.phase === 'playing' && phase === 'cutscene') fellAt = scene.time.now;
  });
  const offStory = progressStore.subscribe((story) => {
    if (match.foe.isOver?.(story)) finish();
  });
  scene.events.once('shutdown', () => {
    offBoss();
    offPhase();
    offStory();
  });
}
