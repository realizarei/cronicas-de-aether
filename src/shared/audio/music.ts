import { scores } from '@/content/scores';
import type { SongId } from '@/content/songs';
import { rigOf } from './engine';
import { isReady, Orchestra, stepSeconds } from './orchestra';

const AHEAD = 0.35;
const TICK_MS = 80;
const FADE = 1.4;
const PREPARE_MS = 700;

let sceneSong: SongId | undefined;
let bossSong: SongId | undefined;
let heat = 0;
let isMuffled = false;
let playing: { id: SongId; orchestra: Orchestra; step: number; next: number } | undefined;

export function setSceneSong(id: SongId | undefined): void {
  sceneSong = id;
}

/** Enquanto houver luta, a música dela vale no lugar da do lugar. */
export function setBossSong(id: SongId | undefined): void {
  if (id === bossSong) return;
  bossSong = id;
  heat = 0;
  setMuffled(false);
}

/** Corta a música no meio da nota. */
export function cutMusic(): void {
  sceneSong = undefined;
  stop(0.06);
}

/**
 * Fabrica os instrumentos de uma música que vem logo, para ela entrar na hora. Espera a música
 * de agora ser atendida primeiro.
 */
export function prepareSong(id: SongId): void {
  setTimeout(() => isReady(scores[id]), PREPARE_MS);
}

/** Quanto a luta já esquentou: 0, 1 ou 2. Cada grau acorda mais instrumentos. */
export function setHeat(degree: number): void {
  heat = degree;
}

/** Abafa a música, para quem está dentro de alguma coisa. */
export function setMuffled(value: boolean): void {
  isMuffled = value;
  playing?.orchestra.muffle(value);
}

/** Mantém a música certa tocando. Chame uma vez, ao abrir o jogo. */
export function startMusic(): void {
  setInterval(() => {
    const rig = rigOf('music');
    if (!rig) return;
    const wanted = bossSong ?? sceneSong;
    if (playing && playing.id !== wanted) stop();
    if (!playing) {
      if (!wanted || !isReady(scores[wanted])) return;
      const orchestra = new Orchestra(rig, scores[wanted]);
      orchestra.fadeTo(1, 0.5);
      if (isMuffled) orchestra.muffle(true);
      playing = { id: wanted, orchestra, step: 0, next: rig.context.currentTime + 0.12 };
    }
    const { currentTime } = rig.context;
    // Depois de um travamento, segue do ponto atual em vez de tocar o atraso de uma vez.
    if (playing.next < currentTime) playing.next = currentTime + 0.05;
    while (playing.next < currentTime + AHEAD) {
      playing.orchestra.play(playing.step, playing.next, heat);
      playing.step += 1;
      playing.next += stepSeconds(playing.orchestra.score);
    }
  }, TICK_MS);
}

function stop(seconds = FADE): void {
  const orchestra = playing?.orchestra;
  playing = undefined;
  if (!orchestra) return;
  orchestra.fadeTo(0, seconds);
  // Espera o eco morrer antes de desmontar o palco.
  setTimeout(() => orchestra.close(), (FADE + 3) * 1000);
}
