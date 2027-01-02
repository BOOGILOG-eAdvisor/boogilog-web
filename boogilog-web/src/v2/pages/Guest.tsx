/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from "react";
import { useLogic } from "../runtime";
import V2Header from "../V2Header";
import { Go } from "../Go";
import GuestLogic from "./Guest.logic";

export default function GuestPage() {
  const v: any = useLogic(GuestLogic);
  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#F5F7FA", minHeight: "100vh" }}>
      <V2Header variant="guest" active="" />
      <main style={{ maxWidth: "1240px", margin: "0 auto", padding: "28px 24px 64px", display: "flex", flexDirection: "column", gap: "18px" }}>
        <section style={{ background: "#EEF3FB", borderRadius: "20px", padding: "36px 40px", display: "flex", gap: "24px", alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 420px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <h1 style={{ margin: "0", fontSize: "32px", fontWeight: "900", lineHeight: "1.3", color: "#00164F" }}>진로 로드맵부터
              <br />포트폴리오까지
            </h1>
            <span style={{ fontSize: "15px", color: "#374151" }}>한성대 65개 트랙 · 학우 로드맵 · 비교과 알림</span>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "6px" }}>
              <Go href="/v2/login" style={{ background: "#003C8F", color: "#FFFFFF", fontSize: "15px", fontWeight: "700", padding: "12px 22px", borderRadius: "12px" }}>로그인</Go>
              <Go href="/v2/login?signup=1" style={{ background: "#FFFFFF", color: "#003C8F", border: "1px solid #C9D6EA", fontSize: "15px", fontWeight: "700", padding: "12px 22px", borderRadius: "12px" }}>처음이에요 · 회원가입</Go>
            </div>
          </div>
          <div style={{ display: "flex", gap: "14px", alignItems: "flex-end" }}>
            <img src="/v2/char_male.png" alt="" style={{ height: "190px" }} />
            <img src="/v2/char_female.png" alt="" style={{ height: "190px" }} />
          </div>
        </section>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "14px" }}>
          {(v.locked ?? []).map((l: any, i_l: number) => (
            <Fragment key={i_l}>
              <Go href="/v2/login" style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "18px 20px", display: "flex", flexDirection: "column", gap: "10px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <b style={{ fontSize: "15px" }}>{l.t}</b>
                  <span style={{ flex: "1" }}></span>
                  <span style={{ fontSize: "11px", fontWeight: "700", padding: "3px 8px", borderRadius: "8px", background: "#F3F4F6", color: "#4B5563" }}>로그인 필요</span>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  {(l.ph ?? []).map((_w: any, i_w: number) => (
                    <Fragment key={i_w}>
                      <span style={{ flex: "1", height: "44px", borderRadius: "10px", background: "#F3F4F6" }}></span>
                    </Fragment>
                  ))}
                </div>
                <span style={{ fontSize: "12px", color: "#6B7280" }}>{l.d}</span>
              </Go>
            </Fragment>
          ))}
        </div>
        <div style={{ display: "flex", gap: "18px", flexWrap: "wrap", alignItems: "flex-start" }}>
          <section style={{ flex: "1 1 380px", background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "20px 22px", display: "flex", flexDirection: "column", gap: "10px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <b style={{ fontSize: "16px" }}>학사일정</b>
            </div>
            {(v.cal ?? []).map((c: any, i_c: number) => (
              <Fragment key={i_c}>
                <div style={{ display: "flex", gap: "12px", alignItems: "center", fontSize: "14px", padding: "6px 0", borderBottom: "1px solid #F0F2F5" }}>
                  <span style={{ fontSize: "12px", fontWeight: "700", padding: "3px 8px", borderRadius: "8px", background: "#EEF3FB", color: "#003C8F", minWidth: "44px", textAlign: "center" }}>{c.d}</span>
                  <span style={{ flex: "1" }}>{c.t}</span>
                  <span style={{ fontSize: "12px", color: "#6B7280" }}>{c.date}</span>
                </div>
              </Fragment>
            ))}
          </section>
          <section style={{ flex: "1 1 380px", background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "20px 22px", display: "flex", flexDirection: "column", gap: "10px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <b style={{ fontSize: "16px" }}>모집 중인 비교과</b>
              <span style={{ flex: "1" }}></span>
              <Go href="https://hsportal.hansung.ac.kr" style={{ fontSize: "13px", color: "#003C8F", fontWeight: "700" }}>스마트자기관리시스템</Go>
            </div>
            {(v.progs ?? []).map((p: any, i_p: number) => (
              <Fragment key={i_p}>
                <Go href="https://hsportal.hansung.ac.kr" style={{ display: "flex", gap: "12px", alignItems: "center", fontSize: "14px", padding: "6px 0", borderBottom: "1px solid #F0F2F5" }}>
                  <span style={{ fontSize: "12px", fontWeight: "700", padding: "3px 8px", borderRadius: "8px", background: "#FDE7DA", color: "#9A3412" }}>{p.d}</span>
                  <span style={{ flex: "1" }}>{p.t}</span>
                  <span style={{ fontSize: "12px", color: "#6B7280" }}>{p.pts}</span>
                </Go>
              </Fragment>
            ))}
            <span style={{ fontSize: "12px", color: "#6B7280" }}>알림 받기는 로그인 후</span>
          </section>
        </div>
        <div style={{ display: "flex", gap: "18px", flexWrap: "wrap", alignItems: "flex-start" }}>
          <section style={{ flex: "1 1 380px", background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "20px 22px", display: "flex", flexDirection: "column", gap: "10px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <b style={{ fontSize: "16px" }}>트랙 둘러보기</b>
              <span style={{ flex: "1" }}></span>
              <Go href="/v2/login" style={{ fontSize: "13px", color: "#003C8F", fontWeight: "700" }}>트랙 추천 받기</Go>
            </div>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {(v.tracks ?? []).map((t: any, i_t: number) => (
                <Fragment key={i_t}>
                  <Go href="/v2/courses" style={{ fontSize: "13px", padding: "7px 12px", borderRadius: "14px", background: "#F3F4F6", color: "#111827" }}>{t}</Go>
                </Fragment>
              ))}
            </div>
          </section>
          <section style={{ flex: "1 1 380px", background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "20px 22px", display: "flex", flexDirection: "column", gap: "10px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <b style={{ fontSize: "16px" }}>전체 공개 부기홈</b>
              <span style={{ flex: "1" }}></span>
              <Go href="/v2/explore" style={{ fontSize: "13px", color: "#003C8F", fontWeight: "700" }}>더보기</Go>
            </div>
            {(v.homes ?? []).map((h: any, i_h: number) => (
              <Fragment key={i_h}>
                <Go href="/v2/home/senior" style={{ display: "flex", gap: "12px", alignItems: "center", border: "1px solid #EEF1F5", borderRadius: "12px", padding: "8px 12px" }}>
                  <img src={h.img} alt="" style={{ width: "30px", height: "44px", objectFit: "contain" }} />
                  <span style={{ flex: "1", display: "flex", flexDirection: "column" }}>
                    <b style={{ fontSize: "14px" }}>{h.n}</b>
                    <span style={{ fontSize: "12px", color: "#6B7280" }}>{h.d}</span>
                  </span>
                  <span style={{ fontSize: "12px", color: "#6B7280" }}>♥ {h.l}</span>
                </Go>
              </Fragment>
            ))}
            <span style={{ fontSize: "12px", color: "#6B7280" }}>로드맵 가져가기 · 질문은 로그인 후</span>
          </section>
        </div>
      </main>
    </div>
  );
}
