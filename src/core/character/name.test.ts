import { describe, expect, it } from 'vitest';
import { filterName, finishName } from './name';

describe('filterName', () => {
  it('mantém acentos, espaço, hífen e apóstrofo', () => {
    expect(filterName("João d'Ávila-3")).toBe("João d'Ávila-3");
  });

  it('tira símbolos, espaços repetidos e o que passa de 16 letras', () => {
    expect(filterName('  <b>Zé</b>   ')).toBe('bZéb ');
    expect(filterName('a'.repeat(30))).toHaveLength(16);
  });

  it('deixa o espaço do fim, para dar para digitar o segundo nome', () => {
    expect(filterName('Ana ')).toBe('Ana ');
  });
});

describe('finishName', () => {
  it('apara o nome', () => {
    expect(finishName(' Ana ')).toBe('Ana');
  });

  it('recusa nome vazio ou sem letras', () => {
    expect(finishName('   ')).toBeNull();
    expect(finishName('-- 12')).toBeNull();
  });
});
