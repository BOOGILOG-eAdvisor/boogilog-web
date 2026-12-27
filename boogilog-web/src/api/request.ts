const env = import.meta.env ?? {};
const configuredBaseUrl = (env.VITE_API_BASE_URL ?? "http://localhost:8080/api").trim();
export const apiBaseUrl = configuredBaseUrl.replace(/\/+$/, "");
const liveDomains = new Set((env.VITE_API_LIVE_DOMAINS ?? "").split(",").map((value: string) => value.trim().toLowerCase()).filter(Boolean));
// Only endpoints marked as merged in api-spec-v0.2.md can be enabled here.
// `auth` is an explicit opt-in because the newer JWT contract has no merge state in v0.2.
const mergedDomains = new Set(["auth", "roadmap", "users", "posts", "minihome", "objects", "minihome-likes", "academic-summary"]);

/** API domain opt-in; empty config keeps every domain on its mock source. */
export function isLiveApi(domain: string): boolean {
  return mergedDomains.has(domain.toLowerCase()) && liveDomains.has(domain.toLowerCase());
}

export function buildApiUrl(baseUrl: string, path: string): string {
  const base = baseUrl.trim().replace(/\/+$/, "").replace(/\/api$/i, "");
  const cleanPath = path.replace(/^\/+/, "").replace(/^api\//i, "");
  return `${base}/api/${cleanPath}`;
}

export interface ApiRequestOptions extends RequestInit { skipAuth?: boolean }

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T | null> {
  const { skipAuth = false, ...fetchOptions } = options;
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (!skipAuth) {
    const token = getLiveAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }
  if (options.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const response = await fetch(buildApiUrl(apiBaseUrl, path), {
    ...fetchOptions, headers, cache: "no-store",
  });
  if (response.status === 401 && !skipAuth) {
    clearAuthSession();
    window.dispatchEvent(new Event("boogilog:auth-expired"));
  }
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
import { clearAuthSession, getLiveAccessToken } from "./authToken.ts";

