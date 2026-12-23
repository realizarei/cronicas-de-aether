import { CRAVING } from '@/content/losses';
import type { ProgressState } from '@/shared/stores/progressStore';

/** Lugares sem pressa, onde a história pode parar um instante. */
const QUIET = new Set([
  'Village',
  'Ashes',
  'Forest',
  'Raizalta',
  'Dunes',
  'Ambarra',
  'Oasis',
  'Caravan',
  'Reef',
  'Maraveu',
  'Coral',
  'Brasaforte',
]);
/** Quanto sossego é preciso, em milissegundos. */
export const CALM_MS = 5000;

type Story = Pick<ProgressState, 'king' | 'hasHeardVoice' | 'raizalta' | 'aurora'>;

/** Sem a explicação da tecla "Só mais um pouco", e já em condição de ouvir. */
export const awaitsVoice = ({ king, hasHeardVoice }: Story): boolean =>
  king === 'defeated' && !hasHeardVoice;

/** Quem chegou a Raizalta sem nunca ficar por um fio ouve a voz num momento calmo. */
export const isQuietPlace = ({ raizalta, aurora }: Story, scene: string): boolean =>
  raizalta !== 'unseen' && QUIET.has(scene) && (scene !== 'Ashes' || aurora === 'ashes');

export const isVoiceDue = (life: number, calmMs: number): boolean =>
  life <= CRAVING.below || calmMs >= CALM_MS;
