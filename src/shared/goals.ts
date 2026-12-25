import { azharLabels } from '@/content/dialogues/azhar';
import { banquetLabels } from '@/content/dialogues/banquet';
import { caravanLabels } from '@/content/dialogues/caravan';
import { clockLabels } from '@/content/dialogues/chapterEight';
import { eveLabels } from '@/content/dialogues/chapterEighteen';
import { paginaraLabels } from '@/content/dialogues/chapterEleven';
import { umbravelLabels } from '@/content/dialogues/chapterFifteen';
import { ashLabels } from '@/content/dialogues/chapterFive';
import { trincaliaLabels } from '@/content/dialogues/chapterFourteen';
import { iceLabels } from '@/content/dialogues/chapterNine';
import { skyLabels } from '@/content/dialogues/chapterSeven';
import { lumenLabels } from '@/content/dialogues/chapterSeventeen';
import { brasaLabels } from '@/content/dialogues/chapterSix';
import { ocaLabels } from '@/content/dialogues/chapterSixteen';
import { dreamLabels } from '@/content/dialogues/chapterTen';
import { ossaliaLabels } from '@/content/dialogues/chapterThirteen';
import { vitraliaLabels } from '@/content/dialogues/chapterTwelve';
import { coralLabels } from '@/content/dialogues/coral';
import { seaLabels } from '@/content/dialogues/maraveu';
import { oasisLabels } from '@/content/dialogues/oasis';
import type { ProgressState } from './stores/progressStore';

/** Para onde a história manda ir agora: um morador, pelo id, ou uma ação, pelo que ela diz. */
export interface Goal {
  scene: string;
  who?: string;
  label?: string;
  /** Para onde apontar quando este não está disponível. */
  or?: Goal;
}

const RAIZALTA: Partial<Record<ProgressState['raizalta'], Omit<Goal, 'scene'>>> = {
  arrived: { who: 'ysolde' },
  heard: { label: 'Rezar para Mirwen' },
  prayed: { who: 'ysolde' },
  finished: { who: 'toren' },
};
const MOTHER: Record<ProgressState['mother'], Omit<Goal, 'scene'> | null> = {
  asleep: { who: 'ysolde' },
  open: { label: 'Atravessar a porta' },
  met: { label: 'Atravessar a porta' },
  lulled: { who: 'ysolde' },
  farewell: null,
};
const VERSES = ['lume', 'joca', 'nere'];

const inRaizalta = (goal: Omit<Goal, 'scene'>): Goal => ({ scene: 'Raizalta', ...goal });
const inAmbarra = (goal: Omit<Goal, 'scene'>): Goal => ({ scene: 'Ambarra', ...goal });

function forestGoal(progress: ProgressState): Goal | null {
  const { raizalta, puppeteer, song, verses, mother, night } = progress;
  if (raizalta === 'descending')
    return inRaizalta(puppeteer === 'defeated' ? { who: 'ysolde' } : { label: 'Pular no poço' });
  if (raizalta !== 'saved') {
    const goal = RAIZALTA[raizalta];
    return goal ? inRaizalta(goal) : null;
  }
  if (song === 'unseen') return inRaizalta({ label: 'Descer pelo cipó até Cantiga' });
  if (song === 'searching') {
    const who = VERSES.find((id) => !verses.includes(id));
    return { scene: 'Cantiga', ...(who ? { who } : { label: 'Começar a canção' }) };
  }
  if (song === 'sung') return inRaizalta({ who: 'ysolde' });
  // Durante a melhor noite, nenhum marcador: é para se perder na festa.
  if (mother === 'lulled' && night !== 'after') return null;
  const goal = MOTHER[mother];
  return goal ? inRaizalta(goal) : null;
}

function desertGoal(progress: ProgressState): Goal | null {
  const { ambarra, mine, tea, oasis, treasures, gula, caravan, azhar } = progress;
  if (ambarra === 'unseen') return inRaizalta({ label: 'Voar na semente até Âmbarra' });
  if (ambarra === 'arrived' || ambarra === 'prayed') return inAmbarra({ who: 'kadir' });
  if (ambarra !== 'finished') return null;
  if (mine === 'sealed' || mine === 'defeated') return inAmbarra({ who: 'kadir' });
  if (mine !== 'told') return inAmbarra({ label: 'Descer para a mina' });
  if (oasis === 'unseen' && tea === 'before') return inAmbarra({ who: 'naya' });
  if (oasis === 'unseen') return inAmbarra({ label: oasisLabels.board });
  if (oasis === 'arrived') return { scene: 'Oasis', who: 'salina' };
  // Achar os reflexos é a graça da busca: só a volta ganha marcador.
  if (oasis === 'asked') return treasures.length > 2 ? { scene: 'Oasis', who: 'salina' } : null;
  if (gula !== 'told') return { scene: 'Oasis', label: banquetLabels.enter };
  if (caravan === 'unseen') return { scene: 'Oasis', label: caravanLabels.climb };
  if (caravan === 'arrived') return { scene: 'Caravan', who: 'jasmim' };
  if (caravan === 'asked') return { scene: 'Caravan', label: caravanLabels.guide };
  if (azhar !== 'told')
    return azhar === 'calm' ? null : { scene: 'Caravan', label: azharLabels.go };
  return seaGoal(progress);
}

