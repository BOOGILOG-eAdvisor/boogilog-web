import MockNotice from "./MockNotice";
import { unavailable } from "./api/client";
import { useEffect, useState } from "react";
import { Go } from "./Go";
import { getAuthDisplayName, getAuthUserId, getAuthToken, clearAuthToken } from "../pages/auth/authApi";
import { fetchNotifications, liveApi, readAllNotifications, readNotification } from "./api/v2Api";
import { changeMyPhoto, removeMyPhoto, useMyAvatar } from "./myAvatar";

const NAV = [
  { to: "/v2/roadmap", label: "로드맵", login: true },
  { to: "/v2/portfolio", label: "포트폴리오", login: true },
  { to: "/v2/courses", label: "교과·비교과 탐색", login: false },
  { to: "/v2/explore", label: "부기홈 탐색", login: false },
  { to: "/v2/posts", label: "게시글", login: false },
];

/** 상단바에 커서를 올리면 펼쳐지는 메뉴 (메인 화면 바로가기와 같은 묶음) */
const ic = (f: string) => `/v2/${f}`;
const MEGA = [
  { name: "계획하기", items: [{ label: "로드맵", to: "/v2/roadmap", img: "obj_BLUEPRINT.png", login: true }, { label: "과목 찾기", to: "/v2/courses", img: "obj_BOOK_STACK.png" }, { label: "학우 로드맵", to: "/v2/explore", img: "obj_PROJECT_BOARD.png" }, { label: "트랙 추천", to: "/v2/track", img: "obj_IDEA_BOARD.png", login: true }] },
  { name: "기록하기", items: [{ label: "성적·비교과 입력", to: "/v2/record", img: "obj_WORKBOOK.png", login: true }, { label: "포트폴리오", to: "/v2/portfolio", img: "obj_LICENSE_FRAME.png", login: true }, { label: "글쓰기", to: "/v2/posts/write", img: "obj_SKETCHBOOK.png", login: true }, { label: "내 방", to: "/v2/home", img: "obj_PHOTO_ALBUM.png", login: true }] },
  { name: "찾아보기", items: [{ label: "비교과", to: "/v2/programs", img: "obj_EVENT_POSTER.png" }, { label: "공모전", to: "/v2/activities", img: "obj_TROPHY.png" }, { label: "자격증", to: "/v2/certs", img: "obj_LICENSE_FRAME.png" }, { label: "부기홈 탐색", to: "/v2/explore", img: "obj_PHOTO_ALBUM.png" }, { label: "게시글", to: "/v2/posts", img: "obj_SKETCHBOOK.png" }] },
];

// 브라우저에서만 읽음 상태를 보관하는 목업 알림.
const NOTIFICATIONS = [
  { id: "program-1", kind: "비교과", text: "겨울 AI Vibe Coding 특강 마감 D-3", when: "10분 전", to: "https://hsportal.hansung.ac.kr", unread: true },
  { id: "question-1", kind: "질문함", text: "\"빅데이터 트랙 2학년 때 뭐부터 들었어?\"", when: "1시간 전", to: "/v2/home", unread: true },
  { id: "goal-1", kind: "목표", text: "SQLD 합격 D-69 · 진도 70%", when: "오늘", to: "/v2/home", unread: true },
  { id: "calendar-1", kind: "학사일정", text: "2026-2 성적 공개 D-7", when: "어제", to: "/v2/record", unread: false },
  { id: "like-1", kind: "좋아요", text: "학식 메뉴 알림 웹 프로젝트 ♥ 21", when: "어제", to: "/v2/posts", unread: false },
  { id: "calendar-2", kind: "학사일정", text: "교차신청 마감 02.12", when: "12.27", to: "/v2/roadmap", unread: false },
  { id: "question-2", kind: "질문함", text: "이도윤 학우 답변 도착", when: "12.24", to: "/v2/home/senior", unread: false },
];
const popup = {
  position: "absolute" as const,
  right: 0,
  background: "#FFFFFF",
  border: "1px solid #E5E9F0",
  borderRadius: 14,
  boxShadow: "0 10px 30px rgba(0,0,0,.12)",
  zIndex: 50,
  overflow: "hidden",
};

