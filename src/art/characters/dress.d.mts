import type { Ramp } from '../../content/looks';
import type { FaceDetail, HairStyle } from '../../core/character/look';
import type { Action } from './poses.mjs';

/** Tudo o que o desenhista precisa para vestir alguém. */
export interface Dressed {
  race: string;
  job: string | null;
  skin: Ramp;
  hair: Ramp;
  eyes: string;
  style: HairStyle;
  detail: FaceDetail;
  outfit: Ramp | null;
  hat: boolean;
}

export interface Drawing {
  data: Uint8ClampedArray<ArrayBuffer>;
  width: number;
  height: number;
}

export function drawPose(who: Dressed, direction: number, frame: number, action: Action): Drawing;
export function drawStrip(who: Dressed, action: Action, direction: number): Drawing;
export function dropOf(who: Dressed): number;