const CORAL: Record<ProgressState['coral'], Goal | null> = {
  unseen: { scene: 'Maraveu', label: coralLabels.travel },
  arrived: { scene: 'Coral', who: 'madreperola' },
  asked: { scene: 'Coral', label: coralLabels.knot },
  open: { scene: 'Coral', label: coralLabels.house },
  told: null,
};

const CRISTALYS: Record<ProgressState['cristalys'], Goal | null> = {
  unseen: { scene: 'Horava', label: iceLabels.travel },
  statue: { scene: 'Cristalys', label: iceLabels.statue },
  inside: { scene: 'Cristalys', label: iceLabels.hatch },
  guardian: { scene: 'Cristalys', label: iceLabels.hatch },
  freed: { scene: 'Prison', label: iceLabels.naya },
  found: { scene: 'Cristalys', who: 'brunna' },
  mirror: { scene: 'Cristalys', label: iceLabels.lake },
  known: null,
  told: null,
};

const HORAVA: Record<ProgressState['horava'], Goal | null> = {
  unseen: { scene: 'Altoraio', label: clockLabels.climb },
  first: { scene: 'Horava', who: 'otto', or: { scene: 'Horava', who: 'hora' } },
  second: { scene: 'Horava', who: 'otto' },
  // Quem precisa de aviso é por conta do jogador.
  third: null,
  fourth: null,
  mimic: { scene: 'Horava', label: clockLabels.mimic },
  unmasked: { scene: 'Horava', label: clockLabels.tower },
  calm: null,
  told: null,
};

const ALTORAIO: Record<ProgressState['altoraio'], Goal | null> = {
  unseen: { scene: 'Brasaforte', label: skyLabels.climb },
  judged: { scene: 'Altoraio', label: skyLabels.box },
  letters: { scene: 'Altoraio', who: 'beirinha' },
  met: { scene: 'Altoraio', label: skyLabels.jump },
  defeated: null,
  told: null,
};

const PAGINARA: Record<ProgressState['paginara'], Goal | null> = {
  unseen: { scene: 'Cristalys', label: dreamLabels.travel },
  arrived: { scene: 'Library', who: 'virgula' },
  quill: { scene: 'Library', label: paginaraLabels.write },
  village: { scene: 'Rascunho', label: paginaraLabels.book },
  book: { scene: 'Rascunho', label: paginaraLabels.book },
  eraser: { scene: 'Eraser', label: paginaraLabels.mend },
  returned: { scene: 'Eraser', label: paginaraLabels.mend },
  told: null,
};

const VITRALIA: Record<ProgressState['vitralia'], Goal | null> = {
  unseen: { scene: 'Library', label: dreamLabels.travel },
  arrived: { scene: 'Vitralia', label: vitraliaLabels.door },
  museum: { scene: 'Museum', label: vitraliaLabels.open },
  freed: { scene: 'Museum', label: vitraliaLabels.deeper },
  relicary: null,
  won: { scene: 'Reliquary', label: vitraliaLabels.tag },
  told: null,
};

const OSSALIA: Record<ProgressState['ossalia'], Goal | null> = {
  unseen: { scene: 'Vitralia', label: dreamLabels.travel },
  // Procurar entre os mortos é por conta do jogador, até sobrar só ela.
  arrived: null,
  news: { scene: 'Ossalia', who: 'jarl-antiga' },
  jarl: { scene: 'Ossalia', label: ossaliaLabels.gate },
  death: { scene: 'Ossalia', label: ossaliaLabels.gate },
  spared: { scene: 'Ossalia', label: ossaliaLabels.book },
  told: null,
};

/** Quem recebe cada recado, um de cada lado. */
const ERRANDS = ['nico', 'zeca', 'rita', 'amaro'];
const TRINCALIA: Record<ProgressState['trincalia'], Goal | null> = {
  unseen: { scene: 'Ossalia', label: dreamLabels.travel },
  arrived: null,
  witness: { scene: 'Trincalia', label: trincaliaLabels.field },
  generals: { scene: 'Trincalia', label: trincaliaLabels.field },
  tired: { scene: 'Trincalia', label: trincaliaLabels.climb },
  answered: { scene: 'Trincalia', who: 'ema' },
  told: null,
};

