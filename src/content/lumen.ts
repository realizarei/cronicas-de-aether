/** Ajustes do capítulo 17, Lúmen. */
export const SERAPH = {
  name: 'Serafim Primeiro',
  title: 'Ele só quer ajudar',
  health: 15_000,
  xp: 2600,
  guarded: 0.42,
  openMs: 2300,
  walk: 46,
  /** A virada, e até onde a vida dele desce enquanto o herói está sendo apagado. */
  eraseAt: 0.62,
  callAt: 0.3,
  damage: { pillar: 0.26, sweep: 0.26, ring: 0.2, feather: 0.12, erase: 0.14 },
  /** O golpe que apaga: de quanto em quanto tempo ele vem, e o aviso. */
  erase: { everyMs: 6800, warnMs: 1500, radius: 74 },
  /** Uma voz de cada vez. Quem ficou esperando demora mais a chamar. */
  call: { keptMs: 2600, waitingMs: 5200, otherMs: 3600 },
};
