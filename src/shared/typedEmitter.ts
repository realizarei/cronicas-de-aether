type Listener<T> = (payload: T) => void;

/** Emissor tipado: o mapa associa cada nome de mensagem ao formato dos seus dados. */
export class TypedEmitter<Messages extends object> {
  private readonly listeners = new Map<keyof Messages, Set<Listener<never>>>();

  /** Registra um ouvinte e devolve a função que o remove. */
  on<K extends keyof Messages>(name: K, listener: Listener<Messages[K]>): () => void {
    const group = this.listeners.get(name) ?? new Set();
    group.add(listener);
    this.listeners.set(name, group);
    return () => {
      group.delete(listener);
    };
  }

  emit<K extends keyof Messages>(name: K, payload: Messages[K]): void {
    // A cópia permite que um ouvinte se remova durante a emissão.
    for (const listener of [...(this.listeners.get(name) ?? [])]) {
      (listener as Listener<Messages[K]>)(payload);
    }
  }
}
