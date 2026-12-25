import { useStore } from 'zustand';
import { NEXT_UPDATE } from '@/content/credits';
import { VERSES } from '@/content/dialogues/cantiga';
import { vesperLines } from '@/content/dialogues/chapterTen';
import { LESSONS } from '@/content/dialogues/training';
import { ALTORAIO, SKYFALL } from '@/content/maps/altoraio';
import { BRASAFORTE } from '@/content/maps/brasaforte';
import { CANTIGA } from '@/content/maps/cantiga';
import { KNOTS } from '@/content/maps/coralVillage';
import { CRISTALYS } from '@/content/maps/cristalys';
import { MASK_HALL } from '@/content/maps/horava';
import { MINE } from '@/content/maps/mine';
import { TREASURES } from '@/content/maps/oasis';
import { RAIZALTA } from '@/content/maps/raizalta';
import { ROOT_GATES } from '@/content/maps/roots';
import { UMBRA_FALL } from '@/content/maps/umbravel';
import { VOYAGE } from '@/content/maps/voyage';
import { WHISPERS } from '@/content/maps/whispers';
import { guards } from '@/content/npcs/guards';
import { bossStore } from '@/shared/stores/bossStore';
import { type ProgressState, progressStore } from '@/shared/stores/progressStore';
import { sessionStore } from '@/shared/stores/sessionStore';
import { useDeviceText } from '../touch/useTouch';
import './objective.css';

/** Lugares em que o canto da tela se cala. */
const SILENT: readonly string[] = [UMBRA_FALL.name];
const BULBS = ROOT_GATES.flatMap(({ bulbs }) => bulbs).length;
const GUARDS = guards.length;

const RAIZALTA_STEPS: Record<ProgressState['raizalta'], string | null> = {
  unseen: 'Pise no cogumelo gigante, na clareira do Rei',
  arrived: 'Fale com a Rainha Ysolde, no alto da cidade',
  heard: 'Reze no templo de Mirwen, a oeste',
  prayed: 'Volte à Rainha Ysolde',
  finished: 'Fale com o Capitão Toren, na praça',
  descending: 'Pule no poço de seiva, na praça',
  saved: null,
};

/** O caminho pelas raízes, do poço até o Titereiro. */
function rootsStep({ roots, puppeteer }: ProgressState): string {
  if (puppeteer === 'defeated') return 'Volte à Rainha Ysolde';
  const freed = guards.filter(({ id }) => roots.includes(id)).length;
  const bulbs = roots.filter((id) => id.startsWith('bulbo')).length;
  if (bulbs < BULBS) return `Bulbos de seiva: ${bulbs}/${BULBS} · Guardas: ${freed}/${GUARDS}`;
  return `Ache quem mexe os fios · Guardas: ${freed}/${GUARDS}`;
}

const MOTHER_STEPS: Record<ProgressState['mother'], string | null> = {
  asleep: 'Fale com a Rainha Ysolde quando estiver pronto',
  open: 'Atravesse a porta atrás do trono',
  met: 'Faça a árvore-mãe dormir',
  lulled: 'Volte à Rainha Ysolde',
  farewell: null,
};

/** A melhor noite. Onde a história pede silêncio, o canto da tela também se cala. */
const NIGHT_STEPS: Record<ProgressState['night'], string | null> = {
  before: 'Volte para a cidade',
  feast: 'Aproveite a festa. A fogueira está acesa',
  together: 'Pegue lenha',
  alone: null,
  lost: null,
  after: 'Fale com a Rainha Ysolde',
};

const AMBARRA_STEPS: Record<ProgressState['ambarra'], string> = {
  unseen: 'Voe na semente de vento, na entrada de Raizalta',
  crossing: 'Atravesse o deserto até Âmbarra, ao sul',
  arrived: 'Fale com o Sultão Kadir, no palácio',
  heard: 'Leve a luz até a porta do templo, a oeste',
  prayed: 'Volte ao Sultão Kadir',
  finished: 'Fale com o Sultão Kadir',
};

