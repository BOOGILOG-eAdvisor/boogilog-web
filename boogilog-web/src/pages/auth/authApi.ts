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
const pendingNicknameKey = "boogilog-pending-nickname";
/** 회원가입 때 적은 별명. 프로필이 생긴 뒤(첫 로그인 저장) 부기홈 별명으로 저장한다 */
export function takePendingNickname(): string | null {
  const v = sessionStorage.getItem(pendingNicknameKey)?.trim() || null;
  sessionStorage.removeItem(pendingNicknameKey);
  return v;
}
export function peekPendingNickname(): string | null {
  return sessionStorage.getItem(pendingNicknameKey)?.trim() || null;
}
/** displayName = 실명. showRealName=false 면 다른 학생에게는 별명(없으면 익명)으로 보인다 */
export async function signup(email: string, password: string, displayName: string, nickname = "", showRealName = false) {
  const response = await fetch(`${apiBaseUrl}/auth/signup`, {
    method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.trim(), password, displayName: displayName.trim(), showRealName }), cache: "no-store",
  });
  if (response.ok && nickname.trim()) sessionStorage.setItem(pendingNicknameKey, nickname.trim());
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(typeof data?.message === "string" ? data.message : "회원가입에 실패했어요.");
  if (typeof data?.token !== "string" || !data.token.trim()) throw new Error("인증 토큰이 없어요.");
  const token = data.token.trim();
  sessionStorage.setItem(tokenKey, token);
  // 로그인과 똑같이 사용자 번호·이름도 저장 (부기홈 등에서 씀). 응답에 없으면 /me로 확인
  let userId = typeof data.userId === "number" ? data.userId : null;
  let name = typeof data.displayName === "string" ? data.displayName : displayName.trim();
  if (userId == null) {
    const me = await fetch(`${apiBaseUrl}/me`, { headers: { Accept: "application/json", Authorization: `Bearer ${token}` }, cache: "no-store" })
      .then(r => r.ok ? r.json() : null).catch(() => null);
    if (typeof me?.userId === "number") userId = me.userId;
    if (typeof me?.displayName === "string") name = me.displayName;
  }
  if (userId != null) sessionStorage.setItem(userIdKey, String(userId));
  if (name) sessionStorage.setItem(displayNameKey, name);
}
