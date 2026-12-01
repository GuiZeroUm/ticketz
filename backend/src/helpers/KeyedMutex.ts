import { Mutex } from "async-mutex";

interface Entry {
  mutex: Mutex;
  refs: number;
}

// Serializes work per key instead of process-wide: callers sharing a key run
// one at a time, callers with different keys never wait on each other. The
// entry is dropped as soon as nobody holds or waits for it, so the map only
// ever contains keys with work in flight.
export class KeyedMutex {
  private readonly entries = new Map<string, Entry>();

  async runExclusive<T>(key: string, callback: () => Promise<T>): Promise<T> {
    let entry = this.entries.get(key);
    if (!entry) {
      entry = { mutex: new Mutex(), refs: 0 };
      this.entries.set(key, entry);
    }
    entry.refs += 1;

    try {
      return await entry.mutex.runExclusive(callback);
    } finally {
      entry.refs -= 1;
      if (entry.refs === 0 && this.entries.get(key) === entry) {
        this.entries.delete(key);
      }
    }
  }

  get size(): number {
    return this.entries.size;
  }
}

export default KeyedMutex;