const MINE_STEPS: Record<ProgressState['mine'], string | null> = {
  sealed: null,
  open: 'Desça à mina, a leste da rua do bazar',
  switched: 'Siga as batidas até o fundo da mina',
  met: 'Fuja da Forja Viva',
  quiet: 'Volte ao coração, no fundo da mina',
  defeated: 'Volte ao Sultão Kadir',
  told: null,
};

/** O Oásis de Sal, do barco até a festa. */
const CARAVAN_STEPS: Record<ProgressState['caravan'], string> = {
  unseen: 'Suba na tartaruga, na margem do Oásis',
  arrived: 'Fale com Jasmim, na frente do casco',
  asked: 'Sente na almofada da frente e guie a Vó Casca',
  finished: 'Desça até Azhar, pela almofada da frente',
};

const AZHAR_STEPS: Record<ProgressState['azhar'], string | null> = {
  asleep: null,
  climbing: 'Suba por Azhar e tire as farpas',
  calm: 'Veja a chuva em Âmbarra',
  told: null,
};

const SEA_STEPS: Record<ProgressState['maraveu'], string | null> = {
  unseen: 'Fale com Naya, na praça de Âmbarra',
  adrift: 'Atravesse o recife até Maravéu, ao sul',
  arrived: 'Fale com a Capitã Marina, no trono de âncoras',
  heard: 'Mergulhe até a concha de Maresia, na maré cheia',
  prayed: 'Volte à Capitã Marina',
  finished: null,
};

const CORAL_STEPS: Record<ProgressState['coral'], string> = {
  unseen: 'Siga as boias até a Vila de Coral',
  arrived: 'Fale com Dona Madrepérola, na praça',
  asked: 'Role os ouriços até os nós de coral',
  open: 'Fale com quem está na casa cinza',
  told: NEXT_UPDATE.objective,
};

const AURORA_STEPS: Record<ProgressState['aurora'], string | null> = {
  whole: null,
  burning: 'Salve quem está gritando',
  besieged: 'Enfrente o Devorador',
  mourning: null,
  ashes: 'Parta para Brasaforte, pelo portão de Aurora',
};

const BRASA_STEPS: Record<ProgressState['brasa'], string | null> = {
  unseen: 'Fale com a Forjamestra Ígnea, na grande forja de Brasaforte',
  heard: 'Vá até a forja velha, a oeste',
  dog: 'Escute a sineira, em Cinzal, a leste',
  bells: 'Volte à Ígnea, na grande forja',
  ordered: 'Desça pelo elevador, na boca da grande forja',
  met: 'Desça pelo elevador e vença o Rei Escória',
  defeated: null,
  told: NEXT_UPDATE.objective,
};

const CRISTALYS_STEPS: Record<ProgressState['cristalys'], string | null> = {
  unseen: 'Siga na balsa até Cristalys, no cais de Horavã',
  statue: 'Olhe quem está na frente do portão',
  inside: 'Desça pelo alçapão, a leste',
  guardian: 'Passe pelo Guardião',
  freed: 'Atravesse a porta',
  found: 'Fale com a Jarl Brunna',
  mirror: 'Pise no lago congelado, a oeste',
  known: null,
  told: NEXT_UPDATE.objective,
};

const SONIRIA_STEPS: Record<ProgressState['soniria'], string | null> = {
  unseen: 'Durma na barraca do acampamento',
  dream: 'Fique o quanto quiser. O guia está no telhado',
  rooms: null,
  small: 'Chegue à porta sem ser visto',
  door: 'Abra a porta',
  woke: vesperLines.tryIt,
  told: NEXT_UPDATE.objective,
};

