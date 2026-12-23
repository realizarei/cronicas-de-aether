import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bondSkills } from './bondSkills';
import { classCombat } from './combat';
import { enemies } from './enemies';
import { forgeSkills } from './forgeSkills';
import { starSkills } from './starSkills';

describe('desenhos do combate', () => {
  it('existem para cada golpe, projétil, habilidade e inimigo', () => {
    const names = [...Object.keys(enemies), 'shot-gosma', 'aim'];
    for (const [id, { attack, skill }] of Object.entries(classCombat)) {
      names.push(attack.kind === 'melee' ? `slash-${id}` : `shot-${attack.shot.look}`);
      for (const effect of [
        ...skill.effects,
        ...starSkills[id as keyof typeof starSkills].effects,
        ...bondSkills[id as keyof typeof bondSkills].effects,
        ...forgeSkills[id as keyof typeof forgeSkills].effects,
      ]) {
        if (effect.kind === 'burst' || effect.kind === 'zone') names.push(`burst-${effect.look}`);
        if (effect.kind === 'ward' && effect.revenge) names.push(`burst-${effect.revenge.look}`);
        if (effect.kind === 'orbit') names.push(`shot-${effect.look}`);
        if (effect.kind === 'chain') names.push(`slash-${effect.look}`);
        if (effect.kind === 'volley' || effect.kind === 'hunt')
          names.push(`shot-${effect.shot.look}`);
      }
    }
    const missing = names.filter((name) => !existsSync(`public/assets/combat/${name}.png`));
    expect(missing).toEqual([]);
  });
});
