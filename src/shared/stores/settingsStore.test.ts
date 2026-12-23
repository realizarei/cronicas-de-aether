import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, repairSettings, SETTING_VALUES } from './settingsStore';

describe('configurações', () => {
  it('todo padrão está entre os valores do menu', () => {
    for (const [key, value] of Object.entries(DEFAULT_SETTINGS))
      expect(SETTING_VALUES[key as keyof typeof SETTING_VALUES]).toContain(value);
  });

  it('guarda o que vale e conserta o resto', () => {
    const fixed = repairSettings({ shake: 0, brightness: 999, text: 'instant', extra: 1 });
    expect(fixed).toEqual({ ...DEFAULT_SETTINGS, shake: 0, text: 'instant' });
    expect(repairSettings(null)).toEqual(DEFAULT_SETTINGS);
  });
});