/** Páginara, depois que as luzes se foram. */
const PAGINARA_STEPS: Record<ProgressState['paginara'], string | null> = {
  unseen: 'Durma na barraca e viaje até Páginara',
  arrived: 'Fale com a Bibliotecária-Mor Vírgula',
  quill: 'Escreva o que falta: ponte, porta e chuva',
  village: 'Leia o livro queimado, em Rascunho',
  book: 'Enfrente a Borracha',
  eraser: 'Enfrente a Borracha',
  returned: 'Enfrente a Borracha',
  told: NEXT_UPDATE.objective,
};

const VITRALIA_STEPS: Record<ProgressState['vitralia'], string | null> = {
  unseen: 'Durma em qualquer cama e viaje até Vitrália',
  arrived: 'Vá até o museu, no norte da cidade',
  museum: 'Abra as vitrines sem fazer barulho',
  freed: 'Siga até a sala mais funda',
  relicary: 'Enfrente o Relicário',
  won: 'Leia a etiqueta da vitrine vazia',
  told: null,
};

const OSSALIA_STEPS: Record<ProgressState['ossalia'], string | null> = {
  unseen: 'Durma em qualquer cama e viaje até Ossália',
  arrived: 'Procure o guia entre os mortos',
  news: 'Encontre quem espera sozinha, a leste',
  jarl: 'Encare quem chegou no portão dos vivos, ao sul',
  death: 'Encare quem chegou no portão dos vivos, ao sul',
  spared: 'Peça para ver o seu nome no livro, ao norte',
  told: null,
};

const TRINCALIA_STEPS: Record<ProgressState['trincalia'], string | null> = {
  unseen: 'Durma em qualquer cama e viaje até Trincália',
  arrived: 'Leve os recados de um lado para o outro',
  witness: 'Vá até a terra de ninguém, a leste',
  generals: 'Enfrente os Dois Generais',
  tired: 'Suba na trincheira e conte quem você é',
  answered: 'Despeça-se da Ema',
  told: null,
};

const UMBRAVEL_STEPS: Record<ProgressState['umbravel'], string | null> = {
  unseen: 'Durma em qualquer cama e viaje até Umbravel',
  road: 'Siga a estrada com a Vésper',
  soup: 'Entre no castelo, a leste',
  ball: 'Entre no castelo, a leste',
  falling: 'Corra',
  camp: null,
  told: null,
};

const OCA_STEPS: Record<ProgressState['oca'], string | null> = {
  unseen: 'Durma em qualquer cama e viaje até o lugar que o mapa chama de Oca',
  arrived: null,
  answered: null,
  rest: null,
  quiet: 'Veja a parede da praça',
  told: null,
};

const LUMEN_STEPS: Record<ProgressState['lumen'], string | null> = {
  unseen: 'Durma em qualquer cama e viaje até Lúmen',
  arrived: 'Vá até a casa fechada, no alto à direita',
  asked: 'Entre pela janelinha, à direita da casa fechada',
  below: null,
  goddess: null,
  seraph: null,
  calm: null,
  told: 'Durma em qualquer cama e volte para Aurora',
};

const FINALE_STEPS: Record<ProgressState['finale'], string | null> = {
  unseen: null,
  eve: 'Veja Maelis. Depois, a porta',
  door: 'Siga a setinha',
  shadow: null,
  day: null,
  face: null,
  choice: null,
  home: 'Volte para casa',
  house: null,
  peace: NEXT_UPDATE.objective,
};

/** Os últimos três capítulos. */
function lastStep({ oca, lumen, finale }: ProgressState): string | null {
  if (oca !== 'told') return OCA_STEPS[oca];
  return finale === 'unseen' ? LUMEN_STEPS[lumen] : FINALE_STEPS[finale];
}

