import { apiBaseUrl, getAuthToken, liveApi } from "../pages/auth/authApi";
import type { CSSProperties } from "react";

/** 서버 모드에서 추가로 필요한 입력칸·버튼을 시안 모양으로 맞추는 공용 스타일. */
export const ui = {
  input: { border: "1px solid #D9DEE6", borderRadius: "10px", padding: "10px 12px", fontFamily: "inherit", fontSize: "14px", background: "#FFFFFF", color: "#111827", minWidth: "0" },
  primary: { border: "none", background: "#003C8F", color: "#FFFFFF", fontSize: "13px", fontWeight: "700", padding: "10px 16px", borderRadius: "10px" },
  outline: { border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#003C8F", fontSize: "13px", fontWeight: "700", padding: "9px 14px", borderRadius: "10px" },
  ghost: { border: "1px solid #E5E9F0", background: "#FFFFFF", color: "#4B5563", fontSize: "13px", fontWeight: "700", padding: "7px 13px", borderRadius: "16px" },
  danger: { border: "1px solid #F3C9B5", background: "#FFFFFF", color: "#9A3412", fontSize: "13px", fontWeight: "700", padding: "7px 13px", borderRadius: "16px" },
  error: { background: "#FDE7DA", color: "#9A3412", borderRadius: "12px", padding: "10px 14px", fontSize: "13px" },
  notice: { background: "#F7F8FA", color: "#4B5563", borderRadius: "12px", padding: "10px 14px", fontSize: "13px" },
  success: { background: "#E3F4EE", color: "#0F5B4F", borderRadius: "12px", padding: "10px 14px", fontSize: "13px" },
  empty: { background: "#FFFFFF", border: "1px dashed #C9D3E1", borderRadius: "14px", padding: "30px", textAlign: "center", fontSize: "14px", color: "#6B7280" },
} satisfies Record<string, CSSProperties>;

/** 켜짐/꺼짐 선택 버튼 색 (시안의 검정 칩). */
export const chip = (label: string, on: boolean, go: () => void) => ({ label, go, bg: on ? "#111827" : "#FFFFFF", fg: on ? "#FFFFFF" : "#4B5563", border: on ? "1px solid #111827" : "1px solid #E5E9F0" });

/** 서버 이수구분(전필·전선 등)을 시안 이름과 색으로 바꿔요. */
export function kindStyle(category: string | null | undefined) {
  const name = !category ? "이수구분 미정" : ({ 전필: "전공필수", 전기: "전공기초", 전선: "전공선택" } as Record<string, string>)[category] ?? category;
  const [bg, fg] = /전공필수/.test(name) ? ["#EEF3FB", "#003C8F"] : /전공선택/.test(name) ? ["#E8F0FC", "#1D4E89"] : /교양|교필|교선|자격증/.test(name) ? ["#E3F4EE", "#0F7B6C"]
    : name === "비교과" ? ["#FFF4D6", "#92400E"] : name === "학사제도" ? ["#F1ECFA", "#6D3FC0"] : name === "교외활동" ? ["#FCEDE2", "#9A3412"] : ["#F3F4F6", "#374151"];
  return { kind: name, bg, fg };
}

export const semesterLabel = (index: number) => `${Math.floor(index / 2) + 1}학년 ${index % 2 + 1}학기`;
/** 0~7 학기 번호. 3~8월은 1학기, 나머지는 2학기로 봐요. */
export function currentSemesterIndex(grade: number | null | undefined, today = new Date()) {
  const month = today.getMonth() + 1;
  return Math.min(7, (Math.min(4, Math.max(1, grade ?? 1)) - 1) * 2 + (month >= 3 && month <= 8 ? 0 : 1));
}

/** 화면 선택값(관심 저장 등)을 계정별로 보관해요. 브라우저에도 두고, 로그인했으면 서버(/me/prefs)에도 저장해요. */
const prefTimers: Record<string, ReturnType<typeof setTimeout>> = {};
function pushPref(key: string, value: unknown) {
  const token = getAuthToken();
  if (!liveApi || !token) return;
  clearTimeout(prefTimers[key]);
  prefTimers[key] = setTimeout(() => {
    void fetch(`${apiBaseUrl}/me/prefs/${encodeURIComponent(key)}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(value) }).catch(() => undefined);
  }, 400);
}
export const localStore = {
  read<T>(key: string, userId: number | null, fallback: T): T {
    try { return JSON.parse(localStorage.getItem(`boogilog:v2:${key}:${userId ?? "guest"}`) ?? "null") ?? fallback; } catch { return fallback; }
  },
  write(key: string, userId: number | null, value: unknown) {
    try { localStorage.setItem(`boogilog:v2:${key}:${userId ?? "guest"}`, JSON.stringify(value)); } catch { /* 저장소를 못 쓰면 이번 화면에서만 유지 */ }
    if (userId != null) pushPref(key, value);
  },
  /** 서버에 저장된 값을 먼저 읽고, 없으면 이 브라우저 값 (있으면 서버로 올려 둠) */
  async pull<T>(key: string, userId: number | null, fallback: T): Promise<T> {
    const local = localStore.read<T | null>(key, userId, null);
    const token = getAuthToken();
    if (!liveApi || !token || userId == null) return local ?? fallback;
    try {
      const res = await fetch(`${apiBaseUrl}/me/prefs/${encodeURIComponent(key)}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      if (res.status === 200) {
        const value = await res.json() as T;
        try { localStorage.setItem(`boogilog:v2:${key}:${userId}`, JSON.stringify(value)); } catch { /* 무시 */ }
        return value ?? fallback;
      }
      if (res.status === 204 && local != null) pushPref(key, local);
    } catch { /* 서버를 못 쓰면 브라우저 값 */ }
    return local ?? fallback;
  },
};

/** 서버에 연결돼 있고 로그인했으면 false (헤더 목업 안내 끄기). */
export const liveMock = () => !liveApi || !getAuthToken();

/** 캐릭터 그림. MALE/FEMALE, 시연 계정(boogi_3 등)은 번호로 번갈아 */
export function charSrc(avatarKey?: string | null) {
  if (avatarKey === "FEMALE") return "/v2/char_female.png";
  if (avatarKey === "MALE") return "/v2/char_male.png";
  const n = Number(/(\d+)$/.exec(avatarKey ?? "")?.[1] ?? 0);
  return n % 2 === 1 ? "/v2/char_female.png" : "/v2/char_male.png";
}
