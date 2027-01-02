import { useEffect, useState } from "react";
import { call, headers } from "./api/client";
import { apiBaseUrl, getAuthToken, getAuthUserId, liveApi } from "../pages/auth/authApi";
import { charSrc } from "./ui";
import { uploadImage } from "./postImages";

/** 내 캐릭터(학적 정보의 남·여)와 직접 올린 프로필 사진. 화면 여러 곳이 같이 쓰도록 브라우저에도 잠깐 둔다. */
export type MyAvatar = { key: string | null; photo: string | null };
const KEY = () => `boogi-my-avatar:${getAuthUserId() ?? "guest"}`;
const listeners = new Set<(a: MyAvatar) => void>();
let loading: Promise<MyAvatar> | null = null;

function cached(): MyAvatar {
  try { return JSON.parse(sessionStorage.getItem(KEY()) ?? "") as MyAvatar; } catch { return { key: null, photo: null }; }
}
function keep(a: MyAvatar) {
  try { sessionStorage.setItem(KEY(), JSON.stringify(a)); } catch { /* 저장 못 해도 화면은 그대로 */ }
  listeners.forEach(l => l(a));
}
export function photoSrc(url?: string | null) {
  if (!url) return null;
  return /^https?:/.test(url) ? url : apiBaseUrl + url;
}
async function load(): Promise<MyAvatar> {
  const [profile, photo] = await Promise.all([
    call<{ avatarKey?: string | null }>("/me/profile", { headers: headers() }).catch(() => null),
    call<unknown>("/me/prefs/avatar-photo", { headers: headers(), cache: "no-store" }).then(v => (typeof v === "string" ? JSON.parse(v) : v) as { url?: string } | null).catch(() => undefined),
  ]);
  const old = cached();
  // 불러오기에 실패하면(네트워크·잠깐 오류) 있던 사진·캐릭터를 지우지 않는다
  const a = { key: profile?.avatarKey ?? old.key ?? null, photo: photo === undefined ? old.photo ?? null : photo && typeof photo === "object" && photo.url ? photo.url : null };
  keep(a);
  return a;
}
export function refreshMyAvatar() { loading = null; if (liveApi && getAuthToken()) { loading = load(); } }
export function useMyAvatar(): MyAvatar & { char: string; face: string } {
  const [a, setA] = useState<MyAvatar>(cached);
  useEffect(() => {
    listeners.add(setA);
    if (liveApi && getAuthToken()) { if (!loading) loading = load(); void loading.then(setA); }
    return () => { listeners.delete(setA); };
  }, []);
  const char = a.key ? charSrc(a.key) : "";
  return { ...a, char, face: photoSrc(a.photo) ?? char };
}
/** 프로필 사진 올리기 → /me/prefs/avatar-photo 에 주소 저장 */
export async function changeMyPhoto(file: File) {
  const url = await uploadImage(file);
  await call<void>("/me/prefs/avatar-photo", { method: "PUT", headers: headers(true), body: JSON.stringify({ url }) });
  keep({ ...cached(), photo: url });
  return url;
}
export async function removeMyPhoto() {
  await call<void>("/me/prefs/avatar-photo", { method: "PUT", headers: headers(true), body: JSON.stringify({}) });
  keep({ ...cached(), photo: null });
}

/** 로직 파일(훅을 못 쓰는 곳)에서 쓰는 내 캐릭터 그림 (아직 모르면 null) */
export function myCharNow(): string | null { const a = cached(); return a.key ? charSrc(a.key) : null; }