const UMBRAVEL: Record<ProgressState['umbravel'], Goal | null> = {
  unseen: { scene: 'Trincalia', label: dreamLabels.travel },
  road: { scene: 'Umbravel', label: umbravelLabels.fire },
  soup: { scene: 'Umbravel', label: umbravelLabels.castle },
  ball: { scene: 'Umbravel', label: umbravelLabels.castle },
  falling: null,
  camp: null,
  told: null,
};

const OCA: Record<ProgressState['oca'], Goal | null> = {
  unseen: { scene: 'Umbravel', label: dreamLabels.travel },
  // Aqui o jogo também não fala.
  arrived: null,
  answered: null,
  rest: null,
  quiet: { scene: 'Oca', label: ocaLabels.wall },
  told: null,
};

const LUMEN: Record<ProgressState['lumen'], Goal | null> = {
  unseen: { scene: 'Oca', label: dreamLabels.travel },
  arrived: { scene: 'Lumen', label: lumenLabels.door },
  asked: { scene: 'Lumen', label: lumenLabels.sneak },
  below: null,
  goddess: null,
  seraph: null,
  calm: null,
  told: { scene: 'Lumen', label: dreamLabels.travel },
};

function lastGoal({ oca, lumen, finale }: ProgressState): Goal | null {
  if (oca !== 'told') return OCA[oca];
  if (finale === 'unseen') return LUMEN[lumen];
  return finale === 'eve' ? { scene: 'Eve', label: eveLabels.maelis } : null;
}

function lateGoal(progress: ProgressState): Goal | null {
  const { ossalia, asked, trincalia, errands, umbravel } = progress;
  if (umbravel === 'told') return lastGoal(progress);
  if (ossalia === 'arrived' && asked.length >= 3) return { scene: 'Ossalia', who: 'caveira' };
  if (ossalia !== 'told') return OSSALIA[ossalia];
  if (trincalia === 'arrived') return { scene: 'Trincalia', who: ERRANDS[errands] ?? 'ema' };
  return trincalia === 'told' ? UMBRAVEL[umbravel] : TRINCALIA[trincalia];
}

function seaGoal(progress: ProgressState): Goal | null {
  return progress.vitralia === 'told' ? lateGoal(progress) : midGoal(progress);
}

function midGoal({
  maraveu,
  coral,
  hydra,
  aurora,
  brasa,
  altoraio,
  horava,
  cristalys,
  soniria,
  paginara,
  vitralia,
}: ProgressState): Goal | null {
  if (soniria === 'told') return paginara === 'told' ? VITRALIA[vitralia] : PAGINARA[paginara];
  if (cristalys === 'told' && soniria === 'unseen')
    return { scene: 'Cristalys', label: dreamLabels.sleep };
  if (horava === 'told') return CRISTALYS[cristalys];
  if (altoraio === 'told') return HORAVA[horava];
  if (brasa === 'told') return ALTORAIO[altoraio];
  if (brasa === 'dog') return { scene: 'Brasaforte', who: 'cinira' };
  if (brasa === 'bells') return { scene: 'Brasaforte', who: 'ignea' };
  if (brasa === 'ordered' || brasa === 'met')
    return { scene: 'Brasaforte', label: brasaLabels.lift };
  if (brasa !== 'unseen') return null;
  if (aurora === 'ashes')
    return {
      scene: 'Ashes',
      label: ashLabels.leave,
      or: { scene: 'Brasaforte', who: 'ignea' },
    };
  if (aurora !== 'whole') return null;
  if (coral === 'told' && hydra !== 'told') return { scene: 'Maraveu', who: 'marina' };
  if (maraveu === 'finished') return CORAL[coral];
  if (maraveu === 'unseen') return inAmbarra({ who: 'naya' });
  if (maraveu === 'arrived' || maraveu === 'prayed') return { scene: 'Maraveu', who: 'marina' };
  return maraveu === 'heard'
    ? { scene: 'Maraveu', label: seaLabels.dive, or: { scene: 'Maraveu', label: seaLabels.knock } }
    : null;
}

/** O próximo passo da história, quando ele é alguém ou alguma coisa em que dá para mexer. */
export function goalOf(progress: ProgressState): Goal | null {
  const { prologue, king, mother } = progress;
  if (prologue === 'day') return { scene: 'Village', who: 'ivo' };
  if (prologue === 'party') return { scene: 'Village', who: 'maelis' };
  if (prologue !== 'done' || king !== 'defeated') return null;
  return mother === 'farewell' ? desertGoal(progress) : forestGoal(progress);
}
