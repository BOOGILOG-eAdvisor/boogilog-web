import { useEffect, useState } from "react";
import { readPref } from "./api/v2Api";
import { getAuthUserId } from "../pages/auth/authApi";
import { photoSrc, useMyAvatar } from "./myAvatar";

/** 다른 사람 프로필 사진 (공개 설정 avatar-photo). 한 번 받은 건 화면끼리 같이 쓴다. */
const cache = new Map<number, Promise<string | null>>();
export function userPhoto(userId?: number | null): Promise<string | null> {
  if (!userId) return Promise.resolve(null);
  let p = cache.get(userId);
  if (!p) {
    p = readPref<{ url?: string }>("avatar-photo", userId).then(v => (v && typeof v === "object" && v.url ? photoSrc(v.url) : null));
    cache.set(userId, p);
  }
  return p;
}
/** 내 것이면 방금 바꾼 사진까지 바로, 남의 것이면 공개 사진을 불러와서 */
export function useUserPhoto(userId?: number | null): string | null {
  const me = useMyAvatar();
  const mine = !!userId && String(userId) === String(getAuthUserId());
  const [got, setGot] = useState<{ id: number; url: string | null } | null>(null);
  useEffect(() => {
    if (!userId || mine) return;
    let on = true;
    void userPhoto(userId).then(url => { if (on) setGot({ id: userId, url }); });
    return () => { on = false; };
  }, [userId, mine]);
  if (mine) return photoSrc(me.photo);
  return got && got.id === userId ? got.url : null;
}