/** Os três reinos depois do museu. */
function lateStep(progress: ProgressState): string | null {
  const { ossalia, asked, trincalia, errands, umbravel } = progress;
  if (umbravel === 'told') return lastStep(progress);
  if (ossalia === 'arrived')
    return asked.length < 3
      ? `${OSSALIA_STEPS.arrived}: ${asked.length}/3`
      : 'Fale com a Dona Caveira, no centro da festa';
  if (ossalia !== 'told') return OSSALIA_STEPS[ossalia];
  if (trincalia === 'arrived')
    return errands < 4
      ? `${TRINCALIA_STEPS.arrived}: ${errands}/4`
      : 'Fale com a Ema, na horta da trincheira';
  return trincalia === 'told' ? UMBRAVEL_STEPS[umbravel] : TRINCALIA_STEPS[trincalia];
}

const HORAVA_STEPS: Record<ProgressState['horava'], string | null> = {
  unseen: 'Siga na balsa até Horavã, no cais de Altoraio',
  first: 'Conheça Otto, o relojoeiro, a oeste, e a Regente, na torre',
  second: 'Impeça Otto de subir na torre',
  third: 'Tire os perigos do caminho e leve Otto para a praça',
  fourth: null,
  mimic: 'Encare Mímica, na praça',
  unmasked: 'Suba a torre de Horavã',
  calm: null,
  told: NEXT_UPDATE.objective,
};

const ALTORAIO_STEPS: Record<ProgressState['altoraio'], string | null> = {
  unseen: 'Suba na balsa de pipas, no cais de Brasaforte',
  judged: 'Visite o Ninho de Pipa, a oeste',
  letters: 'Fale com a Menina de Beira, na ilha do leste',
  met: 'Pule atrás do Tempestade',
  defeated: null,
  told: NEXT_UPDATE.objective,
};

function seaStep(progress: ProgressState, area: string | null): string | null {
  const { maraveu, coral, knots, hydra, aurora, brasa, altoraio, horava, cristalys } = progress;
  // No cais, antes do julgamento, ninguém sabe o que fazer.
  if (area === ALTORAIO.name && altoraio === 'unseen') return null;
  if (area === CRISTALYS.name && cristalys === 'unseen') return 'Bata no portão de Cristalys';
  if (progress.vitralia === 'told') return lateStep(progress);
  if (progress.soniria === 'told') {
    if (progress.paginara === 'told') {
      const { vitralia, released } = progress;
      const count = vitralia === 'museum' ? `: ${released.length}/4` : '';
      return `${VITRALIA_STEPS[vitralia]}${count}`;
    }
    const isWritten = progress.paginara === 'quill' && progress.written.length >= 3;
    return isWritten
      ? 'Siga para Rascunho, a leste, depois da última estante'
      : PAGINARA_STEPS[progress.paginara];
  }
  if (cristalys === 'told') return SONIRIA_STEPS[progress.soniria];
  if (horava === 'told') return CRISTALYS_STEPS[cristalys];
  if (altoraio === 'told') return HORAVA_STEPS[horava];
  if (brasa === 'told') return ALTORAIO_STEPS[altoraio];
  if (brasa !== 'unseen' || area === BRASAFORTE.name) return BRASA_STEPS[brasa];
  if (aurora !== 'whole') return AURORA_STEPS[aurora];
  if (coral === 'told' && hydra !== 'told')
    return hydra === 'met' ? 'Vença a Hidra das Marés' : 'Fale com a Capitã Marina, em Maravéu';
  if (coral === 'asked') return `${CORAL_STEPS.asked}: ${knots.length}/${KNOTS.length}`;
  return SEA_STEPS[maraveu] ?? CORAL_STEPS[coral];
}

function lakeStep(progress: ProgressState, area: string | null): string | null {
  const { oasis, treasures, gula, caravan, azhar } = progress;
  if (azhar === 'told') return seaStep(progress, area);
  if (gula === 'told') return AZHAR_STEPS[azhar] ?? CARAVAN_STEPS[caravan];
  if (gula === 'defeated') return 'Volte ao Oásis e veja o Seu Tonho';
  if (gula === 'met') return 'Termine o jantar com Gula';
  if (oasis === 'unseen') return 'Embarque no barco de areia, perto do portão';
  if (oasis === 'arrived') return 'Fale com a capitã Salina, no barco grande';
  if (oasis === 'finished') return 'Entre na porta que só existe no reflexo';
  if (treasures.length < TREASURES.length)
    return `Ache os reflexos sem dono no espelho: ${treasures.length}/${TREASURES.length}`;
  return 'Volte à capitã Salina';
}

