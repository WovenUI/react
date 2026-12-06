// Change notification shared by every service, read through useSyncExternalStore.
export class Store {
  #listeners = new Set<() => void>();
  #version = 0;

  subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  getSnapshot = (): number => this.#version;

  protected notify(): void {
    this.#version += 1;
    for (const listener of this.#listeners) listener();
  }
}
