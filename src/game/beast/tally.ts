import { LOSSES } from '@/content/losses';
import type { ProgressState } from '@/shared/stores/progressStore';

const NEIGHBORS: Readonly<Record<string, string>> = {
  bram: 'o Bram',
  ivo: 'o Mestre Ivo',
  mercador: 'o Mercador',
};
const join = (names: readonly string[]) =>
  names.length > 1 ? `${names.slice(0, -1).join(', ')} e ${names.at(-1)}` : (names[0] ?? '');
const count = (value: number, one: string, many: string) =>
  value === 1 ? `1 ${one}` : `${value} ${many}`;

/** A viagem deste jogador em poucas linhas. Só entra o que aconteceu de verdade. */
export function gameTally(progress: ProgressState): string[] {
  const { promised, kept, gone, beira, verdict, cravings, dust, umbravel } = progress;
  const saved = Object.keys(NEIGHBORS).filter((id) => !gone.includes(id));
  const lines: string[] = [];
  if (progress.aurora !== 'whole' && gone.length)
    lines.push(
      `Naquela noite você salvou ${join(saved.map((id) => NEIGHBORS[id] ?? ''))}. Eu levei ${join(
        gone.filter((id) => id in NEIGHBORS).map((id) => NEIGHBORS[id] ?? ''),
      )}.`,
    );
  if (progress.altoraio === 'told' || progress.altoraio === 'defeated')
    lines.push(
      beira === 'whole'
        ? 'Quando Beira caiu, você olhou para trás.'
        : 'Quando Beira caiu, você foi buscar a luz primeiro.',
    );
  if (verdict === 'good') lines.push('Na trincheira, você disse que eu fui bom.');
  if (verdict === 'monster') lines.push('Na trincheira, você disse que eu fui um monstro.');
  if (verdict === 'both') lines.push('Na trincheira, você disse que eu fui os dois.');
  if (umbravel === 'told') lines.push('Você segurou a mão dela até ela soltar.');
  if (dust) lines.push(`Perguntaram se eles voltam. Você escreveu: “${dust}”`);
  if (promised.length)
    lines.push(
      `Você prometeu voltar ${count(promised.length, 'vez', 'vezes')}. Voltou ${count(
        promised.filter((id) => kept.includes(id)).length,
        'vez',
        'vezes',
      )}.`,
    );
  if (cravings > 0)
    lines.push(
      `Só mais um pouco: ${count(cravings, 'vez', 'vezes')}. Levou ${count(
        LOSSES.filter(({ uses }) => cravings >= uses).length,
        'coisa embora',
        'coisas embora',
      )}.`,
    );
  return lines;
}