function desertStep(progress: ProgressState, area: string | null): string | null {
  const { ambarra, mine } = progress;
  if (mine === 'told' && progress.oasis === 'unseen' && progress.tea === 'before')
    return 'Fale com a Naya, na praça';
  if (mine === 'told') return lakeStep(progress, area);
  if (mine === 'open' && area === MINE.name)
    return 'Pegue o carrinho e ache a alavanca dos trilhos';
  return MINE_STEPS[mine] ?? AMBARRA_STEPS[ambarra];
}

/** Atrás da canção de ninar, da vila até a volta à rainha. */
function songStep(progress: ProgressState, area: string | null): string | null {
  const { song, verses, mother, night } = progress;
  if (mother === 'farewell') return desertStep(progress, area);
  if (song === 'told') return mother === 'lulled' ? NIGHT_STEPS[night] : MOTHER_STEPS[mother];
  if (song === 'sung') return 'Leve a canção à Rainha Ysolde';
  if (area !== CANTIGA.name) return 'Desça pelo cipó até Cantiga, no leste de Raizalta';
  if (verses.length < VERSES.length)
    return `Aprenda a canção com Lume, Joca e Nerê: ${verses.length}/${VERSES.length}`;
  return 'Comece a canção, na flor grande';
}

/** O capítulo 1, da festa até a volta para casa. */
const PROLOGUE_STEPS: Record<ProgressState['prologue'], string | null> = {
  day: 'Fale com o Mestre Ivo, a leste da praça',
  training: null,
  dusk: 'Volte para a praça. A festa vai começar',
  fight: null,
  party: 'Aproveite a festa. Maelis está dando bolo',
  leaving: 'Vá para a floresta, pelo portão do sul',
  camped: null,
  shadow: 'Volte para Aurora',
  home: 'Volte para Aurora',
  done: null,
};

function lessonStep({ lesson, practice }: ProgressState): string | null {
  const current = LESSONS[lesson];
  return current ? `${current.objective}: ${practice}/${current.goal}` : null;
}

function objectiveOf(progress: ProgressState, area: string | null): string | null {
  const { prologue, king, raizalta, puppeteer } = progress;
  // No fundo do mar, só existe a mão dela.
  if (
    prologue === 'fight' ||
    area === VOYAGE.name ||
    area === SKYFALL.name ||
    area === MASK_HALL.name ||
    (area !== null && SILENT.includes(area))
  )
    return null;
  if (prologue === 'training') return lessonStep(progress);
  if (prologue === 'leaving' && area === WHISPERS.name) return 'Siga o guia para o sul';
  const step = PROLOGUE_STEPS[prologue];
  if (step) return step;
  if (king === 'sealed') return 'Ache o Rei das gosmas, ao sul';
  if (king !== 'defeated') return 'Enfrente o Rei Gosma';
  if (raizalta === 'descending' && (area !== RAIZALTA.name || puppeteer === 'defeated'))
    return rootsStep(progress);
  if (raizalta === 'saved') return songStep(progress, area);
  return RAIZALTA_STEPS[raizalta];
}

/** O próximo passo da história, no canto da tela. */
export function Objective() {
  const area = useStore(sessionStore, ({ area }) => area);
  const text = useStore(progressStore, (progress) => objectiveOf(progress, area));
  const playing = useStore(sessionStore, ({ phase }) => phase === 'playing') && area !== null;
  const inFight = useStore(bossStore, ({ name }) => name !== null);
  const shown = useDeviceText(text ?? '');
  return playing && !inFight && shown && <p className="objective">{shown}</p>;
}
