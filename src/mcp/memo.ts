import "server-only";

const globalForMemo = globalThis as typeof globalThis & {
  mcpLookups?: Map<string, Promise<unknown>>;
};
const cache = (globalForMemo.mcpLookups ??= new Map());

/**
 * Keeps place and city lookups (ids, slugs, coordinates) for the life of the server.
 * They rarely change and every search needs them. Failures are not kept.
 */
export function memoLookup<T>(key: string, load: () => Promise<T>): Promise<T> {
  let pending = cache.get(key) as Promise<T> | undefined;
  if (!pending) {
    pending = load();
    cache.set(key, pending);
    pending.catch(() => cache.delete(key));
  }
  return pending;
}
