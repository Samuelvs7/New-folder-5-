import type { ExamSession, AnswerKeyOverrideStore } from '../types/exam';

const DB_NAME = 'dsc_exam_arena_db';
const DB_VERSION = 1;
const STORE_SESSION = 'exam_sessions';
const STORE_HISTORY = 'exam_history';
const STORE_META = 'app_meta';

const CANDIDATE_NAME_KEY = 'candidate_name';

const LS_FALLBACK_SESSION = 'dsc_exam_arena_active_session_v1';
const LS_FALLBACK_HISTORY = 'dsc_exam_arena_history_v1';
const LS_FALLBACK_KEY = 'dsc_exam_arena_custom_key_v1';
const LS_FALLBACK_NAME = 'ap_dsc_cbt_candidate_name_v1';

let dbPromise: Promise<IDBDatabase> | null = null;

function activeSessionKey(candidateId: string, paperId: string): string {
  return `active_session:${candidateId}:${paperId}`;
}

function customKeyStoreKey(candidateId: string, paperId: string): string {
  return `custom_answer_key:${candidateId}:${paperId}`;
}

function localSessionKey(candidateId: string, paperId: string): string {
  return `${LS_FALLBACK_SESSION}:${candidateId}:${paperId}`;
}

function localKeyKey(candidateId: string, paperId: string): string {
  return `${LS_FALLBACK_KEY}:${candidateId}:${paperId}`;
}

function openDatabase(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_SESSION)) {
        db.createObjectStore(STORE_SESSION);
      }
      if (!db.objectStoreNames.contains(STORE_HISTORY)) {
        db.createObjectStore(STORE_HISTORY, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
  return dbPromise;
}

async function idbGet<T>(storeName: string, key: IDBValidKey): Promise<T | null> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const req = tx.objectStore(storeName).get(key);
    req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
    req.onerror = () => reject(req.error);
  });
}

async function idbPut<T>(storeName: string, value: T, key?: IDBValidKey): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = key !== undefined ? store.put(value, key) : store.put(value);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function idbDelete(storeName: string, key: IDBValidKey): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const req = tx.objectStore(storeName).delete(key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function idbGetAll<T>(storeName: string): Promise<T[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const req = tx.objectStore(storeName).getAll();
    req.onsuccess = () => resolve((req.result as T[]) ?? []);
    req.onerror = () => reject(req.error);
  });
}

export async function saveActiveSession(session: ExamSession): Promise<void> {
  try {
    localStorage.setItem(localSessionKey(session.candidateId, session.paperId), JSON.stringify(session));
  } catch {
    // Ignore quota errors on fallback copy
  }
  try {
    await idbPut(STORE_SESSION, session, activeSessionKey(session.candidateId, session.paperId));
  } catch {
    // localStorage copy already saved
  }
}

export async function loadActiveSession(candidateId: string, paperId: string): Promise<ExamSession | null> {
  const key = activeSessionKey(candidateId, paperId);
  try {
    const session = await idbGet<ExamSession>(STORE_SESSION, key);
    if (session) return session;
  } catch {
    // Fallback below
  }
  try {
    const raw = localStorage.getItem(localSessionKey(candidateId, paperId));
    if (raw) return JSON.parse(raw) as ExamSession;
  } catch {
    return null;
  }
  return null;
}

export async function clearActiveSession(candidateId: string, paperId: string): Promise<void> {
  try {
    localStorage.removeItem(localSessionKey(candidateId, paperId));
  } catch {
    // ignore
  }
  try {
    await idbDelete(STORE_SESSION, activeSessionKey(candidateId, paperId));
  } catch {
    // ignore
  }
}

export async function saveHistoryEntry(session: ExamSession): Promise<void> {
  try {
    const existing = await loadHistoryEntries();
    const filtered = existing.filter((item) => item.id !== session.id);
    const updated = [session, ...filtered].slice(0, 20);
    localStorage.setItem(LS_FALLBACK_HISTORY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  try {
    await idbPut(STORE_HISTORY, session);
  } catch {
    // ignore
  }
}

export async function loadHistoryEntries(candidateId?: string, paperId?: string): Promise<ExamSession[]> {
  const filterEntries = (entries: ExamSession[]) =>
    entries
      .filter((item) => (!candidateId || item.candidateId === candidateId) && (!paperId || item.paperId === paperId))
      .sort((a, b) => (b.submittedAt ?? b.startedAt) - (a.submittedAt ?? a.startedAt));
  try {
    const all = await idbGetAll<ExamSession>(STORE_HISTORY);
    if (all.length > 0) {
      return filterEntries(all);
    }
  } catch {
    // fallback below
  }
  try {
    const raw = localStorage.getItem(LS_FALLBACK_HISTORY);
    if (raw) return filterEntries(JSON.parse(raw) as ExamSession[]);
  } catch {
    return [];
  }
  return [];
}

export async function saveCustomAnswerKey(
  store: AnswerKeyOverrideStore,
  candidateId: string,
  paperId: string
): Promise<void> {
  try {
    localStorage.setItem(localKeyKey(candidateId, paperId), JSON.stringify(store));
  } catch {
    // ignore
  }
  try {
    await idbPut(STORE_META, store, customKeyStoreKey(candidateId, paperId));
  } catch {
    // ignore
  }
}

export async function loadCustomAnswerKey(
  candidateId: string,
  paperId: string
): Promise<AnswerKeyOverrideStore | null> {
  try {
    const data = await idbGet<AnswerKeyOverrideStore>(STORE_META, customKeyStoreKey(candidateId, paperId));
    if (data) return data;
  } catch {
    // fallback
  }
  try {
    const raw = localStorage.getItem(localKeyKey(candidateId, paperId));
    if (raw) return JSON.parse(raw) as AnswerKeyOverrideStore;
  } catch {
    return null;
  }
  return null;
}

export async function clearCustomAnswerKey(candidateId: string, paperId: string): Promise<void> {
  try {
    localStorage.removeItem(localKeyKey(candidateId, paperId));
  } catch {
    // ignore
  }
  try {
    await idbDelete(STORE_META, customKeyStoreKey(candidateId, paperId));
  } catch {
    // ignore
  }
}

export async function saveCandidateName(name: string): Promise<void> {
  try {
    localStorage.setItem(LS_FALLBACK_NAME, name);
  } catch {
    // ignore
  }
  try {
    await idbPut(STORE_META, name, CANDIDATE_NAME_KEY);
  } catch {
    // ignore
  }
}

export async function loadCandidateName(): Promise<string> {
  try {
    const name = await idbGet<string>(STORE_META, CANDIDATE_NAME_KEY);
    if (name) return name;
  } catch {
    // fallback
  }
  try {
    return localStorage.getItem(LS_FALLBACK_NAME) ?? '';
  } catch {
    return '';
  }
}
