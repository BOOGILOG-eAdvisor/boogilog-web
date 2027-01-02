export const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? "").trim().replace(/\/$/, "");
export const liveApi = Boolean(apiBaseUrl);

const tokenKey = "boogilog-auth-token";
const userIdKey = "boogilog-auth-user-id";
const displayNameKey = "boogilog-auth-display-name";

export function getAuthToken(): string | null {
  return sessionStorage.getItem(tokenKey)?.trim() || null;
}

export function clearAuthToken() {
  sessionStorage.removeItem(tokenKey);
  sessionStorage.removeItem(userIdKey);
  sessionStorage.removeItem(displayNameKey);
}

export function getAuthUserId(): number | null {
  const value = sessionStorage.getItem(userIdKey);
  const parsed = value ? Number(value) : NaN;
  return Number.isFinite(parsed) ? parsed : null;
}

export function getAuthDisplayName(): string | null {
  return sessionStorage.getItem(displayNameKey)?.trim() || null;
}

export async function login(email: string, password: string) {
  const response = await fetch(`${apiBaseUrl}/auth/login`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.trim(), password }),
    cache: "no-store",
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(typeof data?.message === "string" ? data.message : response.status === 401
      ? "이메일 또는 비밀번호를 확인해 주세요."
      : `로그인 요청 실패 (${response.status})`);
  }
  if (typeof data?.token !== "string" || !data.token.trim()) {
    throw new Error("로그인 응답에 인증 토큰이 없어요.");
  }
  sessionStorage.setItem(tokenKey, data.token.trim());
  if (typeof data.userId === "number") sessionStorage.setItem(userIdKey, String(data.userId));
  if (typeof data.displayName === "string") sessionStorage.setItem(displayNameKey, data.displayName);
}
export async function signup(email: string, password: string, displayName: string) {
  const response = await fetch(`${apiBaseUrl}/auth/signup`, {
    method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.trim(), password, displayName: displayName.trim() }), cache: "no-store",
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(typeof data?.message === "string" ? data.message : "회원가입에 실패했어요.");
  if (typeof data?.token !== "string" || !data.token.trim()) throw new Error("인증 토큰이 없어요.");
  sessionStorage.setItem(tokenKey, data.token.trim());
}
