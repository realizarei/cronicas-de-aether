import { type Instrument, instruments, SAMPLE_RATE, type Voice } from '@/core/audio/instruments';

/** Uma nota fabricada serve para as vizinhas: basta tocar mais rápido ou mais devagar. */
const NOTES_PER_SAMPLE = 5;

interface Sample {
  buffer: AudioBuffer;
  hz: number;
}

const ready = new Map<string, Sample>();
const asked = new Set<string>();
let worker: Worker | undefined;

function placeOf(voice: Voice, hz: number): { id: string; hz: number } {
  const { isDrum }: Instrument = instruments[voice];
  if (isDrum) return { id: voice, hz: 110 };
  const group = Math.round((12 * Math.log2(hz / 440)) / NOTES_PER_SAMPLE);
  return { id: `${voice}:${group}`, hz: 440 * 2 ** ((group * NOTES_PER_SAMPLE) / 12) };
}

function open(): Worker {
  const factory = new Worker(new URL('./samples.worker.ts', import.meta.url), { type: 'module' });
  factory.addEventListener('message', ({ data }) => {
    const { voice, hz, sample } = data as {
      voice: Voice;
      hz: number;
      sample: Float32Array<ArrayBuffer>;
    };
    const buffer = new AudioBuffer({
      length: sample.length,
      sampleRate: SAMPLE_RATE,
      numberOfChannels: 1,
    });
    buffer.copyToChannel(sample, 0);
    ready.set(placeOf(voice, hz).id, { buffer, hz });
  });
  return factory;
}

/** A nota pronta, ou nada enquanto ela é fabricada. */
export function sampleOf(voice: Voice, wanted: number): Sample | undefined {
  const { id, hz } = placeOf(voice, wanted);
  const known = ready.get(id);
  if (!known && !asked.has(id)) {
    asked.add(id);
    worker ??= open();
    worker.postMessage({ voice, hz });
  }
  return known;
}
