import { describe, expect, it } from 'vitest';
import { codesOf, DEFAULT_KEYS, keyName, moveName, rebind, repairKeys } from './keys';

describe('as teclas', () => {
  it('de fábrica, o Shift rola e o Espaço pula', () => {
    expect(keyName(DEFAULT_KEYS.roll)).toBe('Shift');
    expect(keyName(DEFAULT_KEYS.jump)).toBe('Espaço');
    expect(moveName(DEFAULT_KEYS)).toBe('WASD');
  });

  it('tecla que já tinha dono troca de lugar, e nenhuma ação fica sem tecla', () => {
    const keys = rebind(DEFAULT_KEYS, 'jump', 'KeyQ');
    expect(keys).toMatchObject({ jump: 'KeyQ', skill: 'Space' });
    expect(new Set(Object.values(keys ?? {})).size).toBe(Object.keys(DEFAULT_KEYS).length);
  });

  it('recusa Esc, Enter, e o mouse para andar e conversar, até numa troca', () => {
    expect(rebind(DEFAULT_KEYS, 'jump', 'Escape')).toBeNull();
    expect(rebind(DEFAULT_KEYS, 'jump', 'Enter')).toBeNull();
    expect(rebind(DEFAULT_KEYS, 'act', 'Mouse2')).toBeNull();
    expect(rebind(DEFAULT_KEYS, 'attack', 'KeyE')).toBeNull();
    expect(rebind(DEFAULT_KEYS, 'roll', 'Mouse1')).toMatchObject({ roll: 'Mouse1' });
  });

  it('as setas andam até ganharem outra função', () => {
    expect(codesOf(DEFAULT_KEYS, 'up')).toEqual(['KeyW', 'ArrowUp']);
    const keys = rebind(DEFAULT_KEYS, 'jump', 'ArrowUp');
    expect(keys && codesOf(keys, 'up')).toEqual(['KeyW']);
  });

  it('mostra os sinais do teclado brasileiro', () => {
    expect(keyName('BracketLeft')).toBe('´');
    expect(keyName('Semicolon', { Semicolon: ';' })).toBe(';');
    expect(keyName('Digit4')).toBe('4');
  });

  it('guarda estragada volta ao padrão', () => {
    expect(repairKeys(null)).toEqual(DEFAULT_KEYS);
    expect(repairKeys({ ...DEFAULT_KEYS, roll: 'KeyE' })).toEqual(DEFAULT_KEYS);
    expect(repairKeys({ ...DEFAULT_KEYS, roll: 'KeyC' }).roll).toBe('KeyC');
  });
});