type Props = { mock?: boolean; offline?: boolean; variant?: "user" | "guest" | "bare"; active?: string };
type NotificationItem = { id: string | number; kind: string; text: string; when: string; to: string; unread: boolean };

export default function V2Header({ variant = "user", mock, offline, active = "" }: Props) {
  const readNotificationsKey = `boogilog-v2-notification-read-ids:${getAuthUserId() ?? "mock"}`;
  const token=getAuthToken();
  const guestPreview=liveApi&&!token&&!offline;
  const [fallback,setFallback]=useState(false);
  const [mega,setMega]=useState(false);
  const avatar=useMyAvatar();
  const [photoBusy,setPhotoBusy]=useState(false);
  const [photoErr,setPhotoErr]=useState("");
  const notificationsMock=!!mock||!liveApi||!token||fallback;
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [localIds,setLocalIds]=useState(()=>sessionStorage.getItem(readNotificationsKey)?.split(",") ?? []);
  const visibleNotifications=notificationsMock
    ? NOTIFICATIONS.map(n=>({...n,unread:n.unread&&!localIds.includes(n.id)}))
    : notifications;
  const [apiUnreadCount,setApiUnreadCount]=useState<number|null>(null);
  const [notificationError,setNotificationError]=useState<string|null>(null);
  const notificationLoading=!notificationsMock&&apiUnreadCount===null&&!notificationError;
  useEffect(()=>{
    if(variant!=="user"||mock||!liveApi||!token)return;
    let active=true;
    fetchNotifications()
      .then(({items,unreadCount})=>{
        if(!active)return;
        setNotifications(items.map((notification)=>({
          id:notification.id,kind:notification.kindLabel,text:notification.content,
          when:new Date(notification.createdAt).toLocaleString("ko-KR"),to:notification.link||"#",unread:!notification.read
        })));
        setFallback(false);
        setApiUnreadCount(unreadCount);
        setNotificationError(null);
      })
      .catch((error)=>{
        if(!active)return;
        if(unavailable(error))setFallback(true);
        else setNotificationError(error instanceof Error?error.message:"알림을 불러오지 못했습니다.");
      });
    return ()=>{active=false;};
  },[variant,token,mock]);
  const unread = notificationsMock ? visibleNotifications.filter((n) => n.unread).length : apiUnreadCount ?? 0;
  const displayName = token && liveApi ? getAuthDisplayName() || "사용자" : "둘러보기";
  // 서버 모드에서 로그인 안 했으면 이름 대신 로그인 버튼
  const shown = variant === "user" && liveApi && !token ? "guest" : variant;
  const saveLocalIds = (ids: string[]) => {
    sessionStorage.setItem(readNotificationsKey, ids.join(","));
    setLocalIds(ids);
  };
  const markAllRead = () => {
    if(!notificationsMock){
      readAllNotifications()
        .then(()=>{
          setNotifications((current)=>current.map((notification)=>({...notification,unread:false})));
          setApiUnreadCount(0);
          setNotificationError(null);
        })
        .catch((error)=>setNotificationError(error instanceof Error?error.message:"알림을 읽음 처리하지 못했습니다."));
      return;
    }
    saveLocalIds(NOTIFICATIONS.map(n=>n.id));
  };
  const markRead = (id: string | number) => {
    const current=visibleNotifications.find((notification)=>notification.id===id);
    if(!notificationsMock&&typeof id==="number"){
      readNotification(id)
        .then((updated)=>{
          setNotifications((items)=>items.map((notification)=>notification.id===id?{...notification,unread:!updated.read}:notification));
          if(current?.unread&&updated.read)setApiUnreadCount((count)=>count==null?count:Math.max(0,count-1));
          setNotificationError(null);
        })
        .catch((error)=>setNotificationError(error instanceof Error?error.message:"알림을 읽음 처리하지 못했습니다."));
      return;
    }
    saveLocalIds([...new Set([...localIds,String(id)])]);
  };
  return (
    <>
    <header style={{ background: "#FFFFFF", borderBottom: "1px solid #E5E9F0", position: "relative", zIndex: 40 }}>
      <div style={{ maxWidth: 1240, margin: "0 auto", padding: "0 24px", height: 72, display: "flex", alignItems: "center", gap: 32, flexWrap: "wrap" }}>
        <Go href={shown === "user" || (liveApi && token) ? "/v2" : "/v2/guest"} style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <img src="/images/hsu-logo.png" alt="한성대학교" style={{ height: 33, maxWidth: 180, objectFit: "contain" }} />
          <span style={{ width: 1, height: 22, background: "#D1D5DB" }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: "#003C8F", letterSpacing: 1 }}>e-ADVISOR</span>
        </Go>

        {variant === "bare" ? (
          <span style={{ flex: 1 }} />
        ) : (
          <nav onMouseEnter={() => setMega(true)} onMouseLeave={() => setMega(false)} onFocus={() => setMega(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setMega(false); }} onKeyDown={(e) => { if (e.key === "Escape") setMega(false); }} style={{ display: "flex", gap: 28, flex: 1, justifyContent: "center", flexWrap: "wrap", fontSize: 15, fontWeight: 500, color: "#374151", alignSelf: "stretch", alignItems: "center" }}>
            {NAV.map((n) => (
              <Go key={n.to} href={shown === "guest" && n.login ? "/v2/login" : n.to} style={n.label === active ? { color: "#003C8F", fontWeight: 700 } : undefined}>
                {n.label}
              </Go>
            ))}
            {mega && (
              <div style={{ position: "absolute", left: 0, right: 0, top: 72, background: "#FFFFFF", borderTop: "1px solid #E5E9F0", borderBottom: "1px solid #E5E9F0", boxShadow: "0 12px 24px rgba(0,22,79,.08)", zIndex: 60 }}>
                <div style={{ maxWidth: 1240, margin: "0 auto", padding: "18px 24px 22px", display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 24 }}>
                  {MEGA.map((g) => (
                    <div key={g.name} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      <b style={{ fontSize: 13, color: "#6B7280" }}>{g.name}</b>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {g.items.map((it) => (
                          <Go key={it.label} href={shown === "guest" && it.login ? "/v2/login" : it.to} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderRadius: 10, background: "#F7F8FA", fontSize: 14, fontWeight: 700, color: "#111827" }}>
                            <img src={ic(it.img)} alt="" style={{ width: 22, height: 22, objectFit: "contain" }} />{it.label}
                          </Go>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </nav>
        )}

        {shown === "guest" && (
          <Go href="/v2/login" style={{ background: "#003C8F", color: "#FFFFFF", fontSize: 14, fontWeight: 700, padding: "9px 18px", borderRadius: 10 }}>
            로그인
          </Go>
        )}

        {shown === "user" && (
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <details style={{ position: "relative" }}>
              <summary aria-label="알림" style={{ listStyle: "none", cursor: "pointer", position: "relative", width: 36, height: 36, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", background: "#F3F4F6" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                {unread > 0 && (
                  <span style={{ position: "absolute", top: -2, right: -2, minWidth: 16, height: 16, borderRadius: 8, background: "#E0457B", color: "#FFFFFF", fontSize: 10, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 4px" }}>{unread}</span>
                )}
              </summary>
              <div style={{ ...popup, top: 44, width: 340 }}>
                <div style={{ display: "flex", alignItems: "center", padding: "12px 14px", borderBottom: "1px solid #E5E9F0" }}>
                  <b style={{ fontSize: 14 }}>{notificationsMock ? "목업 알림" : "서버 알림"}</b>
                  <span style={{ flex: 1 }} />
                  <button type="button" onClick={markAllRead} disabled={unread === 0} style={{ border: 0, background: "none", padding: 0, fontSize: 12, color: unread ? "#003C8F" : "#9CA3AF", fontWeight: 700, cursor: unread ? "pointer" : "default" }}>모두 읽음</button>
                </div>
                <div style={{ maxHeight: 300, overflowY: "auto" }}>
                  {notificationsMock && <MockNotice scope="알림" guest={guestPreview} />}
                  {notificationError && <p role="alert" style={{ margin: 0, padding: "10px 14px", color: "#B91C1C", fontSize: 12 }}>{notificationError}</p>}
                  {notificationLoading && <p style={{ margin: 0, padding: "10px 14px", color: "#6B7280", fontSize: 12 }}>알림 불러오는 중…</p>}
                  {!notificationLoading && visibleNotifications.length === 0 && !notificationError && <p style={{ margin: 0, padding: "10px 14px", color: "#6B7280", fontSize: 12 }}>새 알림이 없습니다.</p>}
                  {visibleNotifications.map((n) => (
                    <Go key={n.id} href={n.to} onClick={() => markRead(n.id)} style={{ display: "flex", gap: 10, padding: "10px 14px", borderBottom: "1px solid #F0F2F5", background: n.unread ? "#F4F8FE" : "#FFFFFF" }}>
                      <span style={{ flexShrink: 0, fontSize: 11, fontWeight: 700, padding: "2px 7px", borderRadius: 8, background: "#EEF3FB", color: "#003C8F", height: "fit-content" }}>{n.kind}</span>
                      <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
                        <span style={{ fontSize: 13, color: "#111827" }}>{n.text}</span>
                        <span style={{ fontSize: 11, color: "#9CA3AF" }}>{n.when}</span>
                      </span>
                    </Go>
                  ))}
                </div>
                <Go href="/v2/programs" style={{ display: "block", textAlign: "center", padding: 10, fontSize: 12, color: "#4B5563" }}>알림 설정</Go>
              </div>
            </details>
            <details style={{ position: "relative" }}>
              <summary style={{ listStyle: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#4B5563" }}>
                {avatar.photo ? <img src={avatar.face} alt="내 프로필 사진" style={{ width: 34, height: 34, borderRadius: 17, objectFit: "cover", border: "1px solid #E5E9F0" }} /> : liveApi && token && !avatar.char ? <span style={{ width: 22, height: 42 }} /> : <img src={liveApi && token ? avatar.char : "/v2/char_female.png"} alt="내 캐릭터" style={{ width: 22, height: 42, objectFit: "contain" }} />}
                {displayName}
                <span style={{ fontSize: 10, color: "#9CA3AF" }}>▼</span>
              </summary>
              <div style={{ ...popup, top: 50, width: 180, borderRadius: 12, display: "flex", flexDirection: "column" }}>
                {liveApi && token ? <Go href="/v2/start" style={{ padding: "12px 14px 8px", fontSize: 12, color: "#003C8F" }}>학적 정보 수정</Go> : <span style={{ padding: "12px 14px 8px", fontSize: 12, color: "#6B7280" }}>목업 · 25학번 · 웹공학 · 빅데이터</span>}
                {liveApi && token && <label style={{ padding: "10px 14px", fontSize: 14, color: "#111827", borderTop: "1px solid #F0F2F5", cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                  {photoBusy && <span className="v2-spin v2-spinner" />}{photoBusy ? "올리는 중" : "프로필 사진 바꾸기"}
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" style={{ display: "none" }} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; setPhotoBusy(true); setPhotoErr(""); changeMyPhoto(f).catch((er) => setPhotoErr(er instanceof Error ? er.message : "사진을 올리지 못했어요.")).finally(() => setPhotoBusy(false)); }} />
                </label>}
                {liveApi && token && avatar.photo && <button onClick={() => { void removeMyPhoto().catch(() => undefined); }} style={{ padding: "8px 14px", fontSize: 13, color: "#6B7280", border: "none", background: "none", textAlign: "left", cursor: "pointer" }}>캐릭터로 되돌리기</button>}
                {photoErr && <span role="alert" style={{ padding: "4px 14px 8px", fontSize: 12, color: "#B91C1C" }}>{photoErr}</span>}
                <Go href="/v2/home" style={{ padding: "10px 14px", fontSize: 14, color: "#111827", borderTop: "1px solid #F0F2F5" }}>내 부기홈 보기</Go>
                <Go href="/v2/login" onClick={clearAuthToken} style={{ padding: "10px 14px", fontSize: 14, color: "#B91C1C", borderTop: "1px solid #F0F2F5" }}>로그아웃</Go>
              </div>
            </details>
          </div>
        )}
      </div>
    </header>
    {mock === undefined ? (guestPreview ? <MockNotice guest /> : <MockNotice todo scope="본문" />) : mock && <MockNotice guest={guestPreview} />}
    {variant==="user" && fallback && !mock && <MockNotice scope="알림" guest={guestPreview} />}
    </>
  );
}
