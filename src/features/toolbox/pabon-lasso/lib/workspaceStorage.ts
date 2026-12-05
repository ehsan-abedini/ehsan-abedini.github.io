const DB_NAME = 'pabon-lasso';
const STORE = 'workspaces';
const KEY = 'active';

export class WorkspaceConflict extends Error {}

type Entry = { revision: string; snapshot: unknown };

async function openWorkspace(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onerror = () => reject(request.error);
    let blocked = false;
    request.onblocked = () => {
      blocked = true;
      reject(new Error('Workspace database blocked'));
    };
    request.onsuccess = () => {
      const db = request.result;
      if (blocked) db.close();
      else {
        db.onversionchange = () => db.close();
        resolve(db);
      }
    };
  });
}

function parseEntry(raw: unknown): Entry | null {
  if (raw === undefined) return null;
  if (typeof raw !== 'object' || raw === null || !('revision' in raw) ||
      typeof raw.revision !== 'string' || !('snapshot' in raw)) {
    throw new Error('Invalid workspace record');
  }
  return { revision: raw.revision, snapshot: raw.snapshot };
}

export async function readWorkspace(): Promise<Entry | null> {
  const db = await openWorkspace();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const request = tx.objectStore(STORE).get(KEY);
      tx.onabort = () => reject(tx.error);
      tx.oncomplete = () => {
        try { resolve(parseEntry(request.result)); }
        catch (error) { reject(error); }
      };
    });
  } finally { db.close(); }
}

// Passing null deletes only the revision this tab actually loaded or saved.
export async function writeWorkspace(expected: string | null, snapshot: object | null): Promise<string | null> {
  const next = snapshot === null ? null : { revision: crypto.randomUUID(), snapshot };
  const db = await openWorkspace();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      const store = tx.objectStore(STORE);
      const request = store.get(KEY);
      let failure: unknown;
      tx.onabort = () => reject(failure ?? tx.error);
      tx.oncomplete = () => resolve(next?.revision ?? null);
      request.onsuccess = () => {
        try {
          if ((parseEntry(request.result)?.revision ?? null) !== expected) {
            throw new WorkspaceConflict('Workspace changed in another tab');
          }
          if (next) store.put(next, KEY);
          else store.delete(KEY);
        } catch (error) {
          failure = error;
          tx.abort();
        }
      };
    });
  } finally { db.close(); }
}
