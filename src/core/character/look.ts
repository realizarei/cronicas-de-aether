export type HairStyle =
  | 'short'
  | 'long'
  | 'bob'
  | 'ponytail'
  | 'braids'
  | 'curly'
  | 'wild'
  | 'slick'
  | 'topknot'
  | 'mohawk'
  | 'crest'
  | 'flame'
  | 'patchy'
  | 'bald';
export type FaceDetail = 'none' | 'freckles' | 'scar' | 'glasses' | 'marks' | 'beard';

/** Aparência escolhida pelo jogador. Os números são posições nas listas de content/looks. */
export interface Look {
  skin: number;
  hair: HairStyle;
  hairColor: number;
  eyes: number;
  detail: FaceDetail;
  outfit: number;
  hat: boolean;
}

/** Anda numa lista dando a volta no fim. */
export const cycle = (index: number, step: number, length: number): number =>
  (((index + step) % length) + length) % length;

/** Quantas opções há em cada lista, para conferir uma aparência salva. */
export interface LookLimits {
  skin: number;
  hairColor: number;
  eyes: number;
  outfit: number;
  hair: readonly string[];
  detail: readonly string[];
}

/** Usa o que valer de uma aparência guardada e completa o resto com a de costume. */
export function repairLook(saved: unknown, usual: Look, limits: LookLimits): Look {
  const from = (typeof saved === 'object' && saved !== null ? saved : {}) as Record<
    string,
    unknown
  >;
  const index = (key: 'skin' | 'hairColor' | 'eyes' | 'outfit') => {
    const value = from[key];
    return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < limits[key]
      ? value
      : usual[key];
  };
  return {
    skin: index('skin'),
    hairColor: index('hairColor'),
    eyes: index('eyes'),
    outfit: index('outfit'),
    hair: limits.hair.includes(from.hair as string) ? (from.hair as HairStyle) : usual.hair,
    detail: limits.detail.includes(from.detail as string)
      ? (from.detail as FaceDetail)
      : usual.detail,
    hat: typeof from.hat === 'boolean' ? from.hat : usual.hat,
  };
}
