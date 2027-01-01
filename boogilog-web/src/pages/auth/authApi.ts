export const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? "").trim().replace(/\/$/, "");
export const liveApi = Boolean(apiBaseUrl);

const tokenKey = "boogilog-auth-token";

export function getAuthToken(): string | null {
  return sessionStorage.getItem(tokenKey)?.trim() || null;
}

export function clearAuthToken() {
  sessionStorage.removeItem(tokenKey);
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
