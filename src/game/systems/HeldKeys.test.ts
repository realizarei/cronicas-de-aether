import { describe, expect, it } from 'vitest';
import { HeldKeys } from './HeldKeys';

const key = (type: string, code: string, extra = {}) =>
  Object.assign(new Event(type), { code, ...extra });

describe('teclas seguradas', () => {
  it('guarda enquanto a tecla está apertada', () => {
    const page = new EventTarget();
    const keys = new HeldKeys(page);
    page.dispatchEvent(key('keydown', 'KeyD'));
    expect(keys.has('KeyD', 'ArrowRight')).toBe(true);
    page.dispatchEvent(key('keyup', 'KeyD'));
    expect(keys.has('KeyD')).toBe(false);
  });

  it('solta tudo quando a soltura pode ter se perdido', () => {
    const page = new EventTarget();
    const keys = new HeldKeys(page);
    for (const type of ['blur', 'contextmenu', 'visibilitychange']) {
      page.dispatchEvent(key('keydown', 'KeyD'));
      page.dispatchEvent(new Event(type));
      expect(keys.has('KeyD')).toBe(false);
    }
    page.dispatchEvent(key('keydown', 'KeyD'));
    page.dispatchEvent(key('keydown', 'Tab', { altKey: true }));
    expect(keys.has('KeyD')).toBe(false);
  });
});
