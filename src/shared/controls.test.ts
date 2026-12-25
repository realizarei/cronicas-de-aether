import { describe, expect, it } from 'vitest';
import { controlList } from './controls';
import { progressStore } from './stores/progressStore';

const keys = (patch: object, isTouch = false) =>
  controlList({ ...progressStore.getInitialState(), ...patch }, isTouch).map(([key]) => key);

describe('tela de controles', () => {
  it('no começo não anuncia nada que ainda não foi liberado', () => {
    const shown = keys({});
    for (const locked of ['Q', 'Segurar Espaço', 'Z', 'X']) expect(shown).not.toContain(locked);
  });

  it('mostra cada habilidade conforme ela chega', () => {
    expect(keys({ training: 'active' })).toContain('Q');
    expect(keys({ training: 'finished', king: 'defeated' })).toContain('Q e R');
    expect(keys({ training: 'finished', king: 'defeated' }, true)).toContain('Faísca e estrela');
  });

  it('mostra os prêmios do fim da história', () => {
    const all = { altoraio: 'told', horava: 'told', cristalys: 'told' };
    expect(keys(all)).toEqual(expect.arrayContaining(['Segurar Espaço', 'Z', 'X']));
    expect(keys(all, true)).toEqual(
      expect.arrayContaining(['Segurar a seta para cima', 'Relógio no alto', 'Espelho no alto']),
    );
  });

  it('depois que Vésper leva os pedaços, as habilidades das luzes somem', () => {
    const all = { training: 'finished', king: 'defeated', altoraio: 'told', soniria: 'told' };
    const shown = keys({ ...all, horava: 'told', cristalys: 'told' });
    for (const lost of ['Q', 'Q e R', 'Segurar Espaço', 'Z', 'X'])
      expect(shown).not.toContain(lost);
  });
});
