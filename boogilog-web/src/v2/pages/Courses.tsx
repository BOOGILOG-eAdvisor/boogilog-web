/* eslint-disable @typescript-eslint/no-explicit-any */
import SourceNote from "../SourceNote";
import { Fragment } from "react";
import { useLogic } from "../runtime";
import V2Header from "../V2Header";
import { liveMock } from "../ui";
import { Go } from "../Go";
import CoursesLogic from "./Courses.logic";
import CoursesLiveLogic from "./Courses.live";
import { liveApi } from "../../pages/auth/authApi";
import { ui } from "../ui";

export default function CoursesPage() {
  const v: any = useLogic(liveApi ? CoursesLiveLogic : CoursesLogic);
  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#F5F7FA", minHeight: "100vh" }}>
      <V2Header mock={liveMock()} variant="user" active="교과·비교과 탐색" />
      <main style={{ maxWidth: "1240px", margin: "0 auto", padding: "28px 24px 64px", display: "flex", flexDirection: "column", gap: "18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <h1 style={{ margin: "0", fontSize: "26px", fontWeight: "900" }}>교과·비교과 탐색</h1>
          <div style={{ display: "flex", gap: "6px" }}>
            <span style={{ fontSize: "14px", fontWeight: "700", padding: "9px 16px", borderRadius: "18px", background: "#003C8F", color: "#FFFFFF" }}>교과목</span>
            <Go href="/v2/programs" style={{ fontSize: "14px", fontWeight: "700", padding: "9px 16px", borderRadius: "18px", background: "#FFFFFF", border: "1px solid #E5E9F0", color: "#4B5563" }}>비교과 알림</Go>
            <Go href="/v2/activities" style={{ fontSize: "14px", fontWeight: "700", padding: "9px 16px", borderRadius: "18px", background: "#FFFFFF", border: "1px solid #E5E9F0", color: "#4B5563" }}>공모전</Go>
            <Go href="/v2/certs" style={{ fontSize: "14px", fontWeight: "700", padding: "9px 16px", borderRadius: "18px", background: "#FFFFFF", border: "1px solid #E5E9F0", color: "#4B5563" }}>자격증</Go>
          </div>
          <span style={{ flex: "1" }}></span>
          <label htmlFor="cq" style={{ position: "absolute", left: "-9999px" }}>과목 검색</label>
          <input id="cq" value={v.q} onChange={v.setQ} placeholder="과목명 검색" style={{ width: "240px", border: "1px solid #D9DEE6", borderRadius: "10px", padding: "11px 14px", fontFamily: "inherit", fontSize: "14px", background: "#FFFFFF" }} />
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: "13px", fontWeight: "700", color: "#6B7280" }}>트랙</span>
          {(v.tracks ?? []).map((c: any, i_c: number) => (
            <Fragment key={i_c}>
              <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
            </Fragment>
          ))}
          <span style={{ width: "10px" }}></span>
          <span style={{ fontSize: "13px", fontWeight: "700", color: "#6B7280" }}>구분</span>
          {(v.kinds ?? []).map((c: any, i_c: number) => (
            <Fragment key={i_c}>
              <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
            </Fragment>
          ))}
          <span style={{ width: "10px" }}></span>
          <span style={{ fontSize: "13px", fontWeight: "700", color: "#6B7280" }}>개설</span>
          {(v.terms ?? []).map((c: any, i_c: number) => (
            <Fragment key={i_c}>
              <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
            </Fragment>
          ))}
        </div>
        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "flex-start" }}>
          <section style={{ flex: "1 1 420px", display: "flex", flexDirection: "column", gap: "8px" }}>
            {v.loading && <div role="status" style={ui.empty}>과목 불러오는 중</div>}
            {v.error && <div role="alert" style={ui.error}>{v.error}</div>}
            {v.none ? (<>
              <div style={{ background: "#FFFFFF", border: "1px dashed #C9D3E1", borderRadius: "14px", padding: "30px", textAlign: "center", fontSize: "14px", color: "#6B7280" }}>검색 결과 없음</div>
            </>) : null}
            {(v.list ?? []).map((c: any, i_c: number) => (
              <Fragment key={i_c}>
                <button onClick={c.pick} style={{ textAlign: "left", background: "#FFFFFF", border: c.border, borderRadius: "12px", padding: "12px 14px", display: "flex", alignItems: "center", gap: "12px" }}>
                  <span style={{ fontSize: "11px", fontWeight: "700", padding: "3px 8px", borderRadius: "8px", background: c.bg, color: c.fg }}>{c.kind}</span>
                  <span style={{ flex: "1", display: "flex", flexDirection: "column", gap: "2px" }}>
                    <b style={{ fontSize: "15px" }}>{c.name}</b>
                    <span style={{ fontSize: "12px", color: "#6B7280" }}>{c.track} · 추천 {c.year} · {c.term}</span>
                  </span>
                  <span style={{ fontSize: "12px", color: "#4B5563" }}>{v.live?c.credit:"선배 "+c.sr}</span>
                </button>
              </Fragment>
            ))}
            {v.live && (v.page > 0 || v.canNext) && <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "12px", fontSize: "13px", color: "#4B5563" }}><button disabled={v.loading || v.page === 0} onClick={v.prev} style={ui.ghost}>이전</button>{v.page + 1} 페이지<button disabled={v.loading || !v.canNext} onClick={v.next} style={ui.ghost}>다음</button></div>}
          </section>
          {v.cur && <article style={{ flex: "999 1 520px", minWidth: "0", background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "20px", padding: "26px 28px", display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <span style={{ fontSize: "12px", fontWeight: "700", padding: "4px 10px", borderRadius: "10px", background: v.cur.bg, color: v.cur.fg }}>{v.cur.kind}</span>
              <span style={{ fontSize: "13px", color: "#6B7280" }}>{v.cur.track} · {v.live?v.cur.credit:"3학점"}</span>
            </div>
            <h2 style={{ margin: "0", fontSize: "26px", fontWeight: "900" }}>{v.cur.name}</h2>
            {!v.live && <p style={{ margin: "0", fontSize: "15px", lineHeight: "1.7", color: "#374151" }}>{v.cur.desc}</p>}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "10px" }}>
              <div style={{ background: "#F7F8FA", borderRadius: "12px", padding: "14px" }}>
                <div style={{ fontSize: "12px", color: "#6B7280" }}>개설</div>
                <div style={{ fontSize: "16px", fontWeight: "700", marginTop: "4px" }}>{v.cur.term}</div>
              </div>
              <div style={{ background: "#F7F8FA", borderRadius: "12px", padding: "14px" }}>
                <div style={{ fontSize: "12px", color: "#6B7280" }}>추천 학년</div>
                <div style={{ fontSize: "16px", fontWeight: "700", marginTop: "4px" }}>{v.cur.year}</div>
              </div>
              <div style={{ background: "#F7F8FA", borderRadius: "12px", padding: "14px" }}>
                <div style={{ fontSize: "12px", color: "#6B7280" }}>{v.live?"과목코드":"같은 트랙 선배"}</div>
                <div style={{ fontSize: "16px", fontWeight: "700", marginTop: "4px" }}>{v.live?(/^X[TC]\d/.test(v.cur.code)?"미확인":v.cur.code):v.cur.sr+"이 들음"}</div>
              </div>
            </div>
            {!v.live && <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <b style={{ fontSize: "14px" }}>함께 들은 과목</b>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                {(v.cur.with ?? []).map((w: any, i_w: number) => (
                  <Fragment key={i_w}>
                    <span style={{ fontSize: "13px", padding: "6px 11px", borderRadius: "14px", background: "#EEF3FB", color: "#003C8F" }}>{w}</span>
                  </Fragment>
                ))}
              </div>
            </div>}
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>{v.live && <>{v.roadmapError && <span role="alert" style={ui.error}>{v.roadmapError}</span>}{v.roadmap && <><select aria-label="로드맵" value={v.roadmap} onChange={v.setRoadmap} style={ui.input}>{v.roadmaps.map((r:any)=><option key={r.id} value={r.id}>{r.title}</option>)}</select><select aria-label="학기" value={v.semester} onChange={v.setSemester} style={ui.input}>{Array.from({length:8},(_,i)=><option key={i} value={i}>{Math.floor(i/2)+1}학년 {i%2+1}학기</option>)}</select></>}{!v.roadmap && <Go href="/v2/roadmap" style={ui.outline}>로드맵 만들기</Go>}</>}

              <button disabled={v.live && (v.busy || !v.roadmap || v.added)} onClick={v.add} style={{ border: "none", background: v.addBg, color: v.addFg, fontSize: "14px", fontWeight: "700", padding: "12px 18px", borderRadius: "10px" }}>{v.addLabel}</button>
              {v.added ? (<>
                <Go href="/v2/roadmap" style={{ fontSize: "14px", fontWeight: "700", color: "#003C8F" }}>로드맵 열기</Go>
              </>) : null}
            </div>
          </article>}
        </div>
      <SourceNote k="courses" />
      </main>
    </div>
  );
}
