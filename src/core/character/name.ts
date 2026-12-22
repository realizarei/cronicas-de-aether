export const MAX_NAME_LENGTH = 16;

/** Tira o que não pode em um nome enquanto a pessoa digita. */
export function filterName(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(/[^\p{L}\p{N} '-]/gu, '')
    .replace(/\s+/g, ' ')
    .trimStart()
    .slice(0, MAX_NAME_LENGTH);
}

/** Nome pronto para usar, ou null quando não tem nenhuma letra. */
export function finishName(raw: string): string | null {
  const name = filterName(raw).trimEnd();
  return /\p{L}/u.test(name) ? name : null;
}
