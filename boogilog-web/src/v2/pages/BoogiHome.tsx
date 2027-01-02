/* eslint-disable @typescript-eslint/no-explicit-any */
import SourceNote from "../SourceNote";
import { Fragment } from "react";
import { useLogic } from "../runtime";
import { useNavigate } from "react-router-dom";
import V2Header from "../V2Header";
import SpotifyPlayer from "../SpotifyPlayer";
import { Go } from "../Go";
import BoogiHomeLogic from "./BoogiHome.logic";
import Room3D from "../room3d/Room3D";

// 학우 방 (시연용)
const SENIOR_OWN = {
  TROPHY: ["SW중심대학 경진대회 우수상"],
  ENTRY_BADGE: ["교내 해커톤 24시간 후기"],
  WORKBOOK: ["데이터베이스 기말 프로젝트"],
  LAPTOP: ["개인 블로그 서버 구축"],
  LICENSE_FRAME: ["정보처리기사 실기 합격"],
};
const SENIOR_ROOM = [
  { id: "rug", type: "rug", x: 3, z: 4, rot: 0 },
  { id: "shelf", type: "shelf", x: 0, z: 0, rot: 0 },
  { id: "desk", type: "desk", x: 5, z: 0, rot: 0 },
  { id: "sofa", type: "sofa", x: 3, z: 5, rot: 0 },
  { id: "coffee", type: "coffee_table", x: 3, z: 3, rot: 0 },
  { id: "lamp", type: "lamp", x: 7, z: 5, rot: 0 },
  { id: "plant", type: "plant", x: 0, z: 7, rot: 0 },
  { id: "boogi", type: "boogi", x: 6, z: 2, rot: 0 },
  { id: "clock", deco: "clock", on: "back", u: 7, v: 3 },
  { id: "LICENSE_FRAME-1", on: "back", u: 5, v: 2 },
  { id: "TROPHY-1", on: "shelf", slot: 0 },
  { id: "ENTRY_BADGE-1", on: "shelf", slot: 3 },
  { id: "LAPTOP-1", on: "desk", slot: 0 },
  { id: "WORKBOOK-1", on: "coffee", slot: 1 },
];

