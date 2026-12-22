import { bossSongs } from '@/content/songs';
import { startAudio } from '@/shared/audio/engine';
import { setBossSong, startMusic } from '@/shared/audio/music';
import { playSound } from '@/shared/audio/playSound';
import { bossStore } from '@/shared/stores/bossStore';
import { noticeStore } from '@/shared/stores/noticeStore';

/** Liga o som ao que acontece no jogo. */
export function startSoundtrack(): void {
  startAudio();
  startMusic();
  bossStore.subscribe(({ name }) => setBossSong(name ? bossSongs[name] : undefined));
  noticeStore.subscribe(() => playSound('notice'));
}
