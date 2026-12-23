import { describe, expect, it } from 'vitest';
import { rollSide, type Side, sideStep } from './rollSide';

const sides: readonly Side[] = ['back', 'front', 'left', 'right'];

describe('rollSide', () => {
  it('quem encara o adversário lá em cima tem a esquerda na esquerda da tela', () => {
    // O adversário está em cima: dele até o jogador é para baixo.
    const away = { x: 0, y: 1 };
    expect(rollSide({ x: -1, y: 0 }, away)).toBe('left');
    expect(rollSide({ x: 1, y: 0 }, away)).toBe('right');
    expect(rollSide({ x: 0, y: 1 }, away)).toBe('back');
    expect(rollSide({ x: 0, y: -1 }, away)).toBe('front');
  });

  it('o golpe marcado cai no mesmo lado que ele aprendeu, em qualquer ângulo', () => {
    for (let angle = 0; angle < Math.PI * 2; angle += 0.3) {
      const away = { x: Math.cos(angle), y: Math.sin(angle) };
      for (const side of sides) expect(rollSide(sideStep(side, away), away)).toBe(side);
    }
  });
});
