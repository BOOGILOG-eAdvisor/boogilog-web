/* eslint-disable @typescript-eslint/no-explicit-any */
import SourceNote from "../SourceNote";
import { Fragment } from "react";
import { useLogic } from "../runtime";
import V2Header from "../V2Header";
import { liveMock } from "../ui";
import { Go } from "../Go";
import ActivitiesLogic from "./Activities.logic";
import ActivitiesLiveLogic from "./Activities.live";
import { liveApi } from "../../pages/auth/authApi";
import PickTarget from "../PickTarget";
import { ui } from "../ui";

export default function ActivitiesPage() {
  const v: any = useLogic(liveApi ? ActivitiesLiveLogic : ActivitiesLogic);
  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#F5F7FA", minHeight: "100vh" }}>
      <V2Header mock={liveMock()} variant="user" active="교과·비교과 탐색" />
      <main style={{ maxWidth: "1240px", margin: "0 auto", padding: "28px 24px 64px", display: "flex", flexDirection: "column", gap: "18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <h1 style={{ margin: "0", fontSize: "26px", fontWeight: "900" }}>교과·비교과 탐색</h1>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            <Go href="/v2/courses" style={{ fontSize: "14px", fontWeight: "700", padding: "9px 16px", borderRadius: "18px", background: "#FFFFFF", border: "1px solid #E5E9F0", color: "#4B5563" }}>교과목</Go>
            <Go href="/v2/programs" style={{ fontSize: "14px", fontWeight: "700", padding: "9px 16px", borderRadius: "18px", background: "#FFFFFF", border: "1px solid #E5E9F0", color: "#4B5563" }}>비교과 알림</Go>
            <span style={{ fontSize: "14px", fontWeight: "700", padding: "9px 16px", borderRadius: "18px", background: "#003C8F", color: "#FFFFFF" }}>공모전</span>
            <Go href="/v2/certs" style={{ fontSize: "14px", fontWeight: "700", padding: "9px 16px", borderRadius: "18px", background: "#FFFFFF", border: "1px solid #E5E9F0", color: "#4B5563" }}>자격증</Go>
          </div>
        </div>
        <section style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "20px 22px", display: "flex", gap: "24px", flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 260px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <b style={{ fontSize: "16px" }}>내 활동 분석</b>
              <span style={{ background: "#00164F", color: "#FFFFFF", fontSize: "11px", fontWeight: "700", padding: "3px 8px", borderRadius: "10px" }}>{v.badge}</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px" }}>
              {(v.stats ?? []).map((t: any) => (
                <div key={t.k} style={{ background: "#F7F8FA", borderRadius: "12px", padding: "12px 14px", display: "flex", flexDirection: "column", gap: "4px" }}>
                  <span style={{ fontSize: "12px", color: "#6B7280" }}>{t.k}</span>
                  <b style={{ fontSize: "20px", color: "#003C8F" }}>{t.v}</b>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: "12px", fontWeight: "700", color: "#6B7280", width: "32px" }}>강점</span>
              {(v.strong ?? []).map((t: string) => <span key={t} style={{ fontSize: "12px", fontWeight: "700", padding: "5px 10px", borderRadius: "12px", background: "#FFF4D6", color: "#92400E" }}>{t}</span>)}
            </div>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: "12px", fontWeight: "700", color: "#6B7280", width: "32px" }}>부족</span>
              {(v.weak ?? []).map((t: string) => <span key={t} style={{ fontSize: "12px", fontWeight: "700", padding: "5px 10px", borderRadius: "12px", background: "#F3F4F6", color: "#4B5563" }}>{t}</span>)}
            </div>
            <span style={{ fontSize: "12px", color: "#6B7280" }}>기준 · 로드맵, 게시글, 비교과 이수</span>
            {v.recordError && <span role="alert" style={ui.error}>{v.recordError}</span>}
          </div>
          <div style={{ flex: "999 1 560px", minWidth: "0", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              <b style={{ fontSize: "16px" }}>대외활동 추천</b>
              <span style={{ fontSize: "12px", color: "#6B7280" }}>링커리어 · 요즘것들 제휴 예정 · 예시 데이터</span>
              <span style={{ flex: "1" }}></span>
              {(v.extFs ?? []).map((c: any) => (
                <button key={c.label} onClick={c.go} style={{ border: c.border, fontSize: "12px", fontWeight: "700", padding: "7px 12px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "10px" }}>
              {(v.exts ?? []).map((e: any) => (
                <div key={e.title} style={{ border: "1px solid #E5E9F0", borderRadius: "14px", padding: "14px", display: "flex", flexDirection: "column", gap: "8px" }}>
                  <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                    <span style={{ fontSize: "11px", fontWeight: "700", padding: "3px 8px", borderRadius: "8px", background: e.sBg, color: e.sFg }}>{e.source}</span>
                    <span style={{ fontSize: "11px", fontWeight: "700", padding: "3px 8px", borderRadius: "8px", background: "#F3F4F6", color: "#4B5563" }}>{e.type}</span>
                    <span style={{ flex: "1" }}></span>
                    <span style={{ fontSize: "12px", fontWeight: "700", color: "#003C8F" }}>적합 {e.fit}%</span>
                  </div>
                  <b style={{ fontSize: "15px" }}>{e.title}</b>
                  <span style={{ fontSize: "12px", color: "#4B5563" }}>{e.meta}</span>
                  <span style={{ fontSize: "12px", color: "#6B7280" }}>근거 · {e.why}</span>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button onClick={e.save} style={{ flex: "1", border: "1px solid #C9D6EA", background: e.saveBg, color: "#003C8F", fontSize: "13px", fontWeight: "700", padding: "9px", borderRadius: "10px" }}>{e.saveLabel}</button>
                    {!e.off && <button onClick={e.add} disabled={e.off} style={{ flex: "1", border: "none", background: e.addBg, color: e.addFg, fontSize: "13px", fontWeight: "700", padding: "9px", borderRadius: "10px" }}>{e.addLabel}</button>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: "13px", fontWeight: "700", color: "#6B7280" }}>분야</span>
          {(v.fs ?? []).map((c: any, i_c: number) => (
            <Fragment key={i_c}>
              <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
            </Fragment>
          ))}
          <span style={{ flex: "1" }}></span>
          <span style={{ fontSize: "12px", color: "#6B7280" }}>{v.source}</span>
        </div>
        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "flex-start" }}>
          <section style={{ flex: "999 1 640px", minWidth: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
            {v.loading && <div role="status" style={ui.empty}>불러오는 중</div>}
            {v.error && <div role="alert" style={ui.error}>{v.error} <button onClick={v.reload} style={ui.outline}>다시 불러오기</button></div>}
            {(v.list ?? []).map((a: any, i_a: number) => (
              <Fragment key={i_a}>
                <div style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "14px", padding: "14px 16px", display: "flex", gap: "14px", alignItems: "center", flexWrap: "wrap" }}>
                  <img src="/v2/obj_TROPHY.png" alt="" style={{ width: "48px", height: "42px", objectFit: "contain" }} />
                  <span style={{ flex: "1", minWidth: "200px", display: "flex", flexDirection: "column", gap: "3px" }}>
                    <span style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                      <span style={{ fontSize: "11px", fontWeight: "700", padding: "3px 8px", borderRadius: "8px", background: "#EEF3FB", color: "#003C8F" }}>{a.field}</span>
                      <span style={{ fontSize: "12px", color: "#6B7280" }}>{a.org}</span>
                    </span>
                    <b style={{ fontSize: "15px" }}>{a.name}</b>
                    <span style={{ fontSize: "12px", color: "#4B5563" }}>{a.when}</span>
                  </span>
                  <button onClick={a.add} disabled={a.aOff} style={{ border: "none", background: a.aBg, color: a.aFg, fontSize: "13px", fontWeight: "700", padding: "9px 14px", borderRadius: "10px" }}>{a.aLabel}</button>
                </div>
              </Fragment>
            ))}
          </section>
          <aside style={{ flex: "1 1 300px", background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "18px", display: "flex", flexDirection: "column", gap: "10px" }}>
            <b style={{ fontSize: "15px" }}>내 로드맵에 담은 것 {v.count}</b>
            <PickTarget v={v} />
            {v.empty ? (<>
              <span style={{ fontSize: "13px", color: "#6B7280" }}>아직 없음</span>
            </>) : null}
            {(v.picked ?? []).map((p: any, i_p: number) => (
              <Fragment key={i_p}>
                <span style={{ fontSize: "13px", padding: "8px 10px", borderRadius: "10px", background: "#F7F8FA" }}>{p}</span>
              </Fragment>
            ))}
            <Go href="/v2/roadmap" style={{ textAlign: "center", border: "1px solid #003C8F", color: "#003C8F", fontSize: "14px", fontWeight: "700", padding: "10px", borderRadius: "10px" }}>로드맵 열기</Go>
            <Go href="/v2/posts/write" style={{ textAlign: "center", background: "#003C8F", color: "#FFFFFF", fontSize: "14px", fontWeight: "700", padding: "10px", borderRadius: "10px" }}>수상 기록 쓰기</Go>
          </aside>
        </div>
      <SourceNote k="activities" />
      </main>
    </div>
  );
}
