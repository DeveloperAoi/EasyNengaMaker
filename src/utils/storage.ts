import type { NengajoDesign, SavedNengajo, UiTextSize } from "@/src/types/nengajo";

const DB_NAME = "kantan_nengajo_db";
const DB_VERSION = 1;
const STORE_SAVED = "saved_cards";
const STORE_DRAFT = "current_draft";
const LS_TEXT_SIZE_KEY = "kantan_nengajo_text_size";
const LS_FALLBACK_SAVED_KEY = "kantan_nengajo_saved_fallback";
const LS_FALLBACK_DRAFT_KEY = "kantan_nengajo_draft_fallback";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB is not supported"));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_SAVED)) {
        db.createObjectStore(STORE_SAVED, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORE_DRAFT)) {
        db.createObjectStore(STORE_DRAFT, { keyPath: "key" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Failed to open IndexedDB"));
  });
}

export function loadUiTextSize(): UiTextSize {
  try {
    const val = window.localStorage.getItem(LS_TEXT_SIZE_KEY);
    if (val === "standard" || val === "large" || val === "xlarge") {
      return val;
    }
  } catch {
    // ignore storage errors
  }
  return "standard";
}

export function saveUiTextSize(size: UiTextSize): void {
  try {
    window.localStorage.setItem(LS_TEXT_SIZE_KEY, size);
  } catch {
    // ignore storage errors
  }
}

export async function saveDraftDesign(design: NengajoDesign): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_DRAFT, "readwrite");
      tx.objectStore(STORE_DRAFT).put({ key: "active", design, updatedAt: Date.now() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    try {
      window.localStorage.setItem(LS_FALLBACK_DRAFT_KEY, JSON.stringify(design));
    } catch {
      // ignore if localStorage is full
    }
  }
}

export async function loadDraftDesign(): Promise<NengajoDesign | null> {
  try {
    const db = await openDatabase();
    const result = await new Promise<{ design: NengajoDesign } | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_DRAFT, "readonly");
      const req = tx.objectStore(STORE_DRAFT).get("active");
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (result?.design) return result.design;
  } catch {
    // fallback to localStorage
  }
  try {
    const raw = window.localStorage.getItem(LS_FALLBACK_DRAFT_KEY);
    if (raw) return JSON.parse(raw) as NengajoDesign;
  } catch {
    // ignore
  }
  return null;
}

export async function listSavedNengajo(): Promise<SavedNengajo[]> {
  try {
    const db = await openDatabase();
    const items = await new Promise<SavedNengajo[]>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVED, "readonly");
      const req = tx.objectStore(STORE_SAVED).getAll();
      req.onsuccess = () => resolve((req.result as SavedNengajo[]) ?? []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return items.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    try {
      const raw = window.localStorage.getItem(LS_FALLBACK_SAVED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedNengajo[];
        return parsed.sort((a, b) => b.updatedAt - a.updatedAt);
      }
    } catch {
      // ignore
    }
    return [];
  }
}

export async function upsertSavedNengajo(item: SavedNengajo): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVED, "readwrite");
      tx.objectStore(STORE_SAVED).put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    const existing = await listSavedNengajo();
    const filtered = existing.filter((x) => x.id !== item.id);
    filtered.unshift(item);
    window.localStorage.setItem(LS_FALLBACK_SAVED_KEY, JSON.stringify(filtered));
  }
}

export async function deleteSavedNengajo(id: string): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVED, "readwrite");
      tx.objectStore(STORE_SAVED).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    const existing = await listSavedNengajo();
    const filtered = existing.filter((x) => x.id !== id);
    window.localStorage.setItem(LS_FALLBACK_SAVED_KEY, JSON.stringify(filtered));
  }
}
