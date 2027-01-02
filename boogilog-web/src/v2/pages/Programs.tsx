/* eslint-disable @typescript-eslint/no-explicit-any */
import SourceNote from "../SourceNote";
import { Fragment } from "react";
import { useLogic } from "../runtime";
import V2Header from "../V2Header";
import { liveMock } from "../ui";
import { Go } from "../Go";
import ProgramsLogic from "./Programs.logic";
import ProgramsLiveLogic from "./Programs.live";
import { liveApi } from "../../pages/auth/authApi";
import { ui } from "../ui";

export default function ProgramsPage() {
  const v: any = useLogic(liveApi ? ProgramsLiveLogic : ProgramsLogic);
  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#F5F7FA", minHeight: "100vh" }}>
      <V2Header mock={liveMock()} variant="user" active="교과·비교과 탐색" />
      <main style={{ maxWidth: "1240px", margin: "0 auto", padding: "28px 24px 64px", display: "flex", flexDirection: "column", gap: "18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <h1 style={{ margin: "0", fontSize: "26px", fontWeight: "900" }}>교과·비교과 탐색</h1>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            <Go href="/v2/courses" style={{ fontSize: "14px", fontWeight: "700", padding: "9px 16px", borderRadius: "18px", background: "#FFFFFF", border: "1px solid #E5E9F0", color: "#4B5563" }}>교과목</Go>
            <span style={{ fontSize: "14px", fontWeight: "700", padding: "9px 16px", borderRadius: "18px", background: "#003C8F", color: "#FFFFFF" }}>비교과 알림</span>
            <Go href="/v2/activities" style={{ fontSize: "14px", fontWeight: "700", padding: "9px 16px", borderRadius: "18px", background: "#FFFFFF", border: "1px solid #E5E9F0", color: "#4B5563" }}>공모전</Go>
            <Go href="/v2/certs" style={{ fontSize: "14px", fontWeight: "700", padding: "9px 16px", borderRadius: "18px", background: "#FFFFFF", border: "1px solid #E5E9F0", color: "#4B5563" }}>자격증</Go>
          </div>
          <span style={{ flex: "1" }}></span>
          <Go href="https://hsportal.hansung.ac.kr" style={{ background: "#003C8F", color: "#FFFFFF", fontSize: "14px", fontWeight: "700", padding: "11px 16px", borderRadius: "10px" }}>스마트자기관리시스템 열기</Go>
        </div>
        <section style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "16px 18px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <b style={{ fontSize: "15px" }}>알림 받을 분야</b>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {(v.subs ?? []).map((c: any, i_c: number) => (
              <Fragment key={i_c}>
                <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.mark} {c.label}</button>
              </Fragment>
            ))}
          </div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            <b style={{ fontSize: "13px", width: "56px" }}>포인트</b>
            {(v.ptsF ?? []).map((c: any, i_c: number) => (
              <Fragment key={i_c}>
                <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "7px 13px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
              </Fragment>
            ))}
          </div>
          {!v.live && <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            <b style={{ fontSize: "13px", width: "56px" }}>방식</b>
            {(v.modeF ?? []).map((c: any, i_c: number) => (
              <Fragment key={i_c}>
                <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "7px 13px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
              </Fragment>
            ))}
          </div>}
          <span style={{ fontSize: "13px", color: "#003C8F", fontWeight: "700" }}>알림 조건 · {v.rule}</span>
          <span style={{ fontSize: "12px", color: "#6B7280" }}>{v.source}</span>
        </section>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: "13px", fontWeight: "700", color: "#6B7280" }}>보기</span>
          {(v.views ?? []).map((c: any, i_c: number) => (
            <Fragment key={i_c}>
              <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
            </Fragment>
          ))}
        </div>
        {v.loading && <div role="status" style={ui.empty}>비교과 불러오는 중</div>}
        {v.error && <div role="alert" style={ui.error}>{v.error} <button onClick={v.reload} style={ui.outline}>다시 불러오기</button></div>}
        {v.none && <div style={ui.empty}>조건에 맞는 비교과 없음</div>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "14px" }}>
          {(v.list ?? []).map((p: any, i_p: number) => (
            <Fragment key={i_p}>
              <div style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "16px", padding: "16px", display: "flex", flexDirection: "column", gap: "10px" }}>
                <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                  <span style={{ fontSize: "12px", fontWeight: "700", padding: "4px 9px", borderRadius: "10px", background: p.dBg, color: p.dFg }}>{p.d}</span>
                  <span style={{ fontSize: "12px", color: "#6B7280" }}>{p.area}</span>
                  <span style={{ flex: "1" }}></span>
                  {p.match ? (<>
                    <span style={{ fontSize: "11px", fontWeight: "700", padding: "3px 8px", borderRadius: "8px", background: "#003C8F", color: "#FFFFFF" }}>진로 맞춤</span>
                  </>) : null}
                </div>
                <Go href="https://hsportal.hansung.ac.kr" style={{ fontSize: "15px", fontWeight: "700", lineHeight: "1.4", color: "#111827" }}>{p.name}</Go>
                <span style={{ fontSize: "12px", color: "#4B5563" }}>{p.meta}</span>
                {!v.live && <>
                <div style={{ height: "6px", background: "#EEF1F5", borderRadius: "3px", overflow: "hidden" }}>
                  <div style={{ height: "6px", width: p.fill, background: "#2C82C9" }}></div>
                </div>
                <span style={{ fontSize: "12px", color: "#6B7280" }}>신청 {p.seat}</span>
                </>}
                <span style={{ flex: "1" }}></span>
                <div style={{ display: "flex", gap: "6px" }}>
                  <button onClick={p.save} style={{ flex: "1", border: "1px solid #C9D6EA", background: p.sBg, color: "#003C8F", fontSize: "13px", fontWeight: "700", padding: "9px", borderRadius: "10px" }}>{p.sLabel}</button>
                  <Go href="https://hsportal.hansung.ac.kr" style={{ flex: "1", textAlign: "center", background: "#003C8F", color: "#FFFFFF", fontSize: "13px", fontWeight: "700", padding: "9px", borderRadius: "10px" }}>신청하기</Go>
                </div>
              </div>
            </Fragment>
          ))}
        </div>
        {v.more && <button onClick={v.more} style={{ ...ui.outline, alignSelf: "center" }}>더 보기 ({v.list.length} / {v.total})</button>}
      <SourceNote k="programs" />
      </main>
    </div>
  );
}
