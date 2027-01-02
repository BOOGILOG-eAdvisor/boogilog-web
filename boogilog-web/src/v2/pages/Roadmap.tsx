/* eslint-disable @typescript-eslint/no-explicit-any */
import SourceNote from "../SourceNote";
import { Fragment } from "react";
import { useLogic } from "../runtime";
import V2Header from "../V2Header";
import GePanel from "../GePanel";
import { liveMock } from "../ui";
import { Go } from "../Go";
import RoadmapLogic from "./Roadmap.logic";
import RoadmapLiveLogic from "./Roadmap.live";
import { liveApi } from "../../pages/auth/authApi";
import { ui } from "../ui";

export default function RoadmapPage() {
  const v: any = useLogic(liveApi ? RoadmapLiveLogic : RoadmapLogic);
  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#F5F7FA", minHeight: "100vh" }}>
      <V2Header mock={liveMock()} variant="user" active="로드맵" />
      <main style={{ maxWidth: "1240px", margin: "0 auto", padding: "24px 24px 120px", display: "flex", flexDirection: "column", gap: "20px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <h1 style={{ margin: "0", fontSize: "26px", fontWeight: "900" }}>내 로드맵</h1>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {(v.rms ?? []).map((r: any, i_r: number) => (
              <Fragment key={i_r}>
                <button onClick={r.go} style={{ fontSize: "13px", fontWeight: "700", padding: "7px 14px", borderRadius: "16px", background: r.bg, border: r.border, color: r.fg }}>{r.label}</button>
              </Fragment>
            ))}
            <button onClick={v.toggleCmp} style={{ fontSize: "13px", fontWeight: "700", padding: "7px 14px", borderRadius: "16px", background: v.cmpBg, border: "1px solid #C9D6EA", color: v.cmpFg }}>나란히 비교</button>
            <button disabled={v.live&&(v.busy||v.dirty)} onClick={v.newRm} style={{ fontSize: "13px", fontWeight: "500", padding: "7px 14px", borderRadius: "16px", background: "#FFFFFF", border: "1px dashed #C9D3E1", color: "#4B5563" }}>+ 새 로드맵</button>
          </div>
        </div>
        {v.live && <>
          {(v.loading || v.busy) && <div role="status" style={ui.notice}>{v.loading ? "로드맵을 불러오는 중" : "저장 중"}</div>}
          {v.error && <div role="alert" style={ui.error}>{v.error} <button onClick={v.reload} style={ui.outline}>다시 불러오기</button></div>}
          {v.capstone && <div role="alert" style={ui.error}>{v.capstone}</div>}
          {v.summaryError && <div role="alert" style={ui.error}>학업 현황 · {v.summaryError}</div>}
          {v.creating && <section style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "16px 18px", display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
            <b style={{ fontSize: "15px" }}>새 로드맵</b>
            <input aria-label="로드맵 이름" value={v.title} onChange={v.setTitle} maxLength={120} style={{ ...ui.input, flex: "1 1 200px" }} />
            <select aria-label="생성 방식" value={v.mode} onChange={v.setMode} style={ui.input}><option value="RECOMMENDED">추천 로드맵</option><option value="EMPTY">빈 로드맵</option></select>
            <label style={{ fontSize: "13px", color: "#4B5563", display: "flex", gap: "6px", alignItems: "center" }}>학기당 학점<input type="number" min={3} max={24} value={v.goal} onChange={v.setGoal} style={{ ...ui.input, width: "70px" }} /></label>
            <button disabled={v.busy || v.loading} onClick={v.create} style={ui.primary}>만들기</button>
            <Go href="/v2/start" style={{ fontSize: "13px", fontWeight: "700", color: "#003C8F" }}>학적 정보 설정</Go>
          </section>}
          {v.hasDetail && <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            <button disabled={v.busy || v.dirty} onClick={v.rename} style={ui.ghost}>이름 변경</button>
            <button disabled={v.busy || v.dirty} onClick={v.primary} style={ui.ghost}>대표로 설정</button>
            <button disabled={v.busy || v.dirty} onClick={v.deleteRm} style={ui.danger}>로드맵 삭제</button>
          </div>}
        </>}
        <section aria-label="학기 선택" style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "16px", display: "grid", gridTemplateColumns: "repeat(9, minmax(0, 1fr))", gap: "8px" }}>
          {(v.sems ?? []).map((s: any, i_s: number) => (
            <Fragment key={i_s}>
              <button onClick={s.go} onDragOver={s.drop ? (e) => e.preventDefault() : undefined} onDrop={s.drop ? (e) => {e.preventDefault(); s.drop();} : undefined} style={{ border: s.border, background: s.bg, borderRadius: "12px", padding: "10px 6px", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                <span style={{ fontSize: "13px", fontWeight: "700", color: s.fg }}>{s.name}</span>
                <span style={{ fontSize: "11px", color: s.sub }}>{s.state}</span>
              </button>
            </Fragment>
          ))}
        </section>
        {v.cmp ? (<>
          <section style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "16px 18px", display: "flex", flexDirection: "column", gap: "4px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "80px minmax(0, 1fr) minmax(0, 1fr)", gap: "12px", fontSize: "13px", fontWeight: "700", color: "#6B7280", paddingBottom: "6px" }}>
              <span>학기</span>
              <span>{v.cmpA}</span>
              <span>{v.cmpB}</span>
            </div>
            {(v.cmpRows ?? []).map((r: any, i_r: number) => (
              <Fragment key={i_r}>
                <div style={{ display: "grid", gridTemplateColumns: "80px minmax(0, 1fr) minmax(0, 1fr)", gap: "12px", fontSize: "13px", padding: "8px 0", borderTop: "1px solid #F0F2F5" }}>
                  <b>{r.s}</b>
                  <span>{r.a}</span>
                  <span>{r.b}</span>
                </div>
              </Fragment>
            ))}
          </section>
        </>) : null}
        {v.forked ? (<>
          <section style={{ background: "#FFF7E0", border: "1px solid #F5E1A4", borderRadius: "16px", padding: "14px 18px", display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
            <img src="/v2/char_male.png" alt="이도윤 학우 캐릭터" style={{ width: "24px", height: "46px", objectFit: "contain" }} />
            <span style={{ flex: "1", fontSize: "14px" }}>
              <b>이도윤 학우</b> 로드맵에서 가져옴 · 5과목 중 4과목 유지
            </span>
            <Go href="/v2/home/senior" style={{ fontSize: "13px", fontWeight: "700", color: "#92400E" }}>원본 보기</Go>
          </section>
        </>) : null}
        {v.isFuture ? (<>
          <section style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "20px", padding: "22px 24px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
              <h2 style={{ margin: "0", fontSize: "20px", fontWeight: "700" }}>졸업 후 5년</h2>
              <span style={{ fontSize: "13px", color: "#6B7280" }}>{v.live ? v.years5 : "2029~2033"}</span>
              <span style={{ flex: "1" }}></span>
              <button disabled={v.live} onClick={v.runAi5} style={{ border: "none", background: v.live ? "#F3F4F6" : "#00164F", color: v.live ? "#6B7280" : "#FFFFFF", fontSize: "13px", fontWeight: "700", padding: "9px 14px", borderRadius: "10px" }}>{v.ai5Label}</button>
            </div>
            {v.ai5On ? (<>
              <div style={{ border: "1px solid #C9D6EA", background: "#F4F8FE", borderRadius: "14px", padding: "14px 16px", display: "flex", flexDirection: "column", gap: "8px" }}>
                <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
                  <span style={{ background: "#00164F", color: "#FFFFFF", fontSize: "11px", fontWeight: "700", padding: "3px 8px", borderRadius: "10px" }}>AI 추천</span>
                  <span style={{ fontSize: "12px", color: "#4B5563" }}>백엔드 개발자 · 같은 트랙 졸업 학우 12명 경로 · 로드맵 3-2 클라우드 컴퓨팅</span>
                </div>
                {(v.ai5 ?? []).map((a: any, i_a: number) => (
                  <Fragment key={i_a}>
                    <div style={{ display: "grid", gridTemplateColumns: "60px minmax(0, 1fr) auto", gap: "10px", fontSize: "13px", alignItems: "baseline" }}>
                      <b style={{ color: "#003C8F" }}>{a.y}</b>
                      <span>{a.t}</span>
                      <span style={{ fontSize: "12px", color: "#6B7280" }}>{a.why}</span>
                    </div>
                  </Fragment>
                ))}
                <button onClick={v.applyAi5} style={{ alignSelf: "flex-start", border: "1px solid #003C8F", background: "#FFFFFF", color: "#003C8F", fontSize: "12px", fontWeight: "700", padding: "8px 12px", borderRadius: "10px" }}>{v.apply5Label}</button>
              </div>
            </>) : null}
            {(v.years ?? []).map((y: any, i_y: number) => (
              <Fragment key={i_y}>
                <label style={{ display: "grid", gridTemplateColumns: "90px minmax(0, 1fr)", gap: "12px", alignItems: "center" }}>
                  <b style={{ fontSize: "14px", color: "#003C8F" }}>{y.label}</b>
                  <input disabled={v.busy} maxLength={2000} value={y.v} onChange={y.set} placeholder="계획 쓰기" style={{ border: "1px solid #D9DEE6", borderRadius: "10px", padding: "11px 12px", fontFamily: "inherit", fontSize: "14px" }} />
                </label>
              </Fragment>
            ))}
          </section>
        </>) : null}
        {v.notFuture ? (<>
          <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "flex-start" }}>
            <section style={{ flex: "999 1 620px", minWidth: "0", background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "20px", padding: "22px 24px", display: "flex", flexDirection: "column", gap: "14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <h2 style={{ margin: "0", fontSize: "20px", fontWeight: "700" }}>{v.semName}</h2>
                <span style={{ fontSize: "13px", color: "#6B7280" }}>{v.semTerm}</span>
                <span style={{ flex: "1" }}></span>
                <span style={{ fontSize: "14px", fontWeight: "700", color: v.meterColor }}>{v.credits} / 21학점</span>
              </div>
              <div style={{ height: "8px", background: "#EEF1F5", borderRadius: "4px", overflow: "hidden" }}>
                <div style={{ height: "8px", width: v.meterPct, background: v.meterColor }}></div>
              </div>
              {v.isEmpty ? (<>
                <div style={{ border: "2px dashed #D6DEEA", borderRadius: "14px", padding: "36px", textAlign: "center", fontSize: "14px", color: "#6B7280" }}>비어 있음 · 오른쪽에서 담기</div>
              </>) : null}
              {(v.plan ?? []).map((p: any, i_p: number) => (
                <Fragment key={i_p}>
                  <div draggable={!!p.drag && p.editable} onDragStart={p.drag ? (e) => {e.dataTransfer.setData("text/plain",p.name);p.drag();} : undefined} onDragOver={p.drop ? (e) => e.preventDefault() : undefined} onDrop={p.drop ? (e) => {e.preventDefault();p.drop();} : undefined} style={{ display: "flex", alignItems: "center", gap: "14px", minHeight: "72px", border: "1px solid #E5E9F0", borderRadius: "14px", padding: "0 16px", background: "#FFFFFF" }}>
                    <svg width="14" height="22" viewBox="0 0 14 22" aria-hidden="true">
                      <g fill="#B8C2D0">
                        <circle cx="4" cy="4" r="2" />
                        <circle cx="10" cy="4" r="2" />
                        <circle cx="4" cy="11" r="2" />
                        <circle cx="10" cy="11" r="2" />
                        <circle cx="4" cy="18" r="2" />
                        <circle cx="10" cy="18" r="2" />
                      </g>
                    </svg>
                    <span style={{ fontSize: "11px", fontWeight: "700", padding: "4px 8px", borderRadius: "8px", background: p.bg, color: p.fg }}>{p.kind}</span>
                    <span style={{ flex: "1", display: "flex", flexDirection: "column", gap: "2px" }}>
                      <span style={{ fontSize: "16px", fontWeight: "700" }}>{p.name}</span>
                      <span style={{ fontSize: "12px", color: "#6B7280" }}>{p.note}</span>
                    </span>
                    <span style={{ fontSize: "13px", color: "#4B5563" }}>{p.credit}</span>
                    {p.editable ? (<>
                      <button onClick={p.remove} aria-label="빼기" style={{ width: "36px", height: "36px", borderRadius: "18px", border: "1px solid #E5E9F0", background: "#FFFFFF", color: "#6B7280", fontSize: "18px", lineHeight: "1" }}>×</button>
                    </>) : null}
                    {p.done ? (<>
                      <span style={{ fontSize: "12px", fontWeight: "700", padding: "5px 10px", borderRadius: "10px", background: "#E3F4EE", color: "#0F7B6C" }}>{p.grade}</span>
                    </>) : null}
                  </div>
                </Fragment>
              ))}
            </section>
            <aside style={{ flex: "1 1 360px", background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "20px", padding: "20px", display: "flex", flexDirection: "column", gap: "12px", position: "sticky", top: "84px", maxHeight: "calc(100vh - 170px)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <h2 style={{ margin: "0", fontSize: "18px", fontWeight: "700" }}>담을 과목</h2>
                <span style={{ flex: "1" }}></span>
                {v.live && v.busy && <span style={{ fontSize: "12px", color: "#6B7280", display: "flex", alignItems: "center", gap: "6px" }}><span className="v2-spin v2-spinner" />저장 중</span>}
              </div>
              {v.live && !v.sysFilter && <form onSubmit={e => { e.preventDefault(); v.searchNow(); }} style={{ display: "flex", gap: "8px" }}>
                <input aria-label="담을 항목 검색" value={v.query} onChange={v.setQuery} placeholder={v.courseFilter ? "과목명 검색" : v.filter === "cert" ? "자격증 검색" : "비교과 검색"} style={{ ...ui.input, flex: "1" }} />
                <button type="submit" style={ui.outline}>검색</button>
              </form>}
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                {(v.filters ?? []).map((f: any, i_f: number) => (
                  <Fragment key={i_f}>
                    <button onClick={f.go} style={{ border: "none", fontSize: "12px", fontWeight: "700", padding: "6px 11px", borderRadius: "14px", background: f.bg, color: f.fg }}>{f.label}</button>
                  </Fragment>
                ))}
              </div>
              {v.live && v.sysFilter && <form onSubmit={e => { e.preventDefault(); v.addActivity(); }} style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <select aria-label="활동 종류" value={v.activityType} onChange={v.setActivityType} style={ui.input}><option value="ACADEMIC_SYSTEM">학사제도</option><option value="OUTSIDE">교외활동</option><option value="EXTRACURRICULAR">비교과</option><option value="EMPTY">빈칸</option></select>
                <input aria-label="활동 이름" maxLength={255} value={v.activityName} onChange={v.setActivityName} placeholder="직접 쓰기" style={{ ...ui.input, flex: "1 1 120px" }} />
                <button type="submit" disabled={v.busy || !v.activityName.trim()} style={ui.outline}>추가</button>
              </form>}
              {v.live && v.searching && <div role="status" style={ui.notice}>불러오는 중</div>}
              {v.live && v.searchError && <div role="alert" style={ui.error}>{v.searchError}</div>}
              {v.pastSem ? (<>
                <div style={{ fontSize: "13px", color: "#6B7280", background: "#F7F8FA", borderRadius: "10px", padding: "10px 12px" }}>{v.pastNote}</div>
              </>) : null}
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", overflowY: "auto", minHeight: "120px", flex: "1 1 auto", paddingRight: "2px" }}>
              {(v.pick ?? []).map((c: any, i_c: number) => (
                <Fragment key={i_c}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", border: "1px solid #E5E9F0", borderRadius: "12px", padding: "10px 12px" }}>
                    <span style={{ flex: "1", display: "flex", flexDirection: "column", gap: "2px" }}>
                      <span style={{ fontSize: "14px", fontWeight: "700" }}>{c.name}</span>
                      <span style={{ fontSize: "12px", color: /재수강/.test(c.note ?? "") ? "#B45309" : "#6B7280" }}>{c.kind} · {c.note}</span>
                    </span>
                    <button disabled={c.disabled} onClick={c.add} style={{ border: "none", borderRadius: "10px", padding: "9px 12px", fontSize: "13px", fontWeight: "700", background: c.btnBg, color: c.btnFg }}>{c.btn}</button>
                  </div>
                </Fragment>
              ))}
              {v.live && !v.searching && !v.searchError && v.pick.length === 0 && <div style={ui.notice}>담을 항목 없음</div>}
              </div>
              {v.live && v.courseFilter && v.filter !== "suggested" && (v.page > 0 || v.results.length >= 50) && <div style={{ display: "flex", gap: "12px", alignItems: "center", justifyContent: "center", fontSize: "13px", color: "#4B5563" }}><button disabled={v.page === 0 || v.searching} onClick={v.prevPage} style={ui.ghost}>이전</button>{v.page + 1} 페이지<button disabled={v.searching || v.results.length < 50} onClick={v.nextPage} style={ui.ghost}>다음</button></div>}
            </aside>
          </div>
        </>) : null}
        {v.live && v.hasDetail && <GePanel status={v.ge} plan error={v.geError} />}
        {v.live && v.hasDetail && (v.checkError || v.checkTotal > 0) && <section style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "16px 18px", display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <b style={{ fontSize: "15px" }}>로드맵 검사</b>
            <span style={{ flex: "1" }}></span>
            {v.checkTotal > 5 && <button onClick={v.toggleChecks} style={ui.ghost}>{v.allChecks ? "접기" : `${v.checkTotal}개 모두 보기`}</button>}
          </div>
          {v.checkError && <div role="alert" style={ui.error}>{v.checkError}</div>}
          {v.checkItems.map((c: any, i: number) => <div key={i} style={{ display: "flex", gap: "10px", alignItems: "center", fontSize: "13px", padding: "6px 0", borderTop: "1px solid #F0F2F5" }}><span style={{ fontSize: "11px", fontWeight: "700", padding: "3px 8px", borderRadius: "8px", background: c.bg, color: c.fg, flexShrink: "0" }}>{c.l}</span>{c.m}</div>)}
        </section>}
      <SourceNote k="roadmap" />
      </main>
      <div style={{ position: "sticky", bottom: "0", background: "#00164F", color: "#FFFFFF" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", padding: "14px 24px", display: "flex", gap: "28px", alignItems: "center", flexWrap: "wrap", fontSize: "14px" }}>
          {v.live ? <><span>졸업학점 <b>{v.earned ?? "—"} → {v.grad ?? "—"}</b> / {v.required ?? "—"}</span>{(v.lefts ?? []).map((l: any) => <span key={l.t}>{l.t} 전필 남음 <b>{l.n}</b></span>)}</> : <><span>졸업학점
            <b>63 → {v.grad}</b> / 130
          </span>
          <span>웹공학 전필 남음 
            <b>{v.webLeft}</b>
          </span>
          <span>빅데이터 전필 남음 
            <b>{v.bigLeft}</b>
          </span>
</>}
          <span style={{ flex: "1" }}></span>
          <span style={{ background: v.checkBg, color: "#00164F", fontWeight: "700", padding: "6px 12px", borderRadius: "12px" }}>{v.check}</span>
          <button disabled={v.live && (v.busy || !v.dirty)} onClick={v.saveIt} style={{ border: "none", background: "#FFFFFF", color: "#00164F", fontWeight: "700", padding: "7px 14px", borderRadius: "10px" }}>{v.saveLabel}</button>
        </div>
      </div>
    </div>
  );
}
