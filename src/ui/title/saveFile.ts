import { blessings } from '@/content/blessings';
import { classes } from '@/content/classes';
import { races } from '@/content/races';
import { parseSave, type SaveData } from '@/shared/save';

const knows = (list: readonly { id: string }[], id: string) => list.some((item) => item.id === id);

/** Nome do arquivo, só com letras simples: "aether-kael-nivel-7.json". */
export function saveFileName({ name, level }: SaveData): string {
  const plain = name
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
  return `aether-${plain || 'heroi'}-nivel-${level}.json`;
}

/** Lê o conteúdo de um arquivo exportado. Devolve nulo se não for um salvamento que o jogo abra. */
export function readSaveFile(text: string): SaveData | null {
  const save = parseSave(text);
  if (!save) return null;
  const known =
    knows(races, save.race) && knows(classes, save.job) && knows(blessings, save.blessing);
  return known ? save : null;
}

/** Baixa o salvamento como arquivo. */
export function downloadSave(save: SaveData): void {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(save, null, 2)], { type: 'application/json' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = saveFileName(save);
  link.click();
  // O navegador ainda precisa do endereço por um instante para começar a baixar.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