export default function BoogiHomePage() {
  const v: any = useLogic(BoogiHomeLogic, { navigate: useNavigate() });
  if (v.apiLoading || v.apiError) return (
    <>
      <V2Header mock={false} />
      <main style={{ padding: 24 }} role={v.apiError ? "alert" : "status"}>{v.apiError || "불러오는 중…"}</main>
    </>
  );
  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#E7EBF1", minHeight: "100vh" }}>
      <V2Header mock={v.mockData} offline={v.offline} variant="user" active="부기홈 탐색" />
      <main style={{ maxWidth: "1240px", margin: "0 auto", padding: "36px 24px 64px" }}>
        <div style={{ display: "flex", alignItems: "flex-start" }}>
          <div style={{ flex: "1", minWidth: "0", background: "#23304D", borderRadius: "28px", padding: "18px", display: "flex", gap: "0", flexWrap: "wrap", boxShadow: "0 10px 24px rgba(0,16,52,.22)" }}>
            <section aria-label="프로필" style={{ flex: "1 1 260px", background: "#FFFFFF", borderRadius: "14px", padding: "18px 20px", display: "flex", flexDirection: "column", gap: "14px" }}>
              <div style={{ display: "flex", gap: "6px", alignItems: "center", fontSize: "11px", fontWeight: "700", color: "#6B7280" }}>오늘 
                <span style={{ color: "#C2410C" }}>{v.visits.today}</span>
                <span style={{ color: "#CBD2DC" }}>|</span>전체 
                <span style={{ color: "#374151" }}>{v.visits.total}</span>
              </div>
              <div style={{ background: "#EEF3FB", borderRadius: "12px", height: "230px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <img src="/v2/char_male.png" alt="이도윤 학우 캐릭터" style={{ width: "108px", height: "206px", objectFit: "contain" }} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontSize: "19px", fontWeight: "900" }}>{v.displayName}</span>
                <span style={{ fontSize: "11px", fontWeight: "700", padding: "3px 9px", borderRadius: "10px", background: "#EEF3FB", color: "#003C8F" }}>{v.classOf}</span>
              </div>
              <span style={{ alignSelf: "flex-start", fontSize: "12px", fontWeight: "700", padding: "4px 10px", borderRadius: "12px", background: "#FFF4D6", color: "#92400E", border: "1px solid #F5D98E" }}>우수 졸업생 추천 로드맵</span>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
                {(v.profileTracks ?? []).map((track: string, index: number) => <span key={track} style={{ fontSize: "12px", fontWeight: "700", padding: "4px 10px", borderRadius: "12px", background: index === 0 ? "#EEF3FB" : "#F1ECFA", color: index === 0 ? "#003C8F" : "#6D3FC0" }}>{track}</span>)}
                <span style={{ color: "#9CA3AF" }}>→</span>
                <span style={{ fontSize: "12px", fontWeight: "700", padding: "4px 10px", borderRadius: "12px", background: "#FFF4D6", color: "#92400E" }}>{v.profileCareer}</span>
              </div>
              <div style={{ borderTop: "1px solid #EEF1F5", paddingTop: "12px", display: "flex", flexDirection: "column", gap: "6px" }}>
                <div style={{ display: "flex", alignItems: "center" }}>
                  <b style={{ fontSize: "12px", color: "#6B7280" }}>소개</b>
                  <span style={{ flex: "1" }}></span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                  {(v.readme ?? []).map((l: any, i_l: number) => (
                    <Fragment key={i_l}>
                      <span style={{ fontSize: l.size, fontWeight: l.weight, color: l.color, lineHeight: "1.5" }}>{l.t}</span>
                    </Fragment>
                  ))}
                </div>
              </div>
              {v.songEmbed ? <SpotifyPlayer url={v.songUrl} title={v.song.t} /> : <div style={{ display: "flex", alignItems: "center", gap: "10px", background: "#111827", borderRadius: "12px", padding: "9px 12px" }}>
                <button onClick={v.togglePlay} aria-label={v.playLabel} style={{ width: "30px", height: "30px", borderRadius: "15px", border: "none", background: "#1ED760", color: "#111827", fontSize: "12px", fontWeight: "900", padding: "0" }}>{v.playIcon}</button>
                <span style={{ flex: "1", minWidth: "0", display: "flex", flexDirection: "column" }}>
                  <b style={{ fontSize: "12px", color: "#FFFFFF", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{v.song.t}</b>
                  <span style={{ fontSize: "11px", color: "#9CA3AF" }}>{v.song.a}</span>
                </span>
                <span style={{ fontSize: "10px", color: "#9CA3AF" }}>BGM</span>
              </div>}
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <div style={{ display: "flex", alignItems: "center" }}>
                  <b style={{ fontSize: "12px", color: "#6B7280" }}>목표</b>
                  <span style={{ flex: "1" }}></span>
                </div>
                {(v.goals ?? []).map((g: any, i_g: number) => (
                  <Fragment key={i_g}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <div style={{ display: "flex", gap: "6px", alignItems: "center", fontSize: "13px" }}>
                        <span style={{ flex: "1", fontWeight: "700" }}>{g.t}</span>
                        <span style={{ fontSize: "11px", fontWeight: "700", padding: "2px 7px", borderRadius: "8px", background: g.dBg, color: g.dFg }}>{g.d}</span>
                      </div>
                      <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                        <div style={{ flex: "1", height: "5px", background: "#EEF1F5", borderRadius: "3px", overflow: "hidden" }}>
                          <div style={{ height: "5px", width: g.w, background: "#2C82C9" }}></div>
                        </div>
                        <span style={{ fontSize: "11px", color: "#6B7280" }}>{g.p}</span>
                      </div>
                    </div>
                  </Fragment>
                ))}
              </div>
              <div style={{ background: "#F7F8FA", borderRadius: "10px", padding: "10px 14px", display: "flex", justifyContent: "space-between" }}>
                <button onClick={v.goRoad} style={{ border: "none", background: "none", display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <b style={{ fontSize: "17px", fontWeight: "500" }}>12</b>
                  <span style={{ fontSize: "11px", color: "#6B7280" }}>가져감</span>
                </button>
                <button onClick={v.goPosts} style={{ border: "none", background: "none", display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <b style={{ fontSize: "17px", fontWeight: "500" }}>5</b>
                  <span style={{ fontSize: "11px", color: "#6B7280" }}>게시글</span>
                </button>
                <button onClick={v.goGuest} style={{ border: "none", background: "none", display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <b style={{ fontSize: "17px", fontWeight: "500" }}>{v.qCount}</b>
                  <span style={{ fontSize: "11px", color: "#6B7280" }}>질문</span>
                </button>
                <button onClick={v.toggleLike} aria-pressed={v.liked} style={{ border: "none", background: "none", display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <b style={{ fontSize: "17px", fontWeight: "500", color: v.likeFg }}>{v.heart} {v.likeCount}</b>
                  <span style={{ fontSize: "11px", color: "#6B7280" }}>좋아요</span>
                </button>
              </div>
              {v.likeError && <span role="alert" style={{ fontSize: "12px", color: "#B91C1C" }}>{v.likeError}</span>}
              <div style={{ flex: "1" }}></div>
              {v.forkMsg && <span role="alert" style={{ fontSize: "12px", color: "#B91C1C" }}>{v.forkMsg}</span>}
              <button onClick={v.fork} disabled={v.forkBusy} style={{ border: "none", textAlign: "center", background: "#003C8F", color: "#FFFFFF", fontSize: "14px", fontWeight: "700", padding: "12px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>{v.forkBusy && <span className="v2-spin v2-spinner" style={{ borderColor: "rgba(255,255,255,.35)", borderTopColor: "#FFFFFF" }} />}{v.forkBusy ? "가져오는 중" : "로드맵 가져오기"}</button>
              <button onClick={v.openAsk} style={{ border: "1px solid #003C8F", background: "#FFFFFF", color: "#003C8F", fontSize: "14px", fontWeight: "700", padding: "11px", borderRadius: "10px" }}>{v.askLabel}</button>
            </section>
            <div aria-hidden="true" style={{ width: "28px", display: "flex", flexDirection: "column", justifyContent: "space-around", alignItems: "center", padding: "60px 0" }}>
              {(v.rings ?? []).map((_r: any, i_r: number) => (
                <Fragment key={i_r}>
                  <span style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <span style={{ width: "26px", height: "8px", borderRadius: "4px", background: "linear-gradient(180deg,#C0C6D0,#FAFAFF,#99A2B2)" }}></span>
                    <span style={{ width: "26px", height: "8px", borderRadius: "4px", background: "linear-gradient(180deg,#C0C6D0,#FAFAFF,#99A2B2)" }}></span>
                  </span>
                </Fragment>
              ))}
            </div>
            <section style={{ flex: "999 1 640px", minWidth: "0", background: "#FFFFFF", borderRadius: "14px", padding: "18px 22px", display: "flex", flexDirection: "column", gap: "12px" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: "10px", borderBottom: "1px solid #E5E9F0", paddingBottom: "10px" }}>
                <span style={{ fontSize: "16px", fontWeight: "700" }}>{v.displayName}의 부기홈</span>
                <span style={{ fontSize: "12px", color: "#6B7280" }}>{v.tabTitle}</span>
              </div>
              {v.isHome ? (<>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontSize: "14px", fontWeight: "700" }}>부기룸</span>
                    <span style={{ fontSize: "12px", color: "#6B7280" }}>물건 {v.objs.length}</span>
                    <span style={{ fontSize: "12px", color: "#6B7280" }}>· 반짝이는 물건을 누르면 글 말풍선이 나와요</span>
                  </div>
                  {v.room3d?.live ? <Room3D readOnly postIds={v.room3d.postIds} layout={v.room3d.layout} own={v.room3d.own} charSrc={v.room3d.charSrc} charName={v.room3d.charName} /> : <Room3D readOnly layout={SENIOR_ROOM} own={SENIOR_OWN} charSrc="/v2/char_male.png" charName="이도윤" />}
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    {(v.posts ?? []).map((p: any, i_p: number) => (
                      <Fragment key={i_p}>
                        <Go href="/v2/posts" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "9px 0", borderTop: "1px solid #F0F2F5" }}>
                          <span style={{ fontSize: "11px", fontWeight: "700", padding: "3px 8px", borderRadius: "8px", background: p.bg, color: p.fg }}>{p.cat}</span>
                          <span style={{ flex: "1", fontSize: "14px", fontWeight: "500" }}>{p.title}</span>
                          <span style={{ fontSize: "12px", color: "#6B7280" }}>{p.date}</span>
                        </Go>
                      </Fragment>
                    ))}
                  </div>
                </div>
              </>) : null}
              {v.isProfile ? (<>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "12px" }}>
                  <div style={{ background: "#F7F8FA", borderRadius: "12px", padding: "16px" }}>
                    <div style={{ fontSize: "12px", color: "#6B7280" }}>희망 진로</div>
                    <div style={{ fontSize: "18px", fontWeight: "700", marginTop: "4px" }}>{v.profileCareer}</div>
                  </div>
                  <div style={{ background: "#F7F8FA", borderRadius: "12px", padding: "16px" }}>
                    <div style={{ fontSize: "12px", color: "#6B7280" }}>트랙</div>
                    <div style={{ fontSize: "18px", fontWeight: "700", marginTop: "4px" }}>{v.profileTracks.join(" · ") || "트랙 미설정"}</div>
                  </div>
                  <div style={{ background: "#F7F8FA", borderRadius: "12px", padding: "16px" }}>
                    <div style={{ fontSize: "12px", color: "#6B7280" }}>대표 활동 · 좋아요 많은 글</div>
                    <div style={{ fontSize: "15px", fontWeight: "700", marginTop: "4px" }}>{v.topPostTitle || "아직 글이 없어요"}</div>
                  </div>
                  <div style={{ background: "#F7F8FA", borderRadius: "12px", padding: "16px" }}>
                    <div style={{ fontSize: "12px", color: "#6B7280" }}>졸업 후 5년 계획</div>
                    <div style={{ fontSize: "15px", fontWeight: "700", marginTop: "4px" }}>{v.fiveYear || "아직 안 적었어요"}</div>
                  </div>
                </div>
              </>) : null}
              {v.isRoadmap ? (<>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {!v.realRoadmap && <p style={{ margin: 0, fontSize: "12px", color: "#6B7280" }}>로그인하고, 이 학생이 로드맵을 공개했으면 실제 로드맵이 보여요. 아래는 예시예요.</p>}
                  {(v.sems ?? []).map((s: any, i_s: number) => (
                    <Fragment key={i_s}>
                      <div style={{ background: "#F7F8FA", borderRadius: "12px", padding: "12px 14px", display: "flex", flexDirection: "column", gap: "8px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <b style={{ fontSize: "14px" }}>{s.name}</b>
                          <span style={{ fontSize: "12px", color: "#6B7280" }}>{s.credit}</span>
                        </div>
                        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                          {(s.list ?? []).map((c: any, i_c: number) => (
                            <Fragment key={i_c}>
                              <span style={{ fontSize: "12px", padding: "5px 10px", borderRadius: "10px", background: "#FFFFFF", border: "1px solid #E5E9F0" }}>{c}</span>
                            </Fragment>
                          ))}
                        </div>
                      </div>
                    </Fragment>
                  ))}
                  <Go href="/v2/roadmap" style={{ alignSelf: "flex-start", background: "#003C8F", color: "#FFFFFF", fontSize: "14px", fontWeight: "700", padding: "11px 18px", borderRadius: "10px" }}>내 로드맵으로 가져오기</Go>
                </div>
              </>) : null}
              {v.isPosts ? (<>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {(v.allPosts ?? []).map((p: any, i_p: number) => (
                    <Fragment key={i_p}>
                      <Go href="/v2/posts" style={{ border: "1px solid #E5E9F0", borderRadius: "12px", padding: "12px 14px", display: "flex", flexDirection: "column", gap: "6px" }}>
                        <span style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                          <span style={{ fontSize: "11px", fontWeight: "700", padding: "3px 8px", borderRadius: "8px", background: p.bg, color: p.fg }}>{p.cat}</span>
                          <b style={{ fontSize: "14px" }}>{p.title}</b>
                          <span style={{ flex: "1" }}></span>
                          <span style={{ fontSize: "12px", color: "#6B7280" }}>♥ {p.likes} · {p.date}</span>
                        </span>
                        <span style={{ display: "flex", gap: "6px", alignItems: "flex-start" }}>
                          <span style={{ flexShrink: "0", fontSize: "10px", fontWeight: "700", padding: "2px 6px", borderRadius: "6px", background: "#EEF3FB", color: "#003C8F" }}>AI 요약</span>
                          <span style={{ fontSize: "13px", color: "#374151" }}>{p.sum}</span>
                        </span>
                      </Go>
                    </Fragment>
                  ))}
                </div>
              </>) : null}
              {v.isGuest ? (<>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {v.questionError && <p role="alert" style={{ margin: 0, fontSize: "12px", color: "#B91C1C" }}>{v.questionError}</p>}
                  <div style={{ border: "1px solid #D9DEE6", borderRadius: "12px", padding: "12px", display: "flex", flexDirection: "column", gap: "8px" }}>
                    <label htmlFor="qa" style={{ position: "absolute", left: "-9999px" }}>질문 남기기</label>
                    <textarea id="qa" value={v.draft} onChange={v.setDraft} rows={2} placeholder="학우에게 궁금한 것" style={{ border: "none", outline: "none", fontFamily: "inherit", fontSize: "14px", resize: "none" }}></textarea>
                    <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
                      {(v.askTags ?? []).map((t: any, i_t: number) => (
                        <Fragment key={i_t}>
                          <button onClick={t.go} style={{ border: "none", fontSize: "12px", fontWeight: "700", padding: "5px 9px", borderRadius: "12px", background: "#EEF3FB", color: "#003C8F" }}>{t.label}</button>
                        </Fragment>
                      ))}
                      <span style={{ flex: "1" }}></span>
                      <button onClick={v.toggleAnon} aria-pressed={v.anon} style={{ border: "1px solid #D9DEE6", background: v.anonBg, color: v.anonFg, fontSize: "12px", fontWeight: "700", padding: "6px 10px", borderRadius: "12px" }}>익명</button>
                      <button onClick={v.addGuest} style={{ border: "none", background: "#003C8F", color: "#FFFFFF", fontWeight: "700", borderRadius: "10px", padding: "8px 16px", fontSize: "13px" }}>질문하기</button>
                    </div>
                  </div>
                  {(v.qs ?? []).map((q: any, i_q: number) => (
                    <Fragment key={i_q}>
                      <div style={{ border: "1px solid #E5E9F0", borderRadius: "12px", padding: "12px 14px", display: "flex", flexDirection: "column", gap: "8px" }}>
                        <div style={{ display: "flex", gap: "8px", alignItems: "baseline" }}>
                          <b style={{ fontSize: "12px", color: "#2C82C9" }}>Q</b>
                          <span style={{ flex: "1", fontSize: "14px", fontWeight: "700" }}>{q.q}</span>
                          <span style={{ fontSize: "11px", color: "#6B7280" }}>{q.who} · {q.date}</span>
                        </div>
                        {q.answered ? (<>
                          <div style={{ display: "flex", gap: "8px", background: "#F7F8FA", borderRadius: "8px", padding: "8px 10px" }}>
                            <b style={{ fontSize: "12px", color: "#003C8F" }}>A</b>
                            <span style={{ fontSize: "13px", color: "#374151", lineHeight: "1.55" }}>{q.a}</span>
                          </div>
                        </>) : null}
                        {q.waiting ? (<>
                          <span style={{ fontSize: "12px", color: "#6B7280" }}>답변 대기</span>
                        </>) : null}
                      </div>
                    </Fragment>
                  ))}
                </div>
              </>) : null}
            </section>
          </div>
          <nav aria-label="부기홈 메뉴" style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "70px", marginLeft: "-4px" }}>
            {(v.tabs ?? []).map((t: any, i_t: number) => (
              <Fragment key={i_t}>
                <button onClick={t.go} style={{ border: "none", textAlign: "left", fontSize: "13px", fontWeight: t.weight, padding: "10px 18px 10px 14px", borderRadius: "0 12px 12px 0", background: t.bg, color: t.fg, minWidth: "84px" }}>{t.label}</button>
              </Fragment>
            ))}
          </nav>
        </div>
      <SourceNote k="home" />
      </main>
    </div>
  );
}
