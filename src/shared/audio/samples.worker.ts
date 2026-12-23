import { makeSample, type Voice } from '@/core/audio/instruments';

/** Fabrica as notas longe do jogo, para a tela não engasgar. */
self.addEventListener('message', ({ data }: MessageEvent<{ voice: Voice; hz: number }>) => {
  const sample = makeSample(data.voice, data.hz);
  (self as unknown as Worker).postMessage({ ...data, sample }, [sample.buffer]);
});
