/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from "react";
import { useLogic } from "../runtime";
import V2Header from "../V2Header";
import { Go } from "../Go";
import MyRoomLogic from "./MyRoom.logic";

export default function MyRoomPage() {
  const v: any = useLogic(MyRoomLogic);
  if (v.apiLoading || v.apiError) return (
    <>
      <V2Header mock={false} />
      <main style={{ padding: 24 }} role={v.apiError ? "alert" : "status"}>{v.apiError || "불러오는 중…"}</main>
    </>
  );
  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#E7EBF1", minHeight: "100vh" }}>
      <V2Header mock={v.mockData} variant="user" active="" />
      <main style={{ maxWidth: "1240px", margin: "0 auto", padding: "36px 24px 64px" }}>
        {v.postsError && <p role="alert" style={{ color: "#B91C1C" }}>게시글을 불러오지 못했습니다: {v.postsError}</p>}
        <div style={{ display: "flex", alignItems: "flex-start" }}>
          <div style={{ flex: "1", minWidth: "0", background: "#23304D", borderRadius: "28px", padding: "18px", display: "flex", flexWrap: "wrap", boxShadow: "0 10px 24px rgba(0,16,52,.22)" }}>
            <section aria-label="프로필" style={{ flex: "1 1 260px", background: "#FFFFFF", borderRadius: "14px", padding: "18px 20px", display: "flex", flexDirection: "column", gap: "14px" }}>
              <div style={{ display: "flex", gap: "6px", alignItems: "center", fontSize: "11px", fontWeight: "700", color: "#6B7280" }}>오늘 
                <span style={{ color: "#C2410C" }}>{v.visits.today}</span>
                <span style={{ color: "#CBD2DC" }}>|</span>전체 
                <span style={{ color: "#374151" }}>{v.visits.total}</span>
              </div>
              <div style={{ background: "#EEF3FB", borderRadius: "12px", height: "230px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <img src="/v2/char_female.png" alt="김한성 캐릭터" style={{ width: "106px", height: "206px", objectFit: "contain" }} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontSize: "19px", fontWeight: "900" }}>{v.displayName}</span>
                <span style={{ fontSize: "11px", fontWeight: "700", padding: "3px 9px", borderRadius: "10px", background: "#EEF3FB", color: "#003C8F" }}>{v.classOf}</span>
              </div>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
                {(v.profileTracks ?? []).map((track: string, index: number) => <span key={track} style={{ fontSize: "12px", fontWeight: "700", padding: "4px 10px", borderRadius: "12px", background: index === 0 ? "#EEF3FB" : "#F1ECFA", color: index === 0 ? "#003C8F" : "#6D3FC0" }}>{track}</span>)}
                <span style={{ color: "#9CA3AF" }}>→</span>
                <span style={{ fontSize: "12px", fontWeight: "700", padding: "4px 10px", borderRadius: "12px", background: "#FFF4D6", color: "#92400E" }}>{v.profileCareer}</span>
              </div>
              <div style={{ borderTop: "1px solid #EEF1F5", paddingTop: "12px", display: "flex", flexDirection: "column", gap: "6px" }}>
                <div style={{ display: "flex", alignItems: "center" }}>
                  <b style={{ fontSize: "12px", color: "#6B7280" }}>소개</b>
                  <span style={{ flex: "1" }}></span>
                  <button onClick={v.toggleReadme} style={{ border: "none", background: "none", color: "#003C8F", fontSize: "12px", fontWeight: "700", padding: "0" }}>{v.readmeBtn}</button>
                </div>
                {v.readmeView ? (<>
                  <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                    {(v.readme ?? []).map((l: any, i_l: number) => (
                      <Fragment key={i_l}>
                        <span style={{ fontSize: l.size, fontWeight: l.weight, color: l.color, lineHeight: "1.5" }}>{l.t}</span>
                      </Fragment>
                    ))}
                  </div>
                </>) : null}
                {v.readmeEdit ? (<>
                  <input value={v.nickname} onChange={v.setNickname} placeholder="부기홈 별명" aria-label="부기홈 별명" style={{ border: "1px solid #D9DEE6", borderRadius: "8px", padding: "8px", fontFamily: "inherit", fontSize: "13px" }} />
                  <textarea value={v.readmeText} onChange={v.setReadme} rows={6} style={{ border: "1px solid #D9DEE6", borderRadius: "8px", padding: "8px", fontFamily: "inherit", fontSize: "13px", resize: "vertical" }}></textarea>
                </>) : null}
                {v.introError && <span role="alert" style={{ fontSize: "12px", color: "#B91C1C" }}>{v.introError}</span>}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", background: "#111827", borderRadius: "12px", padding: "9px 12px" }}>
                <button onClick={v.togglePlay} aria-label={v.playLabel} style={{ width: "30px", height: "30px", borderRadius: "15px", border: "none", background: "#1ED760", color: "#111827", fontSize: "12px", fontWeight: "900", padding: "0" }}>{v.playIcon}</button>
                <span style={{ flex: "1", minWidth: "0", display: "flex", flexDirection: "column" }}>
                  <b style={{ fontSize: "12px", color: "#FFFFFF", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{v.song.t}</b>
                  <span style={{ fontSize: "11px", color: "#9CA3AF" }}>{v.song.a}</span>
                </span>
                <span style={{ fontSize: "10px", color: "#9CA3AF" }}>BGM</span>
              </div>
              <button onClick={v.editBgm} style={{ alignSelf: "flex-start", border: "none", background: "none", color: "#003C8F", fontSize: "12px", fontWeight: "700", padding: "0" }}>BGM 설정</button>
              {v.bgmEditing && <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <input value={v.bgmTitle} onChange={v.setBgmTitle} placeholder="곡/플레이리스트 제목" style={{ border: "1px solid #D9DEE6", borderRadius: "8px", padding: "7px 9px", fontFamily: "inherit", fontSize: "12px" }} />
                <input value={v.bgmUrl} onChange={v.setBgmUrl} placeholder="https://..." style={{ border: "1px solid #D9DEE6", borderRadius: "8px", padding: "7px 9px", fontFamily: "inherit", fontSize: "12px" }} />
                <button onClick={v.saveBgm} style={{ border: "none", background: "#003C8F", color: "#FFFFFF", fontSize: "12px", fontWeight: "700", padding: "7px", borderRadius: "8px" }}>저장</button>
              </div>}
              {v.introError && <span role="alert" style={{ fontSize: "12px", color: "#B91C1C" }}>{v.introError}</span>}
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <div style={{ display: "flex", alignItems: "center" }}>
                  <b style={{ fontSize: "12px", color: "#6B7280" }}>목표</b>
                  <span style={{ flex: "1" }}></span>
                  <button onClick={v.toggleAdd} style={{ border: "none", background: "none", color: "#003C8F", fontSize: "12px", fontWeight: "700", padding: "0" }}>+ 목표</button>
                </div>
                {(v.goals ?? []).map((g: any, i_g: number) => (
                  <Fragment key={i_g}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <div style={{ display: "flex", gap: "6px", alignItems: "center", fontSize: "13px" }}>
                        <span style={{ flex: "1", fontWeight: "700" }}>{g.t}</span>
                        <span style={{ fontSize: "11px", fontWeight: "700", padding: "2px 7px", borderRadius: "8px", background: g.dBg, color: g.dFg }}>{g.d}</span>
                        {g.increase && <button onClick={g.increase} aria-label={`${g.t} 진행률 10% 올리기`} style={{ border: "1px solid #D9DEE6", background: "#FFFFFF", borderRadius: "6px", fontSize: "11px" }}>+10%</button>}
                        {g.remove && <button onClick={g.remove} aria-label={`${g.t} 삭제`} style={{ border: "none", background: "none", color: "#B91C1C", fontSize: "11px" }}>삭제</button>}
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
                {v.adding ? (<>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px", background: "#F7F8FA", borderRadius: "10px", padding: "8px" }}>
                    <input value={v.gName} onChange={v.setGName} placeholder="목표 (예: SQLD 합격)" style={{ border: "1px solid #D9DEE6", borderRadius: "8px", padding: "7px 9px", fontFamily: "inherit", fontSize: "12px" }} />
                    <input type="date" value={v.gDate} onChange={v.setGDate} style={{ border: "1px solid #D9DEE6", borderRadius: "8px", padding: "6px 9px", fontFamily: "inherit", fontSize: "12px" }} />
                    <button onClick={v.addGoal} style={{ border: "none", background: "#003C8F", color: "#FFFFFF", fontSize: "12px", fontWeight: "700", padding: "7px", borderRadius: "8px" }}>추가</button>
                  </div>
                </>) : null}
                {v.goalError && <span role="alert" style={{ fontSize: "12px", color: "#B91C1C" }}>{v.goalError}</span>}
              </div>
              <div style={{ flex: "1" }}></div>
              <Go href="/v2/roadmap" style={{ textAlign: "center", border: "1px solid #003C8F", color: "#003C8F", fontSize: "14px", fontWeight: "700", padding: "11px", borderRadius: "10px" }}>내 로드맵</Go>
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
              <div style={{ display: "flex", alignItems: "center", gap: "10px", borderBottom: "1px solid #E5E9F0", paddingBottom: "10px" }}>
                <span style={{ fontSize: "16px", fontWeight: "700" }}>{v.displayName}의 부기홈</span>
                <span style={{ fontSize: "12px", color: "#6B7280" }}>{v.modeLabel}</span>
                <span style={{ flex: "1" }}></span>
                {v.showEditBtn ? (<>
                  <button onClick={v.startEdit} style={{ display: "flex", alignItems: "center", gap: "6px", border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#003C8F", fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "10px" }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#003C8F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                    </svg>방 꾸미기
                  </button>
                </>) : null}
                {v.editing ? (<>
                  <span style={{ display: "flex", gap: "6px" }}>
                    <button onClick={v.cancel} style={{ border: "none", background: "#F3F4F6", color: "#374151", fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "10px" }}>취소</button>
                    <button onClick={v.save} style={{ border: "none", background: "#003C8F", color: "#FFFFFF", fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "10px" }}>저장</button>
                  </span>
                </>) : null}
              </div>
              {v.isHome ? (<>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                    <b style={{ fontSize: "14px" }}>부기룸</b>
                    <span style={{ fontSize: "12px", color: "#6B7280" }}>{v.editing ? "저장 후 게시물이 연결된 오브젝트를 눌러 미리볼 수 있어요." : "게시물이 연결된 오브젝트를 올리거나 눌러 내용을 확인하세요."}</span>
                  </div>
                  <div data-boogi-room style={{ position: "relative", width: "760px", maxWidth: "100%", height: "420px", overflow: "visible" }}>
                    <div onPointerMove={v.move} onPointerUp={v.up} onPointerLeave={v.up} style={{ position: "relative", width: "100%", height: "100%", border: v.roomBorder, borderRadius: "8px", overflow: "hidden", background: "#FAF7F4", touchAction: "none" }}>
                      <svg width="760" height="420" viewBox="0 0 760 420" aria-hidden="true" style={{ position: "absolute", left: "0", top: "0" }}>
                      <polygon points="0,0 380,0 380,170 0,276" fill="#F4F6FA" />
                      <polygon points="380,0 760,0 760,276 380,170" fill="#EEF1F7" />
                      <polygon points="0,276 380,170 760,276 760,420 0,420" fill="#FAF7F4" />
                      <g stroke="#BEB9BE" strokeWidth="2">
                        <line x1="380" y1="0" x2="380" y2="170" />
                        <line x1="0" y1="276" x2="380" y2="170" />
                        <line x1="380" y1="170" x2="760" y2="276" />
                      </g>
                      </svg>
                      <img src="/v2/base_bookshelf.webp" alt="책장" style={{ position: "absolute", left: "120px", top: "8px", width: "165px", pointerEvents: "none" }} />
                      <img src="/v2/base_desk.webp" alt="책상" style={{ position: "absolute", left: "420px", top: "70px", width: "320px", pointerEvents: "none" }} />
                      <img src="/v2/char_female.png" alt="내 캐릭터" style={{ position: "absolute", left: "470px", top: "252px", width: "78px", pointerEvents: "none" }} />
                      {(v.placed ?? []).map((o: any, i_o: number) => (
                      <Fragment key={i_o}>
                        <button onPointerDown={o.down} onClick={o.pick} onMouseEnter={o.hover} onMouseLeave={o.leave} onFocus={o.hover} onBlur={o.leave} aria-label={`${o.label} 게시물 미리보기`} title={`${o.label} 게시물 미리보기`} style={{ position: "absolute", left: o.x, top: o.y, width: o.w, padding: "0", border: "none", background: "none", outline: o.ring, outlineOffset: "3px", borderRadius: "6px", cursor: o.cursor, filter: o.active ? "drop-shadow(0 0 5px rgba(44,130,201,.8))" : "none" }}>
                          <img src={o.img} alt="" draggable="false" style={{ display: "block", width: "100%", transform: o.flip, pointerEvents: "none" }} />
                        </button>
                      </Fragment>
                    ))}
                    {v.showPop ? (<>
                      <div style={{ position: "absolute", right: "14px", top: "14px", width: "250px", background: "#FFFFFF", border: "1px solid #D9DEE6", borderRadius: "12px", padding: "14px", boxShadow: "0 6px 18px rgba(0,22,79,.14)", display: "flex", flexDirection: "column", gap: "8px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <b style={{ fontSize: "14px" }}>{v.selLabel}</b>
                          <span style={{ fontSize: "10px", fontWeight: "700", padding: "2px 7px", borderRadius: "8px", background: "#F3F4F6", color: "#374151" }}>{v.selCat}</span>
                        </div>
                        <span style={{ fontSize: "11px", color: "#6B7280" }}>연결할 글</span>
                        {(v.postOpts ?? []).map((p: any, i_p: number) => (
                          <Fragment key={i_p}>
                            <button onClick={p.pick} style={{ display: "flex", alignItems: "center", gap: "8px", border: "none", textAlign: "left", background: p.bg, borderRadius: "8px", padding: "7px 8px" }}>
                              <span style={{ width: "16px", height: "16px", borderRadius: "8px", border: p.dot, background: p.fill, flexShrink: "0" }}></span>
                              <span style={{ fontSize: "12px", fontWeight: p.weight, color: p.fg }}>{p.title}</span>
                            </button>
                          </Fragment>
                        ))}
                        <button onClick={v.removeSel} disabled={v.removeDisabled} style={{ alignSelf: "flex-start", border: "none", background: "#FEF2F2", color: "#B91C1C", fontSize: "11px", fontWeight: "700", padding: "6px 10px", borderRadius: "8px", opacity: v.removeDisabled ? 0.5 : 1, cursor: v.removeDisabled ? "not-allowed" : "pointer" }}>방에서 빼기</button>
                        {v.removeDisabled && <span style={{ fontSize: "11px", color: "#6B7280" }}>오브젝트 제거 API가 없어 이 작업은 저장되지 않습니다.</span>}
                      </div>
                    </>) : null}
                  </div>
                  {v.roomError && <span role="alert" style={{ fontSize: "12px", color: "#B91C1C" }}>{v.roomError}</span>}
                  {v.tip && <div onMouseEnter={v.tip.keep} onMouseLeave={v.tip.leave} style={{ position: "absolute", left: v.tip.position?.left, top: v.tip.position?.top, width: v.tip.position?.width || "250px", maxHeight: v.tip.position?.maxHeight || "190px", overflowY: "auto", zIndex: 20, background: "#FFFFFF", border: "1px solid #D9DEE6", borderRadius: "12px", padding: "12px 14px", boxShadow: "0 6px 18px rgba(0,22,79,.14)", display: "flex", flexDirection: "column", gap: "6px" }}>
                    <span style={{ fontSize: "11px", color: "#6B7280" }}>{v.tip.category}{v.tip.date ? ` · ${v.tip.date}` : ""}</span>
                    <b style={{ fontSize: "14px", color: "#111827" }}>{v.tip.title}</b>
                    <span style={{ fontSize: "12px", color: "#374151", lineHeight: "1.5" }}>{v.tip.summary}</span>
                    <Go href="/v2/posts" style={{ alignSelf: "flex-end", fontSize: "12px", fontWeight: "700", color: "#003C8F" }}>게시글 보기</Go>
                  </div>}
                </div>
                  {v.editing ? (<>
                    <div style={{ background: "#F7F8FA", borderRadius: "12px", padding: "12px 14px", display: "flex", flexDirection: "column", gap: "10px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <b style={{ fontSize: "14px" }}>내 물건</b>
                        <span style={{ fontSize: "12px", color: "#6B7280" }}>3 / 18</span>
                        {v.trayNote && <span style={{ fontSize: "12px", color: "#6B7280" }}>{v.trayNote}</span>}
                        <span style={{ flex: "1" }}></span>
                        {(v.tcats ?? []).map((c: any, i_c: number) => (
                          <Fragment key={i_c}>
                            <button onClick={c.go} style={{ border: "none", fontSize: "11px", fontWeight: "700", padding: "5px 10px", borderRadius: "12px", background: c.bg, color: c.fg }}>{c.label}</button>
                          </Fragment>
                        ))}
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(9, minmax(0, 1fr))", gap: "8px" }}>
                        {(v.tray ?? []).map((t: any, i_t: number) => (
                          <Fragment key={i_t}>
                            <button onClick={t.add} aria-label={t.label} style={{ position: "relative", height: "72px", borderRadius: "10px", background: "#FFFFFF", border: t.border, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "2px", padding: "4px" }}>
                              <img src={t.img} alt="" style={{ width: "44px", height: "38px", objectFit: "contain", opacity: t.op }} />
                              <span style={{ fontSize: "10px", color: t.fg }}>{t.state}</span>
                            </button>
                          </Fragment>
                        ))}
                      </div>
                    </div>
                  </>) : null}
                  {v.notEditing ? (<>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <b style={{ fontSize: "14px" }}>게시글</b>
                        <span style={{ flex: "1" }}></span>
                        {(v.sorts ?? []).map((o: any, i_o: number) => (
                          <Fragment key={i_o}>
                            <button onClick={o.go} style={{ border: "none", fontSize: "12px", fontWeight: "700", padding: "5px 10px", borderRadius: "12px", background: o.bg, color: o.fg }}>{o.label}</button>
                          </Fragment>
                        ))}
                      </div>
                      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                        {(v.homePosts ?? []).map((p: any, i_p: number) => (
                          <Fragment key={i_p}>
                            <div style={{ flex: "1 1 220px", border: "1px solid #E5E9F0", borderRadius: "12px", padding: "12px 14px", display: "flex", gap: "8px", alignItems: "center" }}>
                              <Go href="/v2/posts" style={{ flex: "1", display: "flex", flexDirection: "column", gap: "4px" }}>
                                <span style={{ fontSize: "11px", color: "#6B7280" }}>{p.cat} · {p.date} · ♥ {p.likes}</span>
                                <b style={{ fontSize: "14px" }}>{p.title}</b>
                              </Go>
                              {v.manual ? (<>
                                <span style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                                  <button onClick={p.up} aria-label="앞으로" style={{ border: "1px solid #E5E9F0", background: "#FFFFFF", borderRadius: "6px", width: "26px", height: "22px", fontSize: "11px" }}>▲</button>
                                  <button onClick={p.down} aria-label="뒤로" style={{ border: "1px solid #E5E9F0", background: "#FFFFFF", borderRadius: "6px", width: "26px", height: "22px", fontSize: "11px" }}>▼</button>
                                </span>
                              </>) : null}
                            </div>
                          </Fragment>
                        ))}
                      </div>
                    </div>
                  </>) : null}
                </div>
              </>) : null}
              {v.isProfile ? (<>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "12px" }}>
                  <div style={{ background: "#F7F8FA", borderRadius: "12px", padding: "16px" }}>
                    <div style={{ fontSize: "12px", color: "#6B7280" }}>희망 진로</div>
                    <div style={{ fontSize: "18px", fontWeight: "700", marginTop: "4px" }}>{v.mockData ? "백엔드 개발자" : v.profileCareer}</div>
                  </div>
                  <div style={{ background: "#F7F8FA", borderRadius: "12px", padding: "16px" }}>
                    <div style={{ fontSize: "12px", color: "#6B7280" }}>트랙</div>
                    <div style={{ fontSize: "18px", fontWeight: "700", marginTop: "4px" }}>{v.mockData ? "웹공학 · 빅데이터" : v.profileTracks.join(" · ") || "미설정"}</div>
                  </div>
                  <div style={{ background: "#F7F8FA", borderRadius: "12px", padding: "16px" }}>
                    <div style={{ fontSize: "12px", color: "#6B7280" }}>한 줄 소개</div>
                    <div style={{ fontSize: "15px", fontWeight: "700", marginTop: "4px" }}>{v.mockData ? "3학년 계획을 아직 못 세웠어요" : v.profileIntro || "미설정"}</div>
                  </div>
                  <div style={{ background: "#F7F8FA", borderRadius: "12px", padding: "16px" }}>
                    <div style={{ fontSize: "12px", color: "#6B7280" }}>졸업 후 5년 (목업 · TODO: 진로 계획 연동)</div>
                    <div style={{ fontSize: "15px", fontWeight: "700", marginTop: "4px" }}>백엔드 신입 → 클라우드 자격증</div>
                  </div>
                </div>
              </>) : null}
              {v.isRoad ? (<>
                <p>목업 로드맵입니다. (TODO: 로드맵 조회 연동)</p>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <div style={{ background: "#F7F8FA", borderRadius: "12px", padding: "12px 14px", display: "flex", flexDirection: "column", gap: "8px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <b style={{ fontSize: "14px" }}>3학년 1학기 · 계획</b>
                      <span style={{ fontSize: "12px", color: "#6B7280" }}>15학점</span>
                    </div>
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                      <span style={{ fontSize: "12px", padding: "5px 10px", borderRadius: "10px", background: "#FFFFFF", border: "1px solid #E5E9F0" }}>웹프레임워크1</span>
                      <span style={{ fontSize: "12px", padding: "5px 10px", borderRadius: "10px", background: "#FFFFFF", border: "1px solid #E5E9F0" }}>웹서버프로그래밍</span>
                      <span style={{ fontSize: "12px", padding: "5px 10px", borderRadius: "10px", background: "#FFFFFF", border: "1px solid #E5E9F0" }}>데이터베이스설계</span>
                      <span style={{ fontSize: "12px", padding: "5px 10px", borderRadius: "10px", background: "#FFFFFF", border: "1px solid #E5E9F0" }}>빅데이터프로그래밍</span>
                      <span style={{ fontSize: "12px", padding: "5px 10px", borderRadius: "10px", background: "#FFFFFF", border: "1px solid #E5E9F0" }}>인공지능</span>
                    </div>
                  </div>
                  <Go href="/v2/roadmap" style={{ alignSelf: "flex-start", background: "#003C8F", color: "#FFFFFF", fontSize: "14px", fontWeight: "700", padding: "11px 18px", borderRadius: "10px" }}>로드맵 열기</Go>
                </div>
              </>) : null}
              {v.isAct ? (<>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {(v.acts ?? []).map((p: any, i_p: number) => (
                    <Fragment key={i_p}>
                      <Go href="/v2/posts" style={{ border: "1px solid #E5E9F0", borderRadius: "12px", padding: "12px 14px", display: "flex", flexDirection: "column", gap: "6px" }}>
                        <span style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                          <span style={{ fontSize: "11px", fontWeight: "700", padding: "3px 8px", borderRadius: "8px", background: "#F3F4F6", color: "#374151" }}>{p.cat}</span>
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
                  <Go href="/v2/posts/write" style={{ alignSelf: "flex-start", border: "1px solid #003C8F", color: "#003C8F", fontSize: "14px", fontWeight: "700", padding: "10px 16px", borderRadius: "10px" }}>글쓰기</Go>
                </div>
              </>) : null}
              {v.isGuest ? (<>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {v.questionsError && <p role="alert" style={{ margin: 0, fontSize: "12px", color: "#B91C1C" }}>{v.questionsError}</p>}
                  <div style={{ display: "flex", gap: "6px" }}>
                    {(v.qtabs ?? []).map((o: any, i_o: number) => (
                      <Fragment key={i_o}>
                        <button onClick={o.go} style={{ border: "none", fontSize: "12px", fontWeight: "700", padding: "6px 11px", borderRadius: "12px", background: o.bg, color: o.fg }}>{o.label}</button>
                      </Fragment>
                    ))}
                    <span style={{ flex: "1" }}></span>
                    <span style={{ fontSize: "12px", color: "#6B7280" }}>♥ 좋아요 {v.likes}</span>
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
                            <span style={{ fontSize: "13px", color: "#374151" }}>{q.a}</span>
                          </div>
                        </>) : null}
                        {q.open ? (<>
                          <div style={{ display: "flex", gap: "8px" }}>
                            <label htmlFor={q.fid} style={{ position: "absolute", left: "-9999px" }}>답변</label>
                            <input id={q.fid} value={q.draft} onChange={q.set} placeholder="답변 쓰기" style={{ flex: "1", border: "1px solid #D9DEE6", borderRadius: "10px", padding: "9px 12px", fontFamily: "inherit", fontSize: "13px" }} />
                            <button onClick={q.send} style={{ border: "none", background: "#003C8F", color: "#FFFFFF", fontWeight: "700", borderRadius: "10px", padding: "0 14px", fontSize: "13px" }}>답변</button>
                            <button onClick={q.hide} style={{ border: "none", background: "#F3F4F6", color: "#4B5563", fontWeight: "700", borderRadius: "10px", padding: "0 12px", fontSize: "13px" }}>숨기기</button>
                          </div>
                        </>) : null}
                      </div>
                    </Fragment>
                  ))}
                </div>
              </>) : null}
              {v.isSet ? (<>
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {v.privacyError && <p role="alert" style={{ margin: 0, fontSize: "12px", color: "#B91C1C" }}>{v.privacyError}</p>}
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <b style={{ fontSize: "14px" }}>부기홈 공개</b>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      {(v.vis ?? []).map((v: any, i_v: number) => (
                        <Fragment key={i_v}>
                          <button onClick={v.go} style={{ border: v.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: v.bg, color: v.fg }}>{v.label}</button>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <b style={{ fontSize: "14px" }}>보이는 이름</b>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      {(v.names ?? []).map((v: any, i_v: number) => (
                        <Fragment key={i_v}>
                          <button onClick={v.go} style={{ border: v.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: v.bg, color: v.fg }}>{v.label}</button>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <b style={{ fontSize: "14px" }}>항목별 공개</b>
                    <div style={{ display: "grid", gridTemplateColumns: "110px repeat(3, minmax(0, 1fr))", gap: "4px 6px", alignItems: "center", fontSize: "12px" }}>
                      <span></span>
                      <span style={{ color: "#6B7280", textAlign: "center" }}>전체</span>
                      <span style={{ color: "#6B7280", textAlign: "center" }}>같은 트랙</span>
                      <span style={{ color: "#6B7280", textAlign: "center" }}>나만</span>
                      {(v.pvRows ?? []).map((r: any, i_r: number) => (
                        <Fragment key={i_r}>
                          <span style={{ fontSize: "13px", fontWeight: "700" }}>{r.k}</span>
                          {(r.opts ?? []).map((o: any, i_o: number) => (
                            <Fragment key={i_o}>
                              <button onClick={o.go} aria-label={o.aria} aria-pressed={o.on} style={{ height: "28px", borderRadius: "8px", border: o.border, background: o.bg, color: o.fg, fontSize: "12px", fontWeight: "700" }}>{o.mark}</button>
                            </Fragment>
                          ))}
                        </Fragment>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <b style={{ fontSize: "14px" }}>자동 보호</b>
                    {(v.guards ?? []).map((g: any, i_g: number) => (
                      <Fragment key={i_g}>
                        <button onClick={g.go} disabled={g.disabled} style={{ display: "flex", gap: "10px", alignItems: "center", border: "1px solid #E5E9F0", background: "#FFFFFF", borderRadius: "10px", padding: "9px 12px", textAlign: "left", opacity: g.disabled ? 0.65 : 1 }}>
                          <span style={{ width: "34px", height: "20px", borderRadius: "10px", background: g.track, position: "relative", flexShrink: "0" }}>
                            <span style={{ position: "absolute", top: "2px", left: g.knob, width: "16px", height: "16px", borderRadius: "8px", background: "#FFFFFF" }}></span>
                          </span>
                          <span style={{ display: "flex", flexDirection: "column" }}>
                            <b style={{ fontSize: "13px" }}>{g.t}</b>
                            <span style={{ fontSize: "12px", color: "#6B7280" }}>{g.d}</span>
                          </span>
                        </button>
                      </Fragment>
                    ))}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <b style={{ fontSize: "14px" }}>미리보기 (목업 · TODO: 공개 프로필 연동)</b>
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                      {(v.viewers ?? []).map((v: any, i_v: number) => (
                        <Fragment key={i_v}>
                          <button onClick={v.go} style={{ border: v.border, fontSize: "12px", fontWeight: "700", padding: "6px 11px", borderRadius: "14px", background: v.bg, color: v.fg }}>{v.label}</button>
                        </Fragment>
                      ))}
                    </div>
                    <div style={{ border: "1px solid #E5E9F0", borderRadius: "12px", padding: "12px 14px", display: "flex", flexDirection: "column", gap: "4px", background: "#F7F8FA" }}>
                      <b style={{ fontSize: "15px" }}>{v.pv.name}</b>
                      {(v.pv.lines ?? []).map((l: any, i_l: number) => (
                        <Fragment key={i_l}>
                          <span style={{ fontSize: "13px", color: l.c }}>{l.t}</span>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <b style={{ fontSize: "14px" }}>로드맵 가져가기 허용</b>
                    <button onClick={v.toggleFork} style={{ alignSelf: "flex-start", border: "none", fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: v.forkBg, color: v.forkFg }}>{v.forkLabel}</button>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <b style={{ fontSize: "14px" }}>캐릭터</b>
                    <span style={{ fontSize: "13px", color: "#4B5563" }}>여학생 · 학적 정보 기준</span>
                  </div>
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
      </main>
    </div>
  );
}
