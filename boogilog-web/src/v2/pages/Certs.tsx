/* eslint-disable @typescript-eslint/no-explicit-any */
import SourceNote from "../SourceNote";
import { Fragment } from "react";
import { useLogic } from "../runtime";
import V2Header from "../V2Header";
import { liveMock } from "../ui";
import { Go } from "../Go";
import CertsLogic from "./Certs.logic";
import CertsLiveLogic from "./Certs.live";
import { liveApi } from "../../pages/auth/authApi";
import PickTarget from "../PickTarget";

export default function CertsPage() {
  const v: any = useLogic(liveApi ? CertsLiveLogic : CertsLogic);
  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#F5F7FA", minHeight: "100vh" }}>
      <V2Header mock={liveMock()} variant="user" active="교과·비교과 탐색" />
      <main style={{ maxWidth: "1240px", margin: "0 auto", padding: "28px 24px 64px", display: "flex", flexDirection: "column", gap: "18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <h1 style={{ margin: "0", fontSize: "26px", fontWeight: "900" }}>교과·비교과 탐색</h1>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            <Go href="/v2/courses" style={{ fontSize: "14px", fontWeight: "700", padding: "9px 16px", borderRadius: "18px", background: "#FFFFFF", border: "1px solid #E5E9F0", color: "#4B5563" }}>교과목</Go>
            <Go href="/v2/programs" style={{ fontSize: "14px", fontWeight: "700", padding: "9px 16px", borderRadius: "18px", background: "#FFFFFF", border: "1px solid #E5E9F0", color: "#4B5563" }}>비교과 알림</Go>
            <Go href="/v2/activities" style={{ fontSize: "14px", fontWeight: "700", padding: "9px 16px", borderRadius: "18px", background: "#FFFFFF", border: "1px solid #E5E9F0", color: "#4B5563" }}>공모전</Go>
            <span style={{ fontSize: "14px", fontWeight: "700", padding: "9px 16px", borderRadius: "18px", background: "#003C8F", color: "#FFFFFF" }}>자격증</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: "13px", fontWeight: "700", color: "#6B7280" }}>트랙</span>
          {(v.fs ?? []).map((c: any, i_c: number) => (
            <Fragment key={i_c}>
              <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
            </Fragment>
          ))}
          <span style={{ flex: "1" }}></span>
          {v.setQ && <input aria-label="자격증 검색" value={v.q ?? ""} onChange={v.setQ} placeholder="자격증 검색" style={{ border: "1px solid #D9DEE6", borderRadius: "10px", padding: "8px 12px", fontFamily: "inherit", fontSize: "13px", width: "180px" }} />}
          <span style={{ fontSize: "12px", color: "#6B7280" }}>{v.source}</span>
        </div>
        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "flex-start" }}>
          <section style={{ flex: "999 1 640px", minWidth: "0", display: "flex", flexDirection: "column", gap: "10px" }}>
            {(v.list ?? []).map((a: any, i_a: number) => (
              <Fragment key={i_a}>
                <div style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "14px", padding: "14px 16px", display: "flex", gap: "14px", alignItems: "center", flexWrap: "wrap" }}>
                  <img src="/v2/obj_LICENSE_FRAME.png" alt="" style={{ width: "48px", height: "42px", objectFit: "contain" }} />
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
            <Go href="/v2/posts/write" style={{ textAlign: "center", background: "#003C8F", color: "#FFFFFF", fontSize: "14px", fontWeight: "700", padding: "10px", borderRadius: "10px" }}>합격 후기 쓰기</Go>
          </aside>
        </div>
      <SourceNote k="certs" />
      </main>
    </div>
  );
}
