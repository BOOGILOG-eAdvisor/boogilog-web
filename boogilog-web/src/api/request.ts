const configuredBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api").trim();
export const apiBaseUrl = configuredBaseUrl.replace(/\/$/, "");
const userId = (import.meta.env.VITE_API_USER_ID ?? "2").trim();
const liveDomains = new Set((import.meta.env.VITE_API_LIVE_DOMAINS ?? "").split(",").map((value: string) => value.trim().toLowerCase()).filter(Boolean));
// Only endpoints marked as merged in api-spec-v0.2.md can be enabled here.
const mergedDomains = new Set(["roadmap", "units", "course-completions", "academic-summary", "track-recommendations"]);

/** API domain opt-in; empty config keeps every domain on its mock source. */
export function isLiveApi(domain: string): boolean {
  return mergedDomains.has(domain.toLowerCase()) && liveDomains.has(domain.toLowerCase());
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T | null> {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (userId) headers.set("X-User-Id", userId);
  if (options.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const response = await fetch(`${apiBaseUrl}${path.startsWith("/") ? path : `/${path}`}`, {
    ...options, headers, cache: "no-store",
  });
  if (!response.ok) {
    const payload: unknown = await response.json().catch(() => null);
    const message = payload && typeof payload === "object" && "message" in payload && typeof payload.message === "string"
      ? payload.message : `API 요청 실패 (${response.status})`;
    throw new Error(message);
  }
  if (response.status === 204) return null;
  const body = await response.text();
  return body ? JSON.parse(body) as T : null;
}
