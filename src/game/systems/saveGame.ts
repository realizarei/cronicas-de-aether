import { blessings } from '@/content/blessings';
import { classes } from '@/content/classes';
import { races } from '@/content/races';
import { commands } from '@/shared/commands';
import { lookFrom } from '@/shared/dressed';
import type { SaveArea } from '@/shared/save';
import { heroStore } from '@/shared/stores/heroStore';
import { playerStore } from '@/shared/stores/playerStore';
import { progressStore } from '@/shared/stores/progressStore';
import { saveStore, writeSave } from '@/shared/stores/saveStore';
import { isRematch } from '../arena/rematch';
import { heroVitals } from '../combat/heroVitals';

let area: SaveArea | undefined;

/** Salva ao chegar numa área. Daí em diante, também a cada ganho de experiência ou passo da história. */
export function saveOnArrival(at: SaveArea): void {
  if (!area) {
    heroStore.subscribe((now, before) => {
      if (now.xp !== before.xp || now.level !== before.level) save();
    });
    progressStore.subscribe(save);
    commands.on('look:changed', save);
  }
  area = at;
  save();
}

function save(): void {
  const { race, job, blessing, name, look } = playerStore.getState();
  // Uma revanche é lembrança: nada dela vai para o save.
  if (isRematch()) return;
  if (!area || !race || !job || !blessing || !name) return;
  const { level, xp } = heroStore.getState();
  writeSave({
    version: 1,
    name,
    race: race.id,
    job: job.id,
    blessing: blessing.id,
    ...(look ? { look } : {}),
    level,
    xp,
    area,
    progress: { ...progressStore.getState() },
  });
}

/** Recria o personagem salvo. Devolve a área onde ele estava, ou nada se não houver o que carregar. */
export function loadSave(): SaveArea | undefined {
  const { save: saved } = saveStore.getState();
  if (!saved) return undefined;
  const race = races.find(({ id }) => id === saved.race);
  const job = classes.find(({ id }) => id === saved.job);
  const blessing = blessings.find(({ id }) => id === saved.blessing);
  if (!race || !job || !blessing) return undefined;
  playerStore.setState({
    race,
    job,
    blessing,
    name: saved.name,
    look: lookFrom(saved.look, race.id),
  });
  progressStore.setState(saved.progress);
  heroVitals.resume(saved.level, saved.xp);
  return saved.area;
}
