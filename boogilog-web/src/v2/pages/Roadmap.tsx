/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from "react";
import { useLogic } from "../runtime";
import V2Header from "../V2Header";
import { Go } from "../Go";
import RoadmapLogic from "./Roadmap.logic";
import RoadmapLiveLogic from "./Roadmap.live";
import { liveApi } from "../../pages/auth/authApi";

export default function RoadmapPage() {
  const v: any = useLogic(liveApi ? RoadmapLiveLogic : RoadmapLogic);
  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#F5F7FA", minHeight: "100vh" }}>
      <V2Header variant="user" active="로드맵" />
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
        {v.live && <><div role="status">{v.loading ? "로드맵을 불러오는 중…" : v.busy ? "저장 중…" : ""}</div>{v.error && <p role="alert" style={{color:"#B91C1C"}}>{v.error} <button onClick={v.reload}>다시 불러오기</button></p>}{v.capstone && <p role="alert">{v.capstone}</p>}{v.summaryError && <p role="alert">학업 현황: {v.summaryError}</p>}{v.creating && <section style={{background:"#FFFFFF",padding:18,borderRadius:16,display:"flex",gap:12,flexWrap:"wrap",alignItems:"center"}}><input aria-label="로드맵 이름" value={v.title} onChange={v.setTitle} maxLength={120}/><select aria-label="생성 방식" value={v.mode} onChange={v.setMode}><option value="RECOMMENDED">추천 로드맵</option><option value="EMPTY">빈 로드맵</option></select><label>목표 학점 <input type="number" min={3} max={24} value={v.goal} onChange={v.setGoal} style={{width:65}}/></label><button disabled={v.busy||v.loading} onClick={v.create}>만들기</button><Go href="/v2/start">학적 정보 설정</Go></section>}{v.hasDetail && <div style={{display:"flex",gap:12}}><button disabled={v.busy||v.dirty} onClick={v.rename}>이름 변경</button><button disabled={v.busy||v.dirty} onClick={v.primary}>대표로 설정</button><button disabled={v.busy||v.dirty} onClick={v.deleteRm}>로드맵 삭제</button></div>}</>}<section aria-label="학기 선택" style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "16px", display: "grid", gridTemplateColumns: "repeat(9, minmax(0, 1fr))", gap: "8px" }}>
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
            <img src="/v2/char_male.png" alt="이도윤 선배 캐릭터" style={{ width: "24px", height: "46px", objectFit: "contain" }} />
            <span style={{ flex: "1", fontSize: "14px" }}>
              <b>이도윤 선배</b> 로드맵에서 가져옴 · 5과목 중 4과목 유지
            </span>
            <Go href="/v2/home/senior" style={{ fontSize: "13px", fontWeight: "700", color: "#92400E" }}>원본 보기</Go>
          </section>
        </>) : null}
        {v.isFuture ? (<>
          <section style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "20px", padding: "22px 24px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
              <h2 style={{ margin: "0", fontSize: "20px", fontWeight: "700" }}>졸업 후 5년</h2>
              {!v.live && <span style={{ fontSize: "13px", color: "#6B7280" }}>2029~2033</span>}
              <span style={{ flex: "1" }}></span>
              <button disabled={v.live} onClick={v.runAi5} style={{ border: "none", background: "#00164F", color: "#FFFFFF", fontSize: "13px", fontWeight: "700", padding: "9px 14px", borderRadius: "10px" }}>{v.ai5Label}</button>
            </div>
            {v.ai5On ? (<>
              <div style={{ border: "1px solid #C9D6EA", background: "#F4F8FE", borderRadius: "14px", padding: "14px 16px", display: "flex", flexDirection: "column", gap: "8px" }}>
                <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
                  <span style={{ background: "#00164F", color: "#FFFFFF", fontSize: "11px", fontWeight: "700", padding: "3px 8px", borderRadius: "10px" }}>AI 추천</span>
                  <span style={{ fontSize: "12px", color: "#4B5563" }}>백엔드 개발자 · 같은 트랙 졸업 선배 12명 경로 · 로드맵 3-2 클라우드 컴퓨팅</span>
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
              {v.live && <form onSubmit={e=>{e.preventDefault();v.addActivity();}} style={{display:"flex",gap:8,flexWrap:"wrap"}}><select aria-label="활동 종류" value={v.activityType} onChange={v.setActivityType}><option value="EXTRACURRICULAR">비교과</option><option value="ACADEMIC_SYSTEM">학사제도</option><option value="OUTSIDE">교외활동</option><option value="EMPTY">빈칸</option></select><input aria-label="활동명" maxLength={255} value={v.activityName} onChange={v.setActivityName} placeholder="활동 이름"/><button type="submit" disabled={v.busy||!v.activityName.trim()}>추가</button></form>}{v.isEmpty ? (<>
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
            <aside style={{ flex: "1 1 360px", background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "20px", padding: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
              <h2 style={{ margin: "0", fontSize: "18px", fontWeight: "700" }}>담을 과목</h2>{v.live && <><form onSubmit={e=>{e.preventDefault();v.searchNow();}} style={{display:"flex",gap:8}}><input aria-label="과목 검색" value={v.query} onChange={v.setQuery} placeholder="과목명 검색" style={{minWidth:0,flex:1,border:"1px solid #D9DEE6",padding:8,borderRadius:8}}/><button type="submit">검색</button></form>{v.searching && <span>조회 중…</span>}{v.searchError && <p role="alert">{v.searchError}</p>}{v.filter!=="suggested" && <div style={{display:"flex",gap:10}}><button disabled={v.page===0||v.searching} onClick={v.prevPage}>이전</button><span>{v.page+1} 페이지</span><button disabled={v.searching||v.results.length<50} onClick={v.nextPage}>다음</button></div>}</>}
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                {(v.filters ?? []).map((f: any, i_f: number) => (
                  <Fragment key={i_f}>
                    <button onClick={f.go} style={{ border: "none", fontSize: "12px", fontWeight: "700", padding: "6px 11px", borderRadius: "14px", background: f.bg, color: f.fg }}>{f.label}</button>
                  </Fragment>
                ))}
              </div>
              {v.pastSem ? (<>
                <div style={{ fontSize: "13px", color: "#6B7280", background: "#F7F8FA", borderRadius: "10px", padding: "10px 12px" }}>{v.pastNote}</div>
              </>) : null}
              {(v.pick ?? []).map((c: any, i_c: number) => (
                <Fragment key={i_c}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", border: "1px solid #E5E9F0", borderRadius: "12px", padding: "10px 12px" }}>
                    <span style={{ flex: "1", display: "flex", flexDirection: "column", gap: "2px" }}>
                      <span style={{ fontSize: "14px", fontWeight: "700" }}>{c.name}</span>
                      <span style={{ fontSize: "12px", color: "#6B7280" }}>{c.kind} · {c.note}</span>
                    </span>
                    <button disabled={c.disabled} onClick={c.add} style={{ border: "none", borderRadius: "10px", padding: "9px 12px", fontSize: "13px", fontWeight: "700", background: c.btnBg, color: c.btnFg }}>{c.btn}</button>
                  </div>
                </Fragment>
              ))}
            </aside>
          </div>
        </>) : null}
        {v.live && v.hasDetail && <section style={{background:"#FFFFFF",padding:18,borderRadius:16}}><h2>로드맵 검사</h2>{v.checkError ? <p role="alert">{v.checkError}</p> : (v.checkItems ?? []).map((item:any,i:number)=><p key={i}>{item.severity ?? item.level} {item.message ?? JSON.stringify(item)}</p>)}</section>}
      </main>
      <div style={{ position: "sticky", bottom: "0", background: "#00164F", color: "#FFFFFF" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", padding: "14px 24px", display: "flex", gap: "28px", alignItems: "center", flexWrap: "wrap", fontSize: "14px" }}>
          {v.live ? <><span>졸업학점 <b>{v.earned ?? "—"} → {v.grad ?? "—"}</b> / {v.required ?? "—"}</span><span>전공필수 미이수 <b>{v.missing ?? "—"}</b></span></> : <><span>졸업학점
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
