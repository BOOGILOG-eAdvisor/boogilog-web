import { Go } from "./Go";
import { useEffect, useState } from "react";
import { getMe } from "./api/studentApi";
import { liveApi, getAuthToken, clearAuthToken } from "../pages/auth/authApi";

const NAV = [
  { to: "/v2/roadmap", label: "로드맵", login: true },
  { to: "/v2/portfolio", label: "포트폴리오", login: true },
  { to: "/v2/courses", label: "교과·비교과 탐색", login: false },
  { to: "/v2/explore", label: "부기홈 탐색", login: false },
  { to: "/v2/posts", label: "게시글", login: false },
];

// TODO(API): 알림 목록 API(/me/notifications)로 바꾸기
const NOTIFICATIONS = [
  { kind: "비교과", text: "겨울 AI Vibe Coding 특강 마감 D-3", when: "10분 전", to: "https://hsportal.hansung.ac.kr", unread: true },
  { kind: "질문함", text: "\"빅데이터 트랙 2학년 때 뭐부터 들었어?\"", when: "1시간 전", to: "/v2/home", unread: true },
  { kind: "목표", text: "SQLD 합격 D-69 · 진도 70%", when: "오늘", to: "/v2/home", unread: true },
  { kind: "학사일정", text: "2026-2 성적 공개 D-7", when: "어제", to: "/v2/record", unread: false },
  { kind: "좋아요", text: "학식 메뉴 알림 웹 프로젝트 ♥ 21", when: "어제", to: "/v2/posts", unread: false },
  { kind: "학사일정", text: "교차신청 마감 02.12", when: "12.27", to: "/v2/roadmap", unread: false },
  { kind: "질문함", text: "이도윤 선배 답변 도착", when: "12.24", to: "/v2/home/senior", unread: false },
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

type Props = { variant?: "user" | "guest" | "bare"; active?: string };

export default function V2Header({ variant = "user", active = "" }: Props) {
  const [name,setName]=useState("");
  useEffect(()=>{let active=true;if(variant==="user"&&liveApi&&getAuthToken())getMe().then(me=>{if(active)setName(me.displayName??"학생");}).catch(()=>{if(active)setName("학생");});return()=>{active=false;};},[variant]);
  const notifications=liveApi?[]:NOTIFICATIONS;
  const unread = notifications.filter((n) => n.unread).length;
  return (
    <header style={{ background: "#FFFFFF", borderBottom: "1px solid #E5E9F0" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto", padding: "0 24px", height: 72, display: "flex", alignItems: "center", gap: 32, flexWrap: "wrap" }}>
        <Go href={variant === "user" ? "/v2" : "/v2/guest"} style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 22, fontWeight: 900, color: "#003C8F" }}>HSU</span>
          <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.1 }}>
            <span style={{ fontSize: 14, fontWeight: 900, color: "#003C8F" }}>한성대학교</span>
            <span style={{ fontSize: 8, fontWeight: 500, color: "#003C8F", letterSpacing: 1 }}>HANSUNG UNIVERSITY</span>
          </span>
          <span style={{ width: 1, height: 22, background: "#D1D5DB" }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: "#003C8F", letterSpacing: 1 }}>e-ADVISOR</span>
        </Go>

        {variant === "bare" ? (
          <span style={{ flex: 1 }} />
        ) : (
          <nav style={{ display: "flex", gap: 28, flex: 1, justifyContent: "center", flexWrap: "wrap", fontSize: 15, fontWeight: 500, color: "#374151" }}>
            {NAV.map((n) => (
              <Go key={n.to} href={variant === "guest" && n.login ? "/v2/login" : n.to} style={n.label === active ? { color: "#003C8F", fontWeight: 700 } : undefined}>
                {n.label}
              </Go>
            ))}
          </nav>
        )}

        {variant === "guest" && (
          <Go href="/v2/login" style={{ background: "#003C8F", color: "#FFFFFF", fontSize: 14, fontWeight: 700, padding: "9px 18px", borderRadius: 10 }}>
            로그인
          </Go>
        )}

        {variant === "user" && (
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
                  <b style={{ fontSize: 14 }}>알림</b>
                  <span style={{ flex: 1 }} />
                  {liveApi?<span style={{fontSize:12,color:"#6B7280"}}>알림 연동 준비 중</span>:<span style={{ fontSize: 12, color: "#003C8F", fontWeight: 700 }}>모두 읽음</span>}
                </div>
                <div style={{ maxHeight: 300, overflowY: "auto" }}>
                  {notifications.map((n, i) => (
                    <Go key={i} href={n.to} style={{ display: "flex", gap: 10, padding: "10px 14px", borderBottom: "1px solid #F0F2F5", background: n.unread ? "#F4F8FE" : "#FFFFFF" }}>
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
                <img src="/v2/char_female.png" alt="내 캐릭터" style={{ width: 22, height: 42, objectFit: "contain" }} />
                {liveApi?(name||"학생"):"김한성"}
                <span style={{ fontSize: 10, color: "#9CA3AF" }}>▼</span>
              </summary>
              <div style={{ ...popup, top: 50, width: 180, borderRadius: 12, display: "flex", flexDirection: "column" }}>
                {liveApi?<Go href="/v2/start" style={{ padding: "12px 14px 8px", fontSize:12,color:"#003C8F" }}>학적 정보 수정</Go>:<span style={{ padding: "12px 14px 8px", fontSize: 12, color: "#6B7280" }}>25학번 · 웹공학 · 빅데이터</span>}
                <Go href="/v2/home" style={{ padding: "10px 14px", fontSize: 14, color: "#111827", borderTop: "1px solid #F0F2F5" }}>내 부기홈 보기</Go>
                <Go href="/v2/home" style={{ padding: "10px 14px", fontSize: 14, color: "#111827", borderTop: "1px solid #F0F2F5" }}>설정</Go>
                <Go href="/v2/login" onClick={clearAuthToken} style={{ padding: "10px 14px", fontSize: 14, color: "#B91C1C", borderTop: "1px solid #F0F2F5" }}>로그아웃</Go>
              </div>
            </details>
          </div>
        )}
      </div>
    </header>
  );
}
