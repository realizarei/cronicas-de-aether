/** Resolve `{com teclado|com toque}` nos textos que ensinam os controles. */
export function forDevice(text: string, touch: boolean): string {
  return text.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_match, keyboard: string, finger: string) =>
    touch ? finger : keyboard,
  );
}
