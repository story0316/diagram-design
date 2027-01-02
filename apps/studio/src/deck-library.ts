import { DeckIRSchema, type DeckIR } from "@diagram-design/ir";

export interface SavedDeckEntry {
  id: string;
  name: string;
  updatedAt: number;
  slideCount: number;
  theme: DeckIR["theme"];
  deck: DeckIR;
}

const LIBRARY_STORAGE_KEY = "diagram-design:deck-library:v1";
const ACTIVE_ID_STORAGE_KEY = "diagram-design:active-deck-id:v1";
const FAVORITES_STORAGE_KEY = "diagram-design:gallery-favorites:v1";

function safeParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function listSavedDecks(): SavedDeckEntry[] {
  if (typeof window === "undefined") return [];
  const parsed = safeParse<SavedDeckEntry[]>(window.localStorage.getItem(LIBRARY_STORAGE_KEY));
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((e) => e && typeof e.id === "string" && e.deck && Array.isArray(e.deck.slides));
}

function writeLibrary(entries: SavedDeckEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(entries.slice(0, 24)));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getActiveDeckId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACTIVE_ID_STORAGE_KEY);
}

export function setActiveDeckId(id: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ACTIVE_ID_STORAGE_KEY, id);
  } catch {
    // ignore
  }
}

export function upsertSavedDeck(
  id: string,
  name: string,
  deck: DeckIR,
): SavedDeckEntry[] {
  const existing = listSavedDecks();
  const nextEntry: SavedDeckEntry = {
    id,
    name: name.trim() || deck.title || "새 보고서",
    updatedAt: Date.now(),
    slideCount: deck.slides.length,
    theme: deck.theme,
    deck,
  };
  const idx = existing.findIndex((e) => e.id === id);
  const next =
    idx >= 0
      ? existing.map((e, i) => (i === idx ? nextEntry : e))
      : [nextEntry, ...existing];
  writeLibrary(next);
  setActiveDeckId(id);
  return next;
}

export function createNewDeckEntry(name: string, deck: DeckIR): { entry: SavedDeckEntry; list: SavedDeckEntry[] } {
  const id = `deck-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const cloned = JSON.parse(JSON.stringify(deck)) as DeckIR;
  cloned.title = name.trim() || cloned.title;
  const list = upsertSavedDeck(id, cloned.title, cloned);
  const entry = list.find((e) => e.id === id) ?? list[0];
  return { entry, list };
}

export function renameSavedDeck(id: string, newName: string): SavedDeckEntry[] {
  const trimmed = newName.trim();
  if (!trimmed) return listSavedDecks();
  const next = listSavedDecks().map((e) =>
    e.id === id
      ? {
          ...e,
          name: trimmed,
          updatedAt: Date.now(),
          deck: { ...e.deck, title: trimmed },
        }
      : e,
  );
  writeLibrary(next);
  return next;
}

export function duplicateSavedDeck(id: string): { entry: SavedDeckEntry | null; list: SavedDeckEntry[] } {
  const existing = listSavedDecks();
  const target = existing.find((e) => e.id === id);
  if (!target) return { entry: null, list: existing };
  return createNewDeckEntry(`${target.name} (복사본)`, target.deck);
}

export function deleteSavedDeck(id: string): SavedDeckEntry[] {
  const next = listSavedDecks().filter((e) => e.id !== id);
  writeLibrary(next);
  return next;
}

/* ===== Gallery Favorites (★) ===== */
export function loadFavoriteKinds(): string[] {
  if (typeof window === "undefined") return [];
  const parsed = safeParse<string[]>(window.localStorage.getItem(FAVORITES_STORAGE_KEY));
  return Array.isArray(parsed) ? parsed : [];
}

export function saveFavoriteKinds(kinds: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(kinds));
  } catch {
    // ignore
  }
}

/* ===== Serverless Compressed URL Share (#share=...) ===== */
function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(str: string): Uint8Array<ArrayBuffer> {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export async function encodeDeckToShareHash(deck: DeckIR): Promise<string> {
  const json = JSON.stringify(deck);
  const rawBytes = new TextEncoder().encode(json);
  if (typeof CompressionStream !== "undefined") {
    const cs = new CompressionStream("gzip");
    const writer = cs.writable.getWriter();
    void writer.write(rawBytes);
    void writer.close();
    const compressed = new Uint8Array(await new Response(cs.readable).arrayBuffer());
    return `#share=gz.${bytesToBase64Url(compressed)}`;
  }
  return `#share=raw.${bytesToBase64Url(rawBytes)}`;
}

export async function decodeDeckFromShareHash(hash: string): Promise<DeckIR | null> {
  if (!hash.startsWith("#share=")) return null;
  const payload = hash.slice("#share=".length).trim();
  if (!payload) return null;
  try {
    let jsonStr: string;
    if (payload.startsWith("gz.") && typeof DecompressionStream !== "undefined") {
      const compressed = base64UrlToBytes(payload.slice(3));
      const ds = new DecompressionStream("gzip");
      const writer = ds.writable.getWriter();
      void writer.write(compressed);
      void writer.close();
      const raw = new Uint8Array(await new Response(ds.readable).arrayBuffer());
      jsonStr = new TextDecoder().decode(raw);
    } else if (payload.startsWith("raw.")) {
      jsonStr = new TextDecoder().decode(base64UrlToBytes(payload.slice(4)));
    } else {
      return null;
    }
    return DeckIRSchema.parse(JSON.parse(jsonStr));
  } catch {
    return null;
  }
}
