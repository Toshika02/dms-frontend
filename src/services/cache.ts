import { openDB } from 'idb';

const dbPromise = openDB('dms-cache', 1, {
  upgrade(db) { db.createObjectStore('searches'); },
});

export async function saveSearch(key: string, value: unknown) {
  try { await (await dbPromise).put('searches', { value, at: Date.now() }, key); } catch { /* ignore quota errors */ }
}
export async function loadSearch<T>(key: string) {
  try { return (await (await dbPromise).get('searches', key)) as { value: T; at: number } | undefined; }
  catch { return undefined; }
}