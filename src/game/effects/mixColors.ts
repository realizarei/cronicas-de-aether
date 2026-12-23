/** Cor entre `from` e `to`, com `t` de 0 a 1. */
export function mixColors(from: number, to: number, t: number): number {
  const part = (shift: number) => {
    const [a, b] = [(from >> shift) & 255, (to >> shift) & 255];
    return Math.round(a + (b - a) * t) << shift;
  };
  return part(16) | part(8) | part(0);
}
