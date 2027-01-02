import { apiBaseUrl, getAuthToken } from "../../pages/auth/authApi";

export class V2ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function headers(json = false): HeadersInit {
  const result: Record<string, string> = { Accept: "application/json" };
  const token = getAuthToken();
  if (token) result.Authorization = `Bearer ${token}`;
  if (json) result["Content-Type"] = "application/json";
  return result;
}

export async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const signal = init.signal ?? (init.method && init.method !== "GET" ? undefined : AbortSignal.timeout(10000));
  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, { cache: "no-store", ...init, signal });
  } catch (error) {
    throw transportError(error);
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new V2ApiError(
      response.status,
      typeof body?.message === "string" ? body.message : `요청 실패 (${response.status})`,
    );
  }
  if (response.status === 204) return undefined as T;
  try {
    return await response.json();
  } catch (error) {
    throw transportError(error);
  }
}

// Only classify failures at the fetch/body boundary, never errors in view mapping.
function transportError(error: unknown) {
  if (error instanceof TypeError || (error instanceof Error && error.name === "TimeoutError")) {
    return new V2ApiError(0, "서버에 연결하지 못했습니다.");
  }
  return error;
}

export function unavailable(error: unknown) {
  return error instanceof V2ApiError && (error.status === 0 || (error.status >= 500 && error.status < 600));
}

// Wait for every response so a fast outage cannot mask a concurrent 4xx.
export async function readTogether<T extends readonly unknown[]>(requests: readonly [...T]) {
  const results = await Promise.allSettled(requests);
  for (const result of results) {
    if (result.status === "rejected" && !unavailable(result.reason)) throw result.reason;
  }
  return Promise.all(requests);
}
