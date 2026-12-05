const STORE = 'workspaces';

export class WorkspaceConflict extends Error {}

export type WorkspaceEntry = { revision: string; snapshot: unknown };

async function openWorkspace(database: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(database, 1);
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

function parseEntry(raw: unknown): WorkspaceEntry | null {
  if (raw === undefined) return null;
  if (typeof raw !== 'object' || raw === null || !('revision' in raw) ||
      typeof raw.revision !== 'string' || !('snapshot' in raw)) {
    throw new Error('Invalid workspace record');
  }
  return { revision: raw.revision, snapshot: raw.snapshot };
}

async function readWorkspace(database: string, key: string): Promise<WorkspaceEntry | null> {
  const db = await openWorkspace(database);
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const request = tx.objectStore(STORE).get(key);
      tx.onabort = () => reject(tx.error);
      tx.oncomplete = () => {
        try { resolve(parseEntry(request.result)); }
        catch (error) { reject(error); }
      };
    });
  } finally { db.close(); }
}

// Compare and write in the same transaction. Null expects an absent record.
async function writeWorkspace(database: string, key: string, expected: string | null, snapshot: object): Promise<string> {
  const next = { revision: crypto.randomUUID(), snapshot };
  const db = await openWorkspace(database);
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      const store = tx.objectStore(STORE);
      const request = store.get(key);
      let failure: unknown;
      tx.onabort = () => reject(failure ?? tx.error);
      tx.oncomplete = () => resolve(next.revision);
      request.onsuccess = () => {
        try {
          if ((parseEntry(request.result)?.revision ?? null) !== expected) {
            throw new WorkspaceConflict('Workspace changed in another tab');
          }
          store.put(next, key);
        } catch (error) {
          failure = error;
          tx.abort();
        }
      };
    });
  } finally { db.close(); }
}

const DATABASE = 'research-toolbox-workspaces';

export type WorkspaceDraft = WorkspaceEntry & { id: string; savedAt: number; baseRevision: string | null };

function isDraft(raw: unknown): raw is WorkspaceDraft {
  return typeof raw === 'object' && raw !== null &&
    'id' in raw && typeof raw.id === 'string' && 'revision' in raw && typeof raw.revision === 'string' &&
    'savedAt' in raw && typeof raw.savedAt === 'number' && Number.isFinite(raw.savedAt) &&
    'baseRevision' in raw && (raw.baseRevision === null || typeof raw.baseRevision === 'string') && 'snapshot' in raw;
}

async function draftTransaction<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore, done: (result: T) => void) => void): Promise<T> {
  const db = await openWorkspace(DATABASE);
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      let result: T;
      tx.onabort = () => reject(tx.error ?? new Error('Draft transaction aborted'));
      tx.oncomplete = () => resolve(result);
      try { run(tx.objectStore(STORE), value => { result = value; }); }
      catch (error) { tx.abort(); reject(error); }
    });
  } finally { db.close(); }
}

export function createWorkspaceStore(toolId: string, analysisId: string) {
  const key = JSON.stringify([toolId, analysisId]);
  return {
    read: () => readWorkspace(DATABASE, key),
    write: (expected: string | null, snapshot: object) => writeWorkspace(DATABASE, key, expected, snapshot),
    listDrafts: () => draftTransaction<WorkspaceDraft[]>('readonly', (store, done) => {
      const request = store.getAll(IDBKeyRange.bound([key, 'draft'], [key, 'draft', []], true, true));
      request.onsuccess = () => done(request.result.filter(isDraft).sort((a, b) => b.savedAt - a.savedAt));
    }),
    saveDraft: (id: string, baseRevision: string | null, snapshot: object) =>
      draftTransaction<WorkspaceDraft>('readwrite', (store, done) => {
        const draft = { id, baseRevision, snapshot, revision: crypto.randomUUID(), savedAt: Date.now() };
        store.put(draft, [key, 'draft', id]);
        done(draft);
      }),
    applyDraft: (expected: string | null, draft: WorkspaceDraft, snapshot: object) =>
      draftTransaction<string | null>('readwrite', (store, done) => {
        const next = { revision: crypto.randomUUID(), snapshot };
        const draftKey = [key, 'draft', draft.id];
        const main = store.get(key);
        const pending = store.get(draftKey);
        pending.onsuccess = () => {
          try {
            const current: unknown = pending.result;
            if (!isDraft(current) || current.revision !== draft.revision ||
                (parseEntry(main.result)?.revision ?? null) !== expected) { done(null); return; }
            store.put(next, key);
            store.delete(draftKey);
            done(next.revision);
          } catch { store.transaction.abort(); }
        };
      }).then(next => {
        if (next === null) throw new WorkspaceConflict('Workspace or draft changed');
        return next;
      }),
    removeDraft: (draft: WorkspaceDraft) => draftTransaction<boolean>('readwrite', (store, done) => {
      const draftKey = [key, 'draft', draft.id];
      const request = store.get(draftKey);
      request.onsuccess = () => {
        const current: unknown = request.result;
        if (!isDraft(current) || current.revision !== draft.revision) { done(false); return; }
        store.delete(draftKey);
        done(true);
      };
    }),
  };
}

export async function migrateLegacyWorkspace(
  target: ReturnType<typeof createWorkspaceStore>,
  legacyDatabase: string,
  legacyKey: string,
  isValid: (value: unknown) => value is object,
): Promise<WorkspaceEntry | null> {
  const current = await target.read();
  if (current) return current;
  const legacy = await readWorkspace(legacyDatabase, legacyKey);
  if (!legacy) return target.read();
  if (!isValid(legacy.snapshot)) throw new Error('Invalid legacy workspace snapshot');
  try {
    const revision = await target.write(null, legacy.snapshot);
    return { revision, snapshot: legacy.snapshot };
  } catch (error) {
    if (!(error instanceof WorkspaceConflict)) throw error;
    const winner = await target.read();
    if (!winner) throw error;
    return winner;
  }
}
