/* eslint-disable @typescript-eslint/no-explicit-any */
import SourceNote from "../SourceNote";
import { Fragment } from "react";
import { useLogic } from "../runtime";
import V2Header from "../V2Header";
import { liveMock } from "../ui";
import { Go } from "../Go";
import PortfolioLogic from "./Portfolio.logic";
import PortfolioLiveLogic from "./Portfolio.live";
import { liveApi } from "../../pages/auth/authApi";
import { ui } from "../ui";

export default function PortfolioPage() {
  const v: any = useLogic(liveApi ? PortfolioLiveLogic : PortfolioLogic);
  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#F5F7FA", minHeight: "100vh" }}>
      <div className="no-print"><V2Header mock={liveMock()} variant="user" active="포트폴리오" /></div>
      <main style={{ maxWidth: "1240px", margin: "0 auto", padding: "28px 24px 64px", display: "flex", flexDirection: "column", gap: "18px" }}>
        <div className="no-print" style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <h1 style={{ margin: "0", fontSize: "26px", fontWeight: "900" }}>포트폴리오</h1>
          <div style={{ display: "flex", gap: "6px" }}>
            {(v.modes ?? []).map((c: any, i_c: number) => (
              <Fragment key={i_c}>
                <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
              </Fragment>
            ))}
          </div>
          <span style={{ flex: "1" }}></span>
          <button disabled={v.copyOff} onClick={v.copyLink} style={{ border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#003C8F", fontSize: "14px", fontWeight: "700", padding: "10px 16px", borderRadius: "10px" }}>{v.copyLabel}</button>
          <button onClick={v.savePdf} style={{ border: "none", background: "#003C8F", color: "#FFFFFF", fontSize: "14px", fontWeight: "700", padding: "10px 16px", borderRadius: "10px" }}>{v.pdfLabel}</button>
        </div>
        {v.loading && <div role="status" className="no-print" style={ui.empty}>내 기록을 불러오는 중</div>}
        {(v.errors ?? []).map((e: string) => <div key={e} role="alert" className="no-print" style={ui.error}>{e} <button onClick={v.reload} style={ui.outline}>다시 불러오기</button></div>)}
        {v.needProfile && <div className="no-print" style={ui.notice}>학적 정보를 입력하면 학과·트랙·졸업학점이 채워져요. <Go href="/v2/start" style={{ color: "#003C8F", fontWeight: "700" }}>학적 정보 입력</Go></div>}
        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "flex-start" }}>
          <aside className="no-print" style={{ flex: "1 1 320px", background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "18px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <b style={{ fontSize: "15px" }}>로드맵에서 가져오기</b>
              <span style={{ fontSize: "12px", color: "#6B7280" }}>{v.pickedCount}개 선택</span>
            </div>
            <div style={{ border: "1px solid #C9D6EA", background: "#F4F8FE", borderRadius: "14px", padding: "12px", display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <span style={{ background: "#00164F", color: "#FFFFFF", fontSize: "11px", fontWeight: "700", padding: "3px 8px", borderRadius: "10px" }}>{v.aiBadge}</span>
                <span style={{ fontSize: "12px", color: "#4B5563" }}>지원 직무</span>
              </div>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                {(v.targets ?? []).map((c: any, i_c: number) => (
                  <Fragment key={i_c}>
                    <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
                  </Fragment>
                ))}
              </div>
              <button onClick={v.runAi} style={{ border: "none", background: "#003C8F", color: "#FFFFFF", fontSize: "13px", fontWeight: "700", padding: "9px", borderRadius: "10px" }}>{v.aiLabel}</button>
              {v.aiOn ? (<>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  {(v.aiList ?? []).map((a: any, i_a: number) => (
                    <Fragment key={i_a}>
                      <div style={{ display: "grid", gridTemplateColumns: "34px minmax(0, 1fr) auto", gap: "6px", fontSize: "12px", alignItems: "baseline" }}>
                        <b style={{ color: a.fg }}>{a.verb}</b>
                        <span style={{ color: "#111827" }}>{a.title}</span>
                        <span style={{ color: "#6B7280" }}>{a.why}</span>
                      </div>
                    </Fragment>
                  ))}
                  <button onClick={v.applyAi} style={{ marginTop: "6px", border: "1px solid #003C8F", background: "#FFFFFF", color: "#003C8F", fontSize: "12px", fontWeight: "700", padding: "8px", borderRadius: "10px" }}>{v.applyLabel}</button>
                </div>
              </>) : null}
            </div>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              <button onClick={v.toggleGrade} style={{ border: "1px solid #E5E9F0", background: v.gBg, color: v.gFg, fontSize: "12px", fontWeight: "700", padding: "7px 11px", borderRadius: "12px" }}>{v.gLabel}</button>
            </div>
            {v.noItems && <span style={ui.notice}>아직 가져올 기록이 없어요. 이수 입력이나 글쓰기에서 기록을 남겨 주세요.</span>}
            {(v.groups ?? []).map((g: any, i_g: number) => (
              <Fragment key={i_g}>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <span style={{ fontSize: "12px", fontWeight: "700", color: "#6B7280" }}>{g.name}</span>
                  {(g.items ?? []).map((it: any, i_it: number) => (
                    <Fragment key={i_it}>
                      <button onClick={it.toggle} style={{ display: "flex", alignItems: "center", gap: "10px", textAlign: "left", border: "1px solid #E5E9F0", borderRadius: "10px", padding: "8px 10px", background: it.bg }}>
                        <span style={{ width: "18px", height: "18px", borderRadius: "5px", border: it.box, background: it.fill, color: "#FFFFFF", fontSize: "12px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: "0" }}>{it.mark}</span>
                        <span style={{ flex: "1", fontSize: "13px", fontWeight: "500" }}>{it.title}</span>
                        <span style={{ fontSize: "11px", fontWeight: "700", color: it.tagFg }}>{it.tag}</span>
                      </button>
                    </Fragment>
                  ))}
                </div>
              </Fragment>
            ))}
          </aside>
          <section style={{ flex: "999 1 640px", minWidth: "0" }}>
            {v.isWeb ? (<>
              <div style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", overflow: "hidden" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 18px", background: "#F7F8FA", borderBottom: "1px solid #E5E9F0", fontSize: "12px", color: "#4B5563" }}>
                  <span style={{ width: "10px", height: "10px", borderRadius: "5px", background: "#D1D5DB" }}></span>
                  <span>{v.address}</span>
                  <span style={{ flex: "1" }}></span>
                  <span style={{ fontWeight: "700", color: "#003C8F" }}>{v.verified}</span>
                </div>
                <div style={{ padding: "40px 48px", display: "flex", flexDirection: "column", gap: "32px" }}>
                  <header style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <span style={{ fontSize: "13px", fontWeight: "700", color: "#2C82C9", letterSpacing: "1px" }}>{v.role}</span>
                    <h2 style={{ margin: "0", fontSize: "34px", fontWeight: "900" }}>{v.name}</h2>
                    <p style={{ margin: "0", fontSize: "17px", color: "#374151", lineHeight: "1.6" }}>{v.intro}</p>
                    {(v.aiStrengths ?? []).length > 0 && <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "14px", color: "#374151", lineHeight: "1.7" }}>{v.aiStrengths.map((t: string, i: number) => <li key={i}>{t}</li>)}</ul>}
                    {v.aiWrite && <div className="no-print" style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                      <button onClick={v.aiWrite} disabled={v.aiBusy} style={{ border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#003C8F", fontSize: "12px", fontWeight: "700", padding: "6px 12px", borderRadius: "10px" }}>{v.aiBusy ? "작성 중" : "AI 소개글"}</button>
                      {v.aiClear && <button onClick={v.aiClear} style={{ border: "1px solid #E5E9F0", background: "#FFFFFF", color: "#4B5563", fontSize: "12px", fontWeight: "700", padding: "6px 12px", borderRadius: "10px" }}>기본 소개로</button>}
                      {v.aiError && <span role="alert" style={{ fontSize: "12px", color: "#B91C1C" }}>{v.aiError}</span>}
                    </div>}
                    <div style={{ display: "flex", gap: "14px", fontSize: "13px", color: "#003C8F", fontWeight: "700" }}>
                      {(v.links ?? []).map((l: string) => <span key={l}>{l}</span>)}
                    </div>
                  </header>
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <b style={{ fontSize: "13px", color: "#6B7280", letterSpacing: "1px" }}>SKILLS</b>
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                      {(v.skills ?? []).map((k: any, i_k: number) => (
                        <Fragment key={i_k}>
                          <span style={{ fontSize: "13px", padding: "6px 12px", borderRadius: "14px", background: "#F3F4F6", color: "#111827" }}>{k}</span>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                  {v.hasProj ? (<>
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      <b style={{ fontSize: "13px", color: "#6B7280", letterSpacing: "1px" }}>PROJECTS</b>
                      {(v.projects ?? []).map((p: any, i_p: number) => (
                        <Fragment key={i_p}>
                          <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", border: "1px solid #E5E9F0", borderRadius: "14px", padding: "18px" }}>
                            <div style={{ flex: "1 1 220px", height: "150px", borderRadius: "10px", background: "#E9EEF5", border: "1px solid #D6DEEA", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", color: "#6B7280" }}>화면 캡처</div>
                            <div style={{ flex: "2 1 300px", display: "flex", flexDirection: "column", gap: "8px" }}>
                              <b style={{ fontSize: "18px" }}>{p.title}</b>
                              <span style={{ fontSize: "13px", color: "#4B5563" }}>{p.meta}</span>
                              {(p.lines ?? []).map((l: any, i_l: number) => (
                                <Fragment key={i_l}>
                                  <span style={{ fontSize: "14px", lineHeight: "1.6" }}>
                                    <b style={{ color: "#003C8F" }}>{l.k}</b> {l.v}
                                  </span>
                                </Fragment>
                              ))}
                            </div>
                          </div>
                        </Fragment>
                      ))}
                    </div>
                  </>) : null}
                  {v.hasCourse ? (<>
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <b style={{ fontSize: "13px", color: "#6B7280", letterSpacing: "1px", marginBottom: "6px" }}>COURSEWORK</b>
                      {(v.courses ?? []).map((c: any, i_c: number) => (
                        <Fragment key={i_c}>
                          <div style={{ display: "grid", gridTemplateColumns: "170px minmax(0, 1fr) 60px", gap: "12px", padding: "9px 0", borderTop: "1px solid #F0F2F5", fontSize: "14px" }}>
                            <b>{c.title}</b>
                            <span style={{ color: "#374151" }}>{c.learn}</span>
                            <span style={{ textAlign: "right", fontWeight: "700", color: "#003C8F" }}>{c.gradeShown}</span>
                          </div>
                        </Fragment>
                      ))}
                    </div>
                  </>) : null}
                  {v.hasExp ? (<>
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <b style={{ fontSize: "13px", color: "#6B7280", letterSpacing: "1px", marginBottom: "6px" }}>ACTIVITIES · CERTIFICATES</b>
                      {(v.exps ?? []).map((e: any, i_e: number) => (
                        <Fragment key={i_e}>
                          <div style={{ display: "grid", gridTemplateColumns: "90px minmax(0, 1fr) auto", gap: "12px", padding: "9px 0", borderTop: "1px solid #F0F2F5", fontSize: "14px" }}>
                            <span style={{ color: "#6B7280" }}>{e.date}</span>
                            <span>
                              <b>{e.title}</b> · {e.desc}
                            </span>
                            <span style={{ fontSize: "12px", color: "#4B5563" }}>{e.tag}</span>
                          </div>
                        </Fragment>
                      ))}
                    </div>
                  </>) : null}
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <b style={{ fontSize: "13px", color: "#6B7280", letterSpacing: "1px" }}>EDUCATION</b>
                    <span style={{ fontSize: "14px" }}>
                      <b>{v.school}</b> · {v.schoolMeta}
                    </span>
                    <span style={{ fontSize: "13px", color: "#4B5563" }}>{v.schoolSub}</span>
                  </div>
                </div>
              </div>
            </>) : null}
            {v.isConsult ? (<>
              <div style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "36px 44px", display: "flex", flexDirection: "column", gap: "22px" }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: "12px", borderBottom: "2px solid #111827", paddingBottom: "12px" }}>
                  <h2 style={{ margin: "0", fontSize: "24px", fontWeight: "900" }}>진로 상담 기록지</h2>
                  <span style={{ flex: "1" }}></span>
                  <span style={{ fontSize: "13px", color: "#4B5563" }}>{v.sheetTerm}</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", border: "1px solid #D1D5DB", fontSize: "14px" }}>
                  <span style={{ padding: "8px 10px", background: "#F3F4F6", fontWeight: "700" }}>이름</span>
                  <span style={{ padding: "8px 10px" }}>{v.name}</span>
                  <span style={{ padding: "8px 10px", background: "#F3F4F6", fontWeight: "700" }}>학번</span>
                  <span style={{ padding: "8px 10px" }}>{v.sid}</span>
                  <span style={{ padding: "8px 10px", background: "#F3F4F6", fontWeight: "700", borderTop: "1px solid #D1D5DB" }}>트랙</span>
                  <span style={{ padding: "8px 10px", borderTop: "1px solid #D1D5DB" }}>{v.tracks}</span>
                  <span style={{ padding: "8px 10px", background: "#F3F4F6", fontWeight: "700", borderTop: "1px solid #D1D5DB" }}>희망 진로</span>
                  <span style={{ padding: "8px 10px", borderTop: "1px solid #D1D5DB" }}>{v.career}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <b style={{ fontSize: "15px" }}>1. 지금 위치</b>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", border: "1px solid #D1D5DB", fontSize: "14px" }}>
                    {(v.status ?? []).map((s: any, i_s: number) => (
                      <Fragment key={i_s}>
                        <span style={{ padding: "8px 10px", borderBottom: "1px solid #E5E7EB", display: "flex", justifyContent: "space-between" }}>
                          <span style={{ color: "#4B5563" }}>{s.k}</span>
                          <b>{s.v}</b>
                        </span>
                      </Fragment>
                    ))}
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <b style={{ fontSize: "15px" }}>2. 부족한 것</b>
                  {(v.gaps ?? []).map((g: any, i_g: number) => (
                    <Fragment key={i_g}>
                      <span style={{ fontSize: "14px" }}>· {g}</span>
                    </Fragment>
                  ))}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <b style={{ fontSize: "15px" }}>3. 남은 학기 계획</b>
                  {(v.plan ?? []).map((p: any, i_p: number) => (
                    <Fragment key={i_p}>
                      <span style={{ fontSize: "14px" }}>
                        <b style={{ display: "inline-block", width: "72px" }}>{p.s}</b>{p.v}
                      </span>
                    </Fragment>
                  ))}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <b style={{ fontSize: "15px" }}>4. 지금까지 한 것</b>
                  {(v.done ?? []).map((d: any, i_d: number) => (
                    <Fragment key={i_d}>
                      <span style={{ fontSize: "14px" }}>· {d}</span>
                    </Fragment>
                  ))}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <b style={{ fontSize: "15px" }}>5. 상담 때 물어볼 것</b>
                  {(v.asks ?? []).map((a: any, i_a: number) => (
                    <Fragment key={i_a}>
                      <button onClick={a.toggle} style={{ display: "flex", gap: "8px", alignItems: "center", border: "none", background: "none", textAlign: "left", fontSize: "14px", padding: "2px 0" }}>
                        <span style={{ width: "16px", height: "16px", border: "1px solid #6B7280", borderRadius: "3px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px" }}>{a.mark}</span>{a.t}
                      </button>
                    </Fragment>
                  ))}
                </div>
              </div>
            </>) : null}
          </section>
        </div>
      <SourceNote k="portfolio" />
      </main>
    </div>
  );
}
