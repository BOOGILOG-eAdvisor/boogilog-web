const storageKey = "boogilog.auth-session.v1";
const sessionDurationMs = 7 * 24 * 60 * 60 * 1000;

interface StoredAuthSession {
  token: string;
  expiresAt: number;
  source: "live" | "mock";
}

function readSession(): StoredAuthSession | null {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || !("token" in value) || typeof value.token !== "string" ||
      !("expiresAt" in value) || typeof value.expiresAt !== "number" || !Number.isFinite(value.expiresAt) ||
      !("source" in value) || (value.source !== "live" && value.source !== "mock")) {
      localStorage.removeItem(storageKey);
      return null;
    }
    if (value.expiresAt <= Date.now()) {
      localStorage.removeItem(storageKey);
      return null;
    }
    return value as StoredAuthSession;
  } catch {
    return null;
  }
}

export function storeAuthSession(token: string, source: StoredAuthSession["source"]): void {
  localStorage.setItem(storageKey, JSON.stringify({ token, source, expiresAt: Date.now() + sessionDurationMs } satisfies StoredAuthSession));
}

export function getLiveAccessToken(): string | null {
  const session = readSession();
  return session?.source === "live" ? session.token : null;
}

export function hasAuthSession(): boolean {
  return readSession() !== null;
}

export function clearAuthSession(): void {
  localStorage.removeItem(storageKey);
}
