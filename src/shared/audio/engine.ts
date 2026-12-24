import { audioStore, type Channel } from '../stores/audioStore';

/** Onde um som toca: o relógio e a saída dele. */
export interface Rig {
  context: BaseAudioContext;
  output: AudioNode;
}

/** O volume geral multiplica os outros, então não tem saída própria. */
type Output = Exclude<Channel, 'master'>;
const LOUDNESS: Record<Output, number> = { music: 0.85, effects: 0.8, voices: 1 };

let context: AudioContext | undefined;
const channels = new Map<Output, GainNode>();

/** Saída de um canal, ou nada enquanto o navegador não libera o som. */
/** Em Oca, nada faz som. Nem o jogo. */
let isHushed = false;
export function setHush(value: boolean): void {
  isHushed = value;
}

export function rigOf(channel: Output): Rig | undefined {
  if (isHushed) return undefined;
  const output = channels.get(channel);
  return context?.state === 'running' && output ? { context, output } : undefined;
}

function open(): void {
  if (!context) {
    context = new AudioContext();
    // Segura os picos quando muita coisa toca ao mesmo tempo.
    const limiter = new DynamicsCompressorNode(context, { threshold: -14, ratio: 8 });
    limiter.connect(context.destination);
    for (const channel of Object.keys(LOUDNESS) as Output[]) {
      const gain = new GainNode(context, { gain: 0 });
      gain.connect(limiter);
      channels.set(channel, gain);
    }
    applyVolumes();
    audioStore.subscribe(applyVolumes);
  }
  if (context.state !== 'running' && !document.hidden) void context.resume();
}

function applyVolumes(): void {
  const volumes = audioStore.getState();
  for (const [channel, gain] of channels)
    gain.gain.setTargetAtTime(
      volumes.master * volumes[channel] * LOUDNESS[channel],
      gain.context.currentTime,
      0.04,
    );
}

/** O navegador só libera som depois de um clique ou tecla e, no celular, só quando o dedo sai da tela. Em outra aba, o jogo se cala. */
export function startAudio(): void {
  for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown'])
    window.addEventListener(type, open, true);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (!audioStore.getState().background) void context?.suspend();
    } else if (context) void context.resume();
  });
}
