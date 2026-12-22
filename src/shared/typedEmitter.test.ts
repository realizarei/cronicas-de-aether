import { describe, expect, it, vi } from 'vitest';
import { TypedEmitter } from './typedEmitter';

interface Messages {
  hit: { damage: number };
  died: { id: string };
}

describe('TypedEmitter', () => {
  it('entrega os dados só para quem ouve aquela mensagem', () => {
    const emitter = new TypedEmitter<Messages>();
    const onHit = vi.fn();
    const onDied = vi.fn();
    emitter.on('hit', onHit);
    emitter.on('died', onDied);
    emitter.emit('hit', { damage: 7 });
    expect(onHit).toHaveBeenCalledExactlyOnceWith({ damage: 7 });
    expect(onDied).not.toHaveBeenCalled();
  });

  it('para de entregar depois de remover o ouvinte', () => {
    const emitter = new TypedEmitter<Messages>();
    const listener = vi.fn();
    const off = emitter.on('hit', listener);
    off();
    emitter.emit('hit', { damage: 1 });
    expect(listener).not.toHaveBeenCalled();
  });

  it('não pula ouvintes quando um deles se remove durante a emissão', () => {
    const emitter = new TypedEmitter<Messages>();
    const second = vi.fn();
    const off = emitter.on('hit', () => off());
    emitter.on('hit', second);
    emitter.emit('hit', { damage: 1 });
    expect(second).toHaveBeenCalledOnce();
  });
});
