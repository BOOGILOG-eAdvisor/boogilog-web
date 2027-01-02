/* eslint-disable @typescript-eslint/no-explicit-any */
import SourceNote from "../SourceNote";
import { Fragment } from "react";
import { useLogic } from "../runtime";
import { useMyAvatar } from "../myAvatar";
import { useEffect, useState } from "react";
import { fetchEnrollment } from "../api/v2Api";
import { getAuthToken, liveApi } from "../../pages/auth/authApi";
import V2Header from "../V2Header";
import { Go } from "../Go";
import MainLogic from "./Main.logic";

export default function MainPage() {
  const v: any = useLogic(MainLogic);
  const av = useMyAvatar();
  const [enroll, setEnroll] = useState<string | null>(null);
  useEffect(() => { if (liveApi && getAuthToken()) void fetchEnrollment().then(e => setEnroll(e?.status ?? null)); }, []);
  if (v.apiLoading || v.apiError) return (
    <>
      <V2Header mock={false} />
      <main style={{ padding: 24 }} role={v.apiError ? "alert" : "status"}>{v.apiError || "불러오는 중…"}</main>
    </>
  );
  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#F5F7FA", minHeight: "100vh" }}>
      <V2Header mock={v.mockData} offline={v.offline} variant="user" active="" />
      <main style={{ maxWidth: "1240px", margin: "0 auto", padding: "28px 24px 64px", display: "flex", flexDirection: "column", gap: "24px" }}>
        {enroll && enroll !== "ENROLLED" && <div style={{ display: "flex", alignItems: "center", gap: "10px", background: enroll === "LEAVE" ? "#FFF7E0" : "#E3F4EE", borderRadius: "14px", padding: "12px 16px", fontSize: "14px" }}>
          <b>{enroll === "LEAVE" ? "휴학 중" : "졸업"}</b>
          <span style={{ color: "#374151" }}>{enroll === "LEAVE" ? "이번 학기는 수강 중 과목 없이 계산해요 · 복학 학기 로드맵을 미리 세워 두세요" : "졸업 요건 결과와 포트폴리오를 정리해 두세요"}</span>
          <span style={{ flex: "1" }}></span>
          <Go href={enroll === "LEAVE" ? "/v2/roadmap" : "/v2/portfolio"} style={{ fontWeight: 700, color: "#003C8F" }}>{enroll === "LEAVE" ? "로드맵 보기" : "포트폴리오"}</Go>
        </div>}
        <section aria-label="부기 알림" style={{ background: v.slide.bg, borderRadius: "20px", padding: "36px 64px 28px 40px", display: "flex", gap: "24px", alignItems: "center", flexWrap: "wrap", position: "relative" }}>
          {v.rank !== "1 / 1" && <button onClick={v.next} aria-label="다음 추천" style={{ position: "absolute", right: "14px", top: "50%", transform: "translateY(-50%)", width: "40px", height: "40px", borderRadius: "20px", border: "1px solid #C9D6EA", background: "rgba(255,255,255,.9)", color: "#003C8F", fontSize: "22px", fontWeight: "700", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 0 3px 2px" }}>›</button>}
          <div style={{ flex: "999 1 520px", minWidth: "0", display: "flex", flexDirection: "column", gap: "14px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ background: "#00164F", color: "#FFFFFF", fontSize: "12px", fontWeight: "700", padding: "5px 10px", borderRadius: "12px" }}>AI 추천 {v.rank}</span>
              <span style={{ fontSize: "13px", color: "#374151" }}>{v.analyzed}</span>
            </div>
            <h1 style={{ margin: "0", fontSize: "38px", lineHeight: "1.25", fontWeight: "900", color: "#00164F", whiteSpace: "pre-line" }}>{v.slide.title}</h1>
            <p style={{ margin: "0", fontSize: "15px", color: "#374151" }}>{v.slide.why}</p>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "6px" }}>
              {v.slide.cta && <Go href={v.slide.href} style={{ background: "#003C8F", color: "#FFFFFF", fontWeight: "700", fontSize: "15px", padding: "13px 22px", borderRadius: "12px" }}>{v.slide.cta}</Go>}
            </div>
          </div>
          <div style={{ flex: "1 1 260px", display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
            <img src={av.key ? av.char : "/v2/char_female.png"} alt="내 캐릭터" style={{ width: "110px", height: "212px", objectFit: "contain" }} />
            <div style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "14px", padding: "8px 14px", fontSize: "13px", fontWeight: "700", color: "#00164F" }}>{v.slide.dday}</div>
          </div>
          <div style={{ flexBasis: "100%", display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <span style={{ fontSize: "12px", fontWeight: "700", color: "#374151", alignSelf: "center" }}>AI가 본 정보</span>
            {(v.basis ?? []).map((c: any, i_c: number) => (
              <Fragment key={i_c}>
                <span style={{ fontSize: "12px", fontWeight: "500", padding: "6px 11px", borderRadius: "14px", background: "#FFFFFF", color: "#374151", border: "1px solid #E5E9F0" }}>{c}</span>
              </Fragment>
            ))}
          </div>
        </section>
        <section aria-label="바로가기" style={{ background: "#FFFFFF", borderRadius: "20px", border: "1px solid #E5E9F0", padding: "24px 28px", display: "flex", gap: "20px", flexWrap: "wrap", justifyContent: "space-between" }}>
          {(v.groups ?? []).map((g: any, i_g: number) => (
            <Fragment key={i_g}>
              <div style={{ flex: "1 1 300px", display: "flex", flexDirection: "column", gap: "14px" }}>
                <div style={{ fontSize: "13px", fontWeight: "700", color: "#6B7280" }}>{g.name}</div>
                <div style={{ display: "flex", gap: "18px" }}>
                  {(g.items ?? []).map((it: any, i_it: number) => (
                    <Fragment key={i_it}>
                      <Go href={it.href} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", width: "76px" }}>
                        <span style={{ width: "60px", height: "60px", borderRadius: "30px", background: it.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <img src={it.img} alt="" style={{ width: "40px", height: "40px", objectFit: "contain" }} />
                        </span>
                        <span style={{ fontSize: "13px", fontWeight: "500", color: "#111827" }}>{it.label}</span>
                      </Go>
                    </Fragment>
                  ))}
                </div>
              </div>
            </Fragment>
          ))}
        </section>
        <section aria-label="학업 현황" style={{ background: "#FFFFFF", borderRadius: "20px", border: "1px solid #E5E9F0", padding: "22px 28px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "12px" }}>
          {(v.stats ?? []).map((s: any, i_s: number) => (
            <Fragment key={i_s}>
              <Go href="/v2/roadmap" style={{ display: "flex", flexDirection: "column", gap: "6px", padding: "4px 8px", borderLeft: "1px solid #EEF1F5" }}>
                <span title={s.label} style={{ fontSize: "12px", color: "#6B7280", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.label}</span>
                <span title={String(s.value)} style={{ fontSize: s.small ? "17px" : "26px", lineHeight: 1.3, fontWeight: s.small ? 700 : 400, color: s.color, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.value}
                  <span style={{ fontSize: "14px", color: "#6B7280" }}> {s.total}</span>
                </span>
                <span style={{ height: "6px", background: "#EEF1F5", borderRadius: "3px", overflow: "hidden" }}>
                  <span style={{ display: "block", height: "6px", width: s.pct, background: s.color }}></span>
                </span>
              </Go>
            </Fragment>
          ))}
        </section>
        <div style={{ display: "flex", gap: "24px", flexWrap: "wrap", alignItems: "flex-start" }}>
          <div style={{ flex: "999 1 600px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
            {v.live && <section aria-label="AI 추천" style={{ background: "#FFFFFF", borderRadius: "20px", border: "1px solid #E5E9F0", padding: "24px 28px", display: "flex", flexDirection: "column", gap: "14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <h2 style={{ margin: "0", fontSize: "18px", fontWeight: "700" }}>AI 추천</h2>
                {v.ai && <span style={{ fontSize: "11px", fontWeight: "700", padding: "3px 8px", borderRadius: "8px", background: v.ai.source === "AI" ? "#EEF3FB" : "#F3F4F6", color: v.ai.source === "AI" ? "#003C8F" : "#4B5563" }}>{v.ai.source === "AI" ? "AI 추천" : v.aiLoading ? "AI 분석 중" : "규칙 기반"}</span>}
                <span style={{ flex: "1" }}></span>
                <button onClick={v.aiRefresh} disabled={v.aiLoading} style={{ border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#003C8F", fontSize: "12px", fontWeight: "700", padding: "6px 12px", borderRadius: "10px" }}>{v.aiLoading ? "분석 중" : "다시 추천"}</button>
              </div>
              {v.aiError && <span role="alert" style={{ fontSize: "13px", color: "#B91C1C" }}>{v.aiError}</span>}
              {v.aiLoading && <span style={{ fontSize: "13px", color: "#6B7280", display: "flex", alignItems: "center", gap: "6px" }}><span className="v2-spin v2-spinner" />{v.ai ? "AI가 추천을 만드는 중 · 먼저 규칙 기반 추천을 보여드려요" : "내 학업 정보를 분석하는 중"}</span>}
              {v.ai && <>
                <b style={{ fontSize: "15px" }}>{v.ai.headline}</b>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "10px" }}>
                  {v.ai.items.map((it: any, i: number) => (
                    <Go key={i} href={it.href} style={{ border: "1px solid #E5E9F0", borderRadius: "14px", padding: "12px 14px", display: "flex", flexDirection: "column", gap: "6px" }}>
                      <span style={{ alignSelf: "flex-start", fontSize: "11px", fontWeight: "700", padding: "3px 8px", borderRadius: "8px", background: "#F4F8FE", color: "#003C8F" }}>{v.aiKind(it.kind)}</span>
                      <span style={{ fontSize: "14px", fontWeight: "700" }}>{it.title}</span>
                      <span style={{ fontSize: "12px", color: "#4B5563" }}>{it.why}</span>
                      {it.action && <span style={{ fontSize: "12px", color: "#003C8F", fontWeight: "700" }}>{it.action}</span>}
                    </Go>
                  ))}
                </div>
                {v.ai.paths.length > 0 && <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <span style={{ fontSize: "13px", fontWeight: "700", color: "#6B7280" }}>졸업 후 진로</span>
                  {v.ai.paths.map((p: any, i: number) => <span key={i} style={{ fontSize: "13px" }}><b>{p.path}</b> · {p.why}</span>)}
                </div>}
                <span style={{ fontSize: "11px", color: "#9CA3AF" }}>AI 추천은 참고용 · 졸업요건은 학교 기준으로 확인</span>
              </>}
            </section>}
            <section style={{ background: "#FFFFFF", borderRadius: "20px", border: "1px solid #E5E9F0", padding: "24px 28px", display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <h2 style={{ margin: "0", fontSize: "18px", fontWeight: "700" }}>{v.live ? `이번 학기${v.termLabel ? " · " + v.termLabel : ""}` : "이번 학기 · 2026-2"}</h2>
                <Go href="/v2/roadmap" style={{ fontSize: "13px", color: "#003C8F", fontWeight: "500" }}>로드맵에서 보기</Go>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "12px" }}>
                {v.live && !(v.liveCourses ?? []).length && <span style={{ fontSize: "13px", color: "#6B7280" }}>듣는 중인 과목 없음 · 이수 입력에서 추가</span>}
                {((v.live ? v.liveCourses : v.courses) ?? []).map((c: any, i_c: number) => (
                  <Fragment key={i_c}>
                    <Go href="/v2/courses" style={{ border: "1px solid #E5E9F0", borderRadius: "14px", padding: "14px 16px", display: "flex", flexDirection: "column", gap: "8px" }}>
                      <span style={{ alignSelf: "flex-start", fontSize: "11px", fontWeight: "700", padding: "3px 8px", borderRadius: "8px", background: c.bg, color: c.fg }}>{c.kind}</span>
                      <span style={{ fontSize: "15px", fontWeight: "700" }}>{c.name}</span>
                      <span style={{ fontSize: "12px", color: "#6B7280" }}>{c.credit}학점 · {c.track}</span>
                    </Go>
                  </Fragment>
                ))}
              </div>
            </section>
            <section style={{ background: "#FFFFFF", borderRadius: "20px", border: "1px solid #E5E9F0", padding: "24px 28px", display: "flex", flexDirection: "column", gap: "14px" }}>
              <h2 style={{ margin: "0", fontSize: "18px", fontWeight: "700" }}>남은 전공필수</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {v.live ? (<>
                  {!(v.reqGroups ?? []).length && <span style={{ fontSize: "13px", color: "#6B7280" }}>남은 전공필수 없음</span>}
                  {(v.reqGroups ?? []).map((g: any) => (
                    <div key={g.track} style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                      <span style={{ minWidth: "72px", fontSize: "13px", fontWeight: "700", color: g.color }}>{g.track} {g.count}</span>
                      {g.items.map((r: any, i_r: number) => <Go key={i_r} href="/v2/courses" style={{ fontSize: "13px", padding: "6px 11px", borderRadius: "14px", background: r.bg, color: r.fg, fontWeight: "500" }}>{r.name}</Go>)}
                    </div>
                  ))}
                </>) : (<>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                  <span style={{ width: "72px", fontSize: "13px", fontWeight: "700", color: "#003C8F" }}>웹공학 6</span>
                  {(v.webReq ?? []).map((r: any, i_r: number) => (
                    <Fragment key={i_r}>
                      <Go href="/v2/courses" style={{ fontSize: "13px", padding: "6px 11px", borderRadius: "14px", background: r.bg, color: r.fg, fontWeight: "500" }}>{r.name}</Go>
                    </Fragment>
                  ))}
                </div>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                  <span style={{ width: "72px", fontSize: "13px", fontWeight: "700", color: "#6D3FC0" }}>빅데이터 5</span>
                  {(v.bigReq ?? []).map((r: any, i_r: number) => (
                    <Fragment key={i_r}>
                      <Go href="/v2/courses" style={{ fontSize: "13px", padding: "6px 11px", borderRadius: "14px", background: r.bg, color: r.fg, fontWeight: "500" }}>{r.name}</Go>
                    </Fragment>
                  ))}
                </div>
                </>)}
                {!v.live && <div style={{ display: "flex", gap: "14px", fontSize: "12px", color: "#4B5563" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <span style={{ width: "10px", height: "10px", borderRadius: "5px", background: "#003C8F" }}></span>2027-1 개설
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <span style={{ width: "10px", height: "10px", borderRadius: "5px", background: "#E5E9F0" }}></span>2027-2 이후
                  </span>
                </div>}
              </div>
            </section>
          </div>
          <aside style={{ flex: "1 1 340px", display: "flex", flexDirection: "column", gap: "24px" }}>
            <section style={{ background: "#FFFFFF", borderRadius: "20px", border: "1px solid #E5E9F0", padding: "22px 24px", display: "flex", flexDirection: "column", gap: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <h2 style={{ margin: "0", fontSize: "18px", fontWeight: "700" }}>비교과 알림</h2>
                <Go href="/v2/programs" style={{ fontSize: "13px", color: "#003C8F", fontWeight: "500" }}>전체</Go>
              </div>
              {(v.programAlerts ?? []).map((program: any, i_program: number) => (
                <Fragment key={i_program}>
                  <Go href="/v2/programs" style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    <span style={{ flex: "1", fontSize: "14px", fontWeight: "500" }}>{program.name}</span>
                    <span style={{ fontSize: "12px", color: "#6B7280" }}>{program.points}</span>
                  </Go>
                </Fragment>
              ))}
            </section>
            <section style={{ background: "#FFFFFF", borderRadius: "20px", border: "1px solid #E5E9F0", padding: "22px 24px", display: "flex", flexDirection: "column", gap: "12px" }}>
              <h2 style={{ margin: "0", fontSize: "18px", fontWeight: "700" }}>다가오는 일정</h2>
              {(v.schedule ?? []).map((e: any, i_e: number) => (
                <Fragment key={i_e}>
                  <Go href={e.href} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <span style={{ width: "54px", textAlign: "center", fontSize: "13px", fontWeight: "700", padding: "6px 0", borderRadius: "10px", background: e.bg, color: e.fg }}>{e.d}</span>
                    <span style={{ flex: "1", fontSize: "14px", fontWeight: "500" }}>{e.name}</span>
                    <span style={{ fontSize: "12px", color: "#6B7280" }}>{e.date}</span>
                  </Go>
                </Fragment>
              ))}
            </section>
            <section style={{ background: "#FFFFFF", borderRadius: "20px", border: "1px solid #E5E9F0", padding: "22px 24px", display: "flex", flexDirection: "column", gap: "12px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <h2 style={{ margin: "0", fontSize: "18px", fontWeight: "700" }}>같은 트랙 학우</h2>
                <Go href="/v2/explore" style={{ fontSize: "13px", color: "#003C8F", fontWeight: "500" }}>더보기</Go>
              </div>
              {(v.seniors ?? []).map((p: any, i_p: number) => (
                <Fragment key={i_p}>
                  <Go href="/v2/home/senior" style={{ display: "flex", alignItems: "center", gap: "12px", border: "1px solid #E5E9F0", borderRadius: "14px", padding: "10px 14px" }}>
                    <span style={{ width: "44px", height: "44px", borderRadius: "22px", background: "#EEF3FB", display: "flex", alignItems: "flex-start", justifyContent: "center", overflow: "hidden" }}>
                      <img src={p.img} alt="" style={{ width: "34px", height: "66px", objectFit: "cover", objectPosition: "top" }} />
                    </span>
                    <span style={{ flex: "1", display: "flex", flexDirection: "column", gap: "2px" }}>
                      <span style={{ fontSize: "14px", fontWeight: "700" }}>{p.name}</span>
                      <span style={{ fontSize: "12px", color: "#6B7280" }}>{p.info}</span>
                    </span>
                    <span style={{ fontSize: "12px", fontWeight: "700", color: "#003C8F" }}>{p.metricLabel ?? "Fork"} {p.metricValue ?? p.fork}</span>
                  </Go>
                </Fragment>
              ))}
            </section>
          </aside>
        </div>
        <section aria-label="학사일정" style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "20px 22px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <b style={{ fontSize: "16px" }}>학사일정{v.mockData && v.calendarLive ? " (서버 데이터)" : ""}</b>
            <span style={{ flex: "1" }}></span>
            <Go href="https://www.hansung.ac.kr" style={{ fontSize: "13px", color: "#003C8F", fontWeight: "700" }}>학교 학사일정</Go>
          </div>
          {v.crossApply ? <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap", padding: "14px 16px", borderRadius: "14px", background: "#FFF7E6", border: "1px solid #F3D28B" }}>
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#92400E", background: "#FDE7DA", padding: "5px 9px", borderRadius: "9px" }}>신청 마감 안내</span>
            <span style={{ flex: "1", minWidth: "180px", display: "flex", flexDirection: "column", gap: "3px" }}>
              <b style={{ fontSize: "14px", color: "#78350F" }}>{v.crossApply.title}</b>
              <span style={{ fontSize: "12px", color: "#92400E" }}>{v.crossApply.deadline} · 신청 전 트랙을 비교해 보세요.</span>
            </span>
            <Go href={v.crossApply.href} style={{ background: "#92400E", color: "#FFFFFF", fontSize: "13px", fontWeight: "700", padding: "9px 13px", borderRadius: "9px" }}>트랙 비교하기</Go>
          </div> : v.calendarLive && <p style={{ margin: 0, fontSize: "12px", color: "#6B7280" }}>교차신청 일정이 나오면 여기에 보여요</p>}
          {v.calendarLive ? <div style={{ display: "flex", gap: "28px", flexWrap: "wrap" }}>
            {(v.calendarMonths ?? []).map((month: any) => (
              <div key={month.title} style={{ flex: "1 1 420px", display: "flex", flexDirection: "column", gap: "8px" }}>
                <b style={{ fontSize: "14px" }}>{month.title}</b>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: "4px" }}>
                  {["일", "월", "화", "수", "목", "금", "토"].map((day) => <span key={day} style={{ fontSize: "11px", color: "#6B7280", textAlign: "center" }}>{day}</span>)}
                  {month.cells.map((cell: any, index: number) => cell ? (
                    <div key={cell.day} style={{ minHeight: "58px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: cell.events.length ? "#F4F8FE" : "transparent" }}>
                      <span style={{ fontSize: "12px", color: "#374151" }}>{cell.day}</span>
                      {cell.events.map((event: any) => <Go key={event.id} href={event.link || "/v2"} title={event.title} style={{ fontSize: "10px", color: "#003C8F", fontWeight: "700", lineHeight: "1.2", overflow: "hidden" }}>{event.title}</Go>)}
                    </div>
                  ) : <span key={`empty-${month.title}-${index}`} />)}
                </div>
              </div>
            ))}
          </div> : <>
          <div style={{ display: "flex", gap: "28px", flexWrap: "wrap" }}>
            <div style={{ flex: "1 1 420px", display: "flex", flexDirection: "column", gap: "8px" }}>
              <b style={{ fontSize: "14px" }}>2027.01</b>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: "4px" }}>
                <span style={{ fontSize: "11px", color: "#6B7280", textAlign: "center" }}>일</span>
                <span style={{ fontSize: "11px", color: "#6B7280", textAlign: "center" }}>월</span>
                <span style={{ fontSize: "11px", color: "#6B7280", textAlign: "center" }}>화</span>
                <span style={{ fontSize: "11px", color: "#6B7280", textAlign: "center" }}>수</span>
                <span style={{ fontSize: "11px", color: "#6B7280", textAlign: "center" }}>목</span>
                <span style={{ fontSize: "11px", color: "#6B7280", textAlign: "center" }}>금</span>
                <span style={{ fontSize: "11px", color: "#6B7280", textAlign: "center" }}>토</span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>1</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>2</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>3</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>4</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "#F4F8FE" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>5</span>
                  <span style={{ fontSize: "10px", color: "#003C8F", fontWeight: "700", lineHeight: "1.2" }}>성적 공개</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>6</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>7</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "#F4F8FE" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>8</span>
                  <span style={{ fontSize: "10px", color: "#6B7280", fontWeight: "700", lineHeight: "1.2" }}>성적 정정 마감</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>9</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>10</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "#F4F8FE" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>11</span>
                  <span style={{ fontSize: "10px", color: "#0F7B6C", fontWeight: "700", lineHeight: "1.2" }}>공모전 경진대회</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>12</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>13</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>14</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>15</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>16</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>17</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>18</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>19</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>20</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>21</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "#F4F8FE" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>22</span>
                  <span style={{ fontSize: "10px", color: "#9A3412", fontWeight: "700", lineHeight: "1.2" }}>장바구니</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>23</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>24</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>25</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>26</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>27</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>28</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>29</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>30</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>31</span>
                </span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
            <div style={{ flex: "1 1 420px", display: "flex", flexDirection: "column", gap: "8px" }}>
              <b style={{ fontSize: "14px" }}>2027.02</b>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: "4px" }}>
                <span style={{ fontSize: "11px", color: "#6B7280", textAlign: "center" }}>일</span>
                <span style={{ fontSize: "11px", color: "#6B7280", textAlign: "center" }}>월</span>
                <span style={{ fontSize: "11px", color: "#6B7280", textAlign: "center" }}>화</span>
                <span style={{ fontSize: "11px", color: "#6B7280", textAlign: "center" }}>수</span>
                <span style={{ fontSize: "11px", color: "#6B7280", textAlign: "center" }}>목</span>
                <span style={{ fontSize: "11px", color: "#6B7280", textAlign: "center" }}>금</span>
                <span style={{ fontSize: "11px", color: "#6B7280", textAlign: "center" }}>토</span>
                <span></span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>1</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>2</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>3</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>4</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "#F4F8FE" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>5</span>
                  <span style={{ fontSize: "10px", color: "#003C8F", fontWeight: "700", lineHeight: "1.2" }}>수강신청</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>6</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>7</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>8</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>9</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>10</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>11</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "#F4F8FE" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>12</span>
                  <span style={{ fontSize: "10px", color: "#B91C1C", fontWeight: "700", lineHeight: "1.2" }}>교차신청 마감</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>13</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>14</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>15</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>16</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>17</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>18</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>19</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>20</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>21</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>22</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "#F4F8FE" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>23</span>
                  <span style={{ fontSize: "10px", color: "#6B7280", fontWeight: "700", lineHeight: "1.2" }}>수강 정정</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>24</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>25</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>26</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>27</span>
                </span>
                <span style={{ minHeight: "46px", borderRadius: "8px", padding: "4px 6px", display: "flex", flexDirection: "column", gap: "2px", background: "transparent" }}>
                  <span style={{ fontSize: "12px", color: "#374151" }}>28</span>
                </span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
          </>}
        </section>
      <SourceNote k="main" />
      </main>
      <footer style={{ borderTop: "1px solid #E5E9F0", background: "#FFFFFF" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", padding: "18px 24px", display: "flex", gap: "20px", flexWrap: "wrap", fontSize: "13px", color: "#4B5563" }}>
          <span>한성대학교 학생성공·전공설계센터 · e-ADVISOR</span>
          <span style={{ flex: "1" }}></span>
          <Go href="/v2/track">트랙 추천</Go>
          <Go href="https://hsportal.hansung.ac.kr">스마트자기관리시스템</Go>
          <Go href="/v2/admin">관리자</Go>
        </div>
      </footer>
    </div>
  );
}
