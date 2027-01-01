/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from "react";
import { useLogic } from "../runtime";
import V2Header from "../V2Header";
import AdminLogic from "./Admin.logic";

export default function AdminPage() {
  const v: any = useLogic(AdminLogic);
  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#F5F7FA", minHeight: "100vh" }}>
      <V2Header mock={v.mockData} variant="user" active="" />
      <main style={{ maxWidth: "1240px", margin: "0 auto", padding: "28px 24px 64px", display: "flex", flexDirection: "column", gap: "18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <h1 style={{ margin: "0", fontSize: "26px", fontWeight: "900" }}>관리자</h1>
          <span style={{ fontSize: "13px", fontWeight: "700", padding: "4px 10px", borderRadius: "10px", background: "#FDE7DA", color: "#9A3412" }}>학생성공·전공설계센터</span>
          <span style={{ flex: "1" }}></span>
          {(v.ranges ?? []).map((c: any, i_c: number) => (
            <Fragment key={i_c}>
              <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
            </Fragment>
          ))}
          <button disabled={!v.showStats || v.mockData} onClick={v.exportIt} style={{ border: "none", background: "#003C8F", color: "#FFFFFF", fontSize: "14px", fontWeight: "700", padding: "10px 16px", borderRadius: "10px" }}>{v.exportLabel}</button>
        </div>
        {v.needLogin ? (
          <form onSubmit={(e) => { e.preventDefault(); v.signIn(); }} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px", background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "14px", padding: "14px 16px" }}>
            <b style={{ fontSize: "14px", marginRight: "6px" }}>관리자 로그인</b>
            <input type="email" value={v.email} onChange={v.setEmail} placeholder="이메일" aria-label="관리자 이메일" style={{ border: "1px solid #E5E9F0", borderRadius: "8px", padding: "8px 10px", fontSize: "14px", width: "220px" }} />
            <input type="password" value={v.pw} onChange={v.setPw} placeholder="비밀번호" aria-label="관리자 비밀번호" style={{ border: "1px solid #E5E9F0", borderRadius: "8px", padding: "8px 10px", fontSize: "14px", width: "160px" }} />
            <button type="submit" disabled={v.busy} style={{ border: "none", background: "#003C8F", color: "#FFFFFF", fontSize: "14px", fontWeight: "700", padding: "9px 14px", borderRadius: "8px" }}>{v.loginLabel}</button>
            {v.loginError ? <span style={{ fontSize: "13px", color: "#B91C1C" }}>{v.loginError}</span> : null}
          </form>
        ) : null}
        {v.actionError && <p role="alert">{v.actionError}</p>}
        {v.showStats && <>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "12px" }}>
          {(v.kpis ?? []).map((k: any, i_k: number) => (
            <Fragment key={i_k}>
              <div style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "16px", padding: "16px 18px", display: "flex", flexDirection: "column", gap: "6px" }}>
                <span style={{ fontSize: "13px", color: "#6B7280" }}>{k.l}</span>
                <span style={{ fontSize: "28px", color: "#003C8F" }}>{k.v}</span>
                <span style={{ fontSize: "12px", color: "#0F7B6C" }}>{k.d}</span>
              </div>
            </Fragment>
          ))}
        </div>
        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "flex-start" }}>
          <section style={{ flex: "1 1 520px", background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "20px 22px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <b style={{ fontSize: "16px" }}>트랙 조합 · 둘러봄 vs 실제 선택</b>
            <div style={{ display: "flex", gap: "14px", fontSize: "12px", color: "#4B5563" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <span style={{ width: "10px", height: "10px", borderRadius: "2px", background: "#8DB4E2" }}></span>둘러봄
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <span style={{ width: "10px", height: "10px", borderRadius: "2px", background: "#003C8F" }}></span>실제 선택
              </span>
            </div>
            {(v.combos ?? []).map((c: any, i_c: number) => (
              <Fragment key={i_c}>
                <div style={{ display: "grid", gridTemplateColumns: "150px minmax(0, 1fr)", gap: "12px", alignItems: "center" }}>
                  <span style={{ fontSize: "13px", fontWeight: "700" }}>{c.n}</span>
                  <span style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <span style={{ height: "10px", width: c.sw, background: "#8DB4E2", borderRadius: "3px" }}></span>
                      <span style={{ fontSize: "11px", color: "#4B5563" }}>{c.s}</span>
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <span style={{ height: "10px", width: c.rw, background: "#003C8F", borderRadius: "3px" }}></span>
                      <span style={{ fontSize: "11px", color: "#4B5563" }}>{c.r}</span>
                    </span>
                  </span>
                </div>
              </Fragment>
            ))}
            {v.noCombos ? <span style={{ fontSize: "13px", color: "#6B7280" }}>기록 없음</span> : null}
          </section>
          <section style={{ flex: "1 1 380px", background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "20px 22px", display: "flex", flexDirection: "column", gap: "10px" }}>
            <b style={{ fontSize: "16px" }}>많이 담은 과목 TOP 5</b>
            {(v.tops ?? []).map((t: any, i_t: number) => (
              <Fragment key={i_t}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "6px 0", borderTop: "1px solid #F0F2F5" }}>
                  <span style={{ width: "22px", fontSize: "14px", fontWeight: "900", color: "#003C8F" }}>{t.i}</span>
                  <span style={{ flex: "1", fontSize: "14px" }}>{t.n}</span>
                  <span style={{ fontSize: "13px", color: "#4B5563" }}>{t.v}명</span>
                </div>
              </Fragment>
            ))}
          </section>
        </div>
        <section style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "20px 22px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <b style={{ fontSize: "16px" }}>추천 로드맵 관리</b>
            <span style={{ fontSize: "13px", color: "#6B7280" }}>우수 졸업생 · 교수 추천 뱃지</span>
          </div>
          {(v.maps ?? []).map((m: any, i_m: number) => (
            <Fragment key={i_m}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 0", borderTop: "1px solid #F0F2F5", flexWrap: "wrap" }}>
                <b style={{ flex: "1", minWidth: "180px", fontSize: "14px" }}>{m.n}</b>
                <span style={{ fontSize: "13px", color: "#4B5563" }}>{m.t} · 가져감 {m.f}</span>
                {(m.opts ?? []).map((o: any, i_o: number) => (
                  <Fragment key={i_o}>
                    <button onClick={o.go} style={{ border: o.border, fontSize: "12px", fontWeight: "700", padding: "6px 11px", borderRadius: "14px", background: o.bg, color: o.fg }}>{o.label}</button>
                  </Fragment>
                ))}
              </div>
            </Fragment>
          ))}
        </section>
        </>}
        <span role="status" style={{ fontSize: "14px", color: "#374151" }}>{v.note}</span>
      </main>
    </div>
  );
}
