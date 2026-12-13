/**
 * Safe storage wrapper with in-memory fallback for restricted webviews
 * (Facebook/Instagram in-app browsers, Safari private mode, etc.).
 */

const memoryLocal = new Map<string, string>();
const memorySession = new Map<string, string>();

export function safeLocalGet(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryLocal.get(key) ?? null;
  }
}

export function safeLocalSet(key: string, value: string): void {
  memoryLocal.set(key, value);
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Fallback already stored in memoryLocal
  }
}

export function safeLocalRemove(key: string): void {
  memoryLocal.delete(key);
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage restriction
  }
}

export function safeSessionGet(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return memorySession.get(key) ?? null;
  }
}

export function safeSessionSet(key: string, value: string): void {
  memorySession.set(key, value);
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Fallback already stored in memorySession
  }
}

export function safeSessionRemove(key: string): void {
  memorySession.delete(key);
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // Ignore storage restriction
  }
}
