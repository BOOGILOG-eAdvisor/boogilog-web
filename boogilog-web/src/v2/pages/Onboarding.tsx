/* eslint-disable @typescript-eslint/no-explicit-any */
import SourceNote from "../SourceNote";
import { Fragment } from "react";
import { useLogic } from "../runtime";
import V2Header from "../V2Header";
import { liveMock } from "../ui";
import { Go } from "../Go";
import OnboardingLogic from "./Onboarding.logic";
import OnboardingLiveLogic from "./Onboarding.live";
import { liveApi } from "../../pages/auth/authApi";
import { ui } from "../ui";

export default function OnboardingPage() {
  const v: any = useLogic(liveApi ? OnboardingLiveLogic : OnboardingLogic);
  const fromStart = (() => { try { return !!sessionStorage.getItem("boogi-firstlogin-draft"); } catch { return false; } })();
  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#F5F7FA", minHeight: "100vh" }}>
      <V2Header mock={liveMock()} variant="user" active="" />
      <main style={{ maxWidth: "1240px", margin: "0 auto", padding: "28px 24px 64px", display: "flex", flexDirection: "column", gap: "18px" }}>
        {fromStart && <Go href="/v2/start" style={{ alignSelf: "flex-start", fontSize: "14px", fontWeight: "700", color: "#003C8F" }}>← 처음 시작하기로 돌아가기</Go>}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <h1 style={{ margin: "0", fontSize: "26px", fontWeight: "900" }}>트랙 추천</h1>
          <span style={{ fontSize: "14px", color: "#6B7280" }}>교차신청 전 비교</span>
          <span style={{ flex: "1" }}></span>
          {(v.scopes ?? []).map((c: any, i_c: number) => (
            <Fragment key={i_c}>
              <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
            </Fragment>
          ))}
        </div>
        <section style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "20px 22px", display: "flex", flexDirection: "column", gap: "14px" }}>
          <b style={{ fontSize: "15px" }}>관심 분야 (여러 개)</b>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {(v.ints ?? []).map((c: any, i_c: number) => (
              <Fragment key={i_c}>
                <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
              </Fragment>
            ))}
          </div>
          <b style={{ fontSize: "15px" }}>희망 진로</b>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {(v.careers ?? []).map((c: any, i_c: number) => (
              <Fragment key={i_c}>
                <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
              </Fragment>
            ))}
          </div>
          {v.live && <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}><input aria-label="희망 진로 직접 입력" value={v.car} onChange={v.setCareer} placeholder="희망 진로 직접 입력" style={{ ...ui.input, flex: "1 1 240px", maxWidth: "360px" }} /><button disabled={v.loading} onClick={v.suggest} style={ui.outline}>관심 분야로 진로 추천</button><button disabled={v.loading} onClick={v.run} style={ui.primary}>트랙 추천 받기</button></div>}
          {!v.live && <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <b style={{ fontSize: "15px" }}>흥미유형</b>
            <span style={{ fontSize: "12px", color: "#6B7280" }}>고용24 직업선호도검사 · 선택 · 2개까지</span>
            <span style={{ flex: "1" }}></span>
            <Go href="https://www.work24.go.kr" style={{ fontSize: "12px", color: "#003C8F", fontWeight: "700" }}>고용24에서 검사</Go>
          </div>}
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {(v.hols ?? []).map((c: any, i_c: number) => (
              <Fragment key={i_c}>
                <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
              </Fragment>
            ))}
          </div>
        </section>
        <div style={{ fontSize: "13px", color: "#4B5563", background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "12px", padding: "10px 14px" }}>{v.live ? "추천 기준 · 이수 과목 성적과 희망 진로 · 조합은 점수 없이 추천 이유로 보여요" : "일치 점수 = 관심 분야 30 + 흥미유형 20 + 같은 희망 진로 학우 30 + 들은 과목 20 · 두 트랙 평균"}</div>
        {v.loading && <div role="status" style={ui.empty}>추천 결과를 불러오는 중</div>}
        {v.error && <div role="alert" style={ui.error}>{v.error} <Go href="/v2/start" style={{ fontWeight: "700", color: "#003C8F" }}>학적 정보 확인</Go></div>}
        {v.none && <div style={ui.empty}>이 범위에 추천 트랙 없음</div>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "14px" }}>
          {(v.recs ?? []).map((r: any, i_r: number) => (
            <Fragment key={i_r}>
              <button onClick={r.pick} style={{ textAlign: "left", background: "#FFFFFF", border: r.border, borderRadius: "16px", padding: "18px", display: "flex", flexDirection: "column", gap: "10px" }}>
                <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontSize: "12px", fontWeight: "700", padding: "4px 9px", borderRadius: "10px", background: "#003C8F", color: "#FFFFFF" }}>{r.rank}위</span>
                  <span style={{ fontSize: "13px", fontWeight: "700", color: "#003C8F" }}>{r.score==null ? "추천 조합" : "일치 "+r.score+"%"}</span>
                </span>
                <b style={{ fontSize: "18px", color: "#111827" }}>{r.name}</b>
                {r.score != null && <span style={{ height: "6px", background: "#EEF1F5", borderRadius: "3px", overflow: "hidden" }}>
                  <span style={{ display: "block", height: "6px", width: r.w, background: "#2C82C9" }}></span>
                </span>}
                <span style={{ fontSize: "12px", color: "#6B7280" }}>{r.dept}</span>
                {(r.parts ?? []).map((pt: any, i_pt: number) => (
                  <Fragment key={i_pt}>
                    <span style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", color: "#374151" }}>
                      <span style={{ color: "#6B7280", flexShrink: "0", marginRight: "12px" }}>{pt.k}</span>
                      <b style={{ textAlign: v.live ? "right" : undefined }}>{pt.v}</b>
                    </span>
                  </Fragment>
                ))}
              </button>
            </Fragment>
          ))}
        </div>
        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "flex-start" }}>
          <section style={{ flex: "999 1 620px", minWidth: "0", background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "20px 22px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <b style={{ fontSize: "16px" }}>트랙 비교</b>
              <span style={{ fontSize: "13px", color: "#6B7280" }}>{v.cmpA} vs {v.cmpB}</span>
            </div>
            {(v.rows ?? []).map((w: any, i_w: number) => (
              <Fragment key={i_w}>
                <div style={{ display: "grid", gridTemplateColumns: "120px minmax(0, 1fr) minmax(0, 1fr)", gap: "12px", padding: "10px 0", borderTop: "1px solid #F0F2F5", fontSize: "14px" }}>
                  <span style={{ color: "#6B7280", fontWeight: "700" }}>{w.k}</span>
                  <span>{w.a}</span>
                  <span>{w.b}</span>
                </div>
              </Fragment>
            ))}
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <Go href="/v2/explore" style={{ background: "#003C8F", color: "#FFFFFF", fontSize: "14px", fontWeight: "700", padding: "11px 16px", borderRadius: "10px" }}>이 조합 학우 부기홈 보기</Go>
              <Go href="/v2/home/senior" style={{ border: "1px solid #003C8F", color: "#003C8F", fontSize: "14px", fontWeight: "700", padding: "10px 16px", borderRadius: "10px" }}>학우에게 질문</Go>
              <Go href="/v2/courses" style={{ border: "1px solid #003C8F", color: "#003C8F", fontSize: "14px", fontWeight: "700", padding: "10px 16px", borderRadius: "10px" }}>과목 보기</Go>
            </div>
          </section>
        </div>
      <SourceNote k="track" />
      </main>
    </div>
  );
}
