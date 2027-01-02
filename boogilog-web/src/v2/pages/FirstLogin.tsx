/* eslint-disable @typescript-eslint/no-explicit-any */
import PdfImport from "../PdfImport";
import SourceNote from "../SourceNote";
import { Fragment } from "react";
import { useLogic } from "../runtime";
import { useNavigate } from "react-router-dom";
import V2Header from "../V2Header";
import { liveMock } from "../ui";
import { Go } from "../Go";
import FirstLoginLogic from "./FirstLogin.logic";
import FirstLoginLiveLogic from "./FirstLogin.live";
import { liveApi } from "../../pages/auth/authApi";
import { ui } from "../ui";

export default function FirstLoginPage() {
  const v: any = useLogic(liveApi ? FirstLoginLiveLogic : FirstLoginLogic, { navigate: useNavigate() });
  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#F5F7FA", minHeight: "100vh" }}>
      <V2Header mock={liveMock()} variant={v.editMode ? "user" : "bare"} active="" />
      <main style={{ maxWidth: "1240px", margin: "0 auto", padding: "28px 24px 64px", display: "flex", flexDirection: "column", gap: "18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <h1 style={{ margin: "0", fontSize: "26px", fontWeight: "900" }}>{v.editMode ? "학적 정보 수정" : "처음 시작하기"}</h1>
          <span style={{ fontSize: "14px", color: "#6B7280" }}>{v.gradeLabel} · {v.stepNo} / {v.stepTotal}</span>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          {(v.steps ?? []).map((t: any, i_t: number) => (
            <Fragment key={i_t}>
              <div style={{ flex: "1", display: "flex", flexDirection: "column", gap: "6px" }}>
                <div style={{ height: "6px", borderRadius: "3px", background: t.bar }}></div>
                <span style={{ fontSize: "13px", fontWeight: t.w, color: t.fg }}>{t.n}. {t.label}</span>
              </div>
            </Fragment>
          ))}
        </div>
        <section style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "20px", padding: "28px 32px", display: "flex", flexDirection: "column", gap: "18px", minHeight: "420px" }}>
          {v.live && v.loading && <div role="status" style={ui.notice}>학적 정보를 불러오는 중</div>}
          {v.error && <div role="alert" style={ui.error}>{v.error}</div>}
          {v.isInfo ? (<>
            {v.live && <PdfImport firstRun onParsed={v.fillPdf} onDone={v.refreshSaved} />}
            <div style={{ display: "flex", gap: "32px", flexWrap: "wrap" }}>
              <div style={{ flex: "2 1 460px", display: "flex", flexDirection: "column", gap: "16px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <b style={{ fontSize: "14px" }}>학년</b>
                  <div style={{ display: "flex", gap: "8px" }}>
                    {(v.grades ?? []).map((c: any, i_c: number) => (
                      <Fragment key={i_c}>
                        <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
                      </Fragment>
                    ))}
                  </div>
                </div>
                {v.live && <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <b style={{ fontSize: "14px" }}>학적 상태</b>
                  <div style={{ display: "flex", gap: "8px" }}>
                    {(v.enrolls ?? []).map((c: any, i_c: number) => (
                      <button key={i_c} onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
                    ))}
                  </div>
                  {v.enrollNote && <span style={{ fontSize: "12px", color: "#6B7280" }}>{v.enrollNote}</span>}
                </div>}
                <div style={{ display: "grid", gridTemplateColumns: `repeat(${v.live ? 3 : 2}, minmax(0, 1fr))`, gap: "12px" }}>
                  <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "13px", fontWeight: "700" }}>이름
                    <input readOnly={v.live} value={v.name} onChange={v.setName} style={{ border: "1px solid #D9DEE6", borderRadius: "10px", padding: "11px 12px", fontFamily: "inherit", fontSize: "14px", fontWeight: "400" }} />
                  </label>
                  <label style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "13px", fontWeight: "700" }}>학번
                    <input value={v.sid} onChange={v.setSid} inputMode="numeric" style={{ border: "1px solid #D9DEE6", borderRadius: "10px", padding: "11px 12px", fontFamily: "inherit", fontSize: "14px", fontWeight: "400" }} />
                    {v.sidYear && <span style={{ fontSize: "12px", fontWeight: "400", color: "#6B7280" }}>{v.sidYear}</span>}
                  </label>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <b style={{ fontSize: "14px" }}>학부·학과</b>
                  {v.deptGroups ? (v.deptGroups as any[]).map((g: any) => (
                    <div key={g.college} style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      <span style={{ fontSize: "12px", fontWeight: "700", color: "#6B7280" }}>{g.college}</span>
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        {g.chips.map((c: any, i_c: number) => (
                          <button key={i_c} onClick={c.go} aria-pressed={c.bg === "#111827" || undefined} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
                        ))}
                      </div>
                    </div>
                  )) : <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    {(v.depts ?? []).map((c: any, i_c: number) => (
                      <Fragment key={i_c}>
                        <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
                      </Fragment>
                    ))}
                  </div>}
                </div>
                {v.hasTrack ? (<>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "12px" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      <b style={{ fontSize: "14px" }}>1트랙</b>
                      {v.live ? <select aria-label="1트랙" value={v.t1Id} onChange={v.setT1} style={ui.input}>{(v.t1Opts ?? []).map((o: any) => <option key={o.id} value={o.id}>{o.name}</option>)}</select> : <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                        {(v.t1s ?? []).map((c: any, i_c: number) => (
                          <Fragment key={i_c}>
                            <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
                          </Fragment>
                        ))}
                      </div>}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      <b style={{ fontSize: "14px" }}>2트랙</b>
                      {v.live ? <select aria-label="2트랙" value={v.t2Id} onChange={v.setT2} style={ui.input}>{(v.t2Opts ?? []).map((o: any) => <option key={o.id} value={o.id}>{o.name}</option>)}</select> : <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                        {(v.t2s ?? []).map((c: any, i_c: number) => (
                          <Fragment key={i_c}>
                            <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
                          </Fragment>
                        ))}
                      </div>}
                    </div>
                  </div>
                </>) : null}
                {v.noTrack ? (<>
                  <span style={{ fontSize: "13px", color: "#6B7280" }}>트랙 · 다음 단계에서 추천</span>
                </>) : null}
              </div>
              <div style={{ flex: "1 1 220px", display: "flex", flexDirection: "column", gap: "10px" }}>
                <b style={{ fontSize: "14px" }}>성별</b>
                <div style={{ display: "flex", gap: "8px" }}>
                  {(v.genders ?? []).map((c: any, i_c: number) => (
                    <Fragment key={i_c}>
                      <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
                    </Fragment>
                  ))}
                </div>
                <div style={{ background: "#F7F8FA", borderRadius: "14px", padding: "12px 0", display: "flex", justifyContent: "center" }}>
                  <img src={v.charImg} alt="" style={{ height: "150px" }} />
                </div>
              </div>
            </div>
          </>) : null}
          {v.isInterest ? (<>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <b style={{ fontSize: "15px" }}>관심 분야 (여러 개)</b>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {(v.ints ?? []).map((c: any, i_c: number) => (
                  <Fragment key={i_c}>
                    <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
                  </Fragment>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <b style={{ fontSize: "15px" }}>희망 진로</b>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {(v.careers ?? []).map((c: any, i_c: number) => (
                  <Fragment key={i_c}>
                    <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
                  </Fragment>
                ))}
                {v.careerMore && <button onClick={v.showMoreCareers} style={ui.ghost}>전체 {v.careerCount}개 보기</button>}
              </div>
            </div>
            {v.live && <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}><input aria-label="희망 진로 직접 입력" value={v.careerText} onChange={v.setCareerText} placeholder="희망 진로 직접 입력" style={{ ...ui.input, flex: "1 1 240px", maxWidth: "360px" }} /><button disabled={v.busy} onClick={v.suggest} style={ui.outline}>{v.busy ? "추천 중" : "관심 분야로 진로 추천"}</button></div>}
            {v.live && (v.sugChips ?? []).length > 0 && <div style={{ display: "flex", flexDirection: "column", gap: "8px", background: "#F4F8FE", borderRadius: "12px", padding: "12px 14px" }}>
              <b style={{ fontSize: "13px", color: "#003C8F" }}>{v.sugAi ? "AI 추천 진로 · 트랙가이드북 진로 중에서 관심 분야에 맞게" : "추천 진로 · 관심 분야·트랙가이드북 기준"}</b>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {(v.sugChips ?? []).map((c: any, i_c: number) => (
                  <button key={i_c} onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
                ))}
              </div>
              {(v.sugList ?? []).filter((x: any) => x.why).slice(0, 6).map((x: any, i: number) => <span key={i} style={{ fontSize: "12px", color: "#374151" }}><b>{x.c}</b> · {String(x.why).replace(/^AI 추천 · /, "")}</span>)}
            </div>}
            {<div style={{ display: "flex", flexDirection: "column", gap: "8px", background: "#F7F8FA", borderRadius: "12px", padding: "12px 14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <b style={{ fontSize: "13px" }}>흥미유형</b>
                <span style={{ fontSize: "12px", color: "#6B7280" }}>고용24 직업선호도검사 · 선택 · 2개까지</span>
                <span style={{ flex: "1" }}></span>
                <Go href="https://www.work24.go.kr" style={{ fontSize: "12px", color: "#003C8F", fontWeight: "700" }}>고용24에서 검사</Go>
              </div>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                {(v.hol ?? []).map((c: any, i_c: number) => (
                  <Fragment key={i_c}>
                    <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
                  </Fragment>
                ))}
              </div>
            </div>}
          </>) : null}
          {v.isRec ? (<>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <b style={{ fontSize: "15px" }}>추천 트랙</b>
              <span style={{ fontSize: "12px", color: "#6B7280" }}>{v.live ? "서버 추천 결과" : "관심 분야 30 · 흥미유형 20 · 같은 진로 학우 30 · 들은 과목 20"}</span>
              <span style={{ flex: "1" }}></span>
              {v.live ? <button onClick={v.compare} style={{ border: "none", background: "none", fontSize: "13px", color: "#003C8F", fontWeight: "700", cursor: "pointer" }}>자세히 비교</button> : <Go href="/v2/track" style={{ fontSize: "13px", color: "#003C8F", fontWeight: "700" }}>자세히 비교</Go>}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "12px" }}>
              {(v.recs ?? []).map((r: any, i_r: number) => (
                <Fragment key={i_r}>
                  <button onClick={r.go} style={{ textAlign: "left", border: r.border, background: "#FFFFFF", borderRadius: "14px", padding: "14px 16px", display: "flex", flexDirection: "column", gap: "6px" }}>
                    <span style={{ fontSize: "12px", fontWeight: "700", color: "#2C82C9" }}>{r.score == null ? "추천 조합" : r.rank+"위 · 일치 "+r.score+"%"}</span>
                    <b style={{ fontSize: "16px" }}>{r.name}</b>
                    <span style={{ fontSize: "12px", color: "#6B7280" }}>{r.why}</span>
                  </button>
                </Fragment>
              ))}
            </div>
            <span style={{ fontSize: "12px", color: "#6B7280" }}>{v.live?"선택한 트랙 조합으로 로드맵을 생성해요.":"트랙은 2학년 때 확정 · 지금은 관심 트랙으로 저장"}</span>
          </>) : null}
          {v.isCourses ? (<>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <b style={{ fontSize: "15px" }}>들은 과목 · 듣는 과목</b>
              <span style={{ fontSize: "12px", color: "#6B7280" }}>교육과정 기준 · 성적은 이수 입력에서</span>
              <span style={{ flex: "1" }}></span>
              {v.isFresh ? (<>
                <button onClick={v.none} style={{ border: "1px solid #D9DEE6", background: "#FFFFFF", color: "#374151", fontSize: "12px", fontWeight: "700", padding: "7px 12px", borderRadius: "10px" }}>아직 없음</button>
              </>) : null}
              <button onClick={v.checkAll} style={{ border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#003C8F", fontSize: "12px", fontWeight: "700", padding: "7px 12px", borderRadius: "10px" }}>이 학기 전부</button>
            </div>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {(v.sems ?? []).map((c: any, i_c: number) => (
                <Fragment key={i_c}>
                  <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
                </Fragment>
              ))}
            </div>
            {v.live && <div style={{ display: "flex", alignItems: "center", gap: "10px", background: v.termOver ? "#FEF2F2" : "#F4F8FE", borderRadius: "10px", padding: "10px 14px", position: "sticky", top: "8px", zIndex: 2 }}>
              <b style={{ fontSize: "14px", color: v.termOver ? "#B91C1C" : "#003C8F" }}>{v.termSum}</b>
              <span style={{ fontSize: "12px", color: "#6B7280" }}>{v.termOver ? "한 학기 최대 21학점을 넘었어요" : "한 학기 최대 21학점"}</span>
              <span style={{ flex: "1" }}></span>
              <span style={{ fontSize: "12px", color: "#374151", fontWeight: 700 }}>전체 {v.doneCount}과목 · {v.doneCredit}학점</span>
            </div>}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px" }}>
              {(v.courseRows ?? []).map((c: any, i_c: number) => (
                <Fragment key={i_c}>
                  <button onClick={c.go} style={{ display: "flex", gap: "10px", alignItems: "center", textAlign: "left", border: "1px solid #E5E9F0", background: c.bg, borderRadius: "10px", padding: "10px 12px" }}>
                    <span style={{ width: "18px", height: "18px", borderRadius: "5px", border: c.box, background: c.fill, color: "#FFFFFF", fontSize: "12px", display: "flex", alignItems: "center", justifyContent: "center" }}>{c.mark}</span>
                    <span style={{ flex: "1", fontSize: "14px" }}>{c.name}</span>
                    <span style={{ fontSize: "11px", color: "#6B7280" }}>{c.kind}</span>
                  </button>
                </Fragment>
              ))}
            </div>
            {v.live && v.geShow && <div style={{ display: "flex", flexDirection: "column", gap: "10px", background: "#F7F8FA", borderRadius: "12px", padding: "12px 14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <b style={{ fontSize: "14px" }}>교양 · {v.geTerm}</b>
                <span style={{ fontSize: "12px", color: "#6B7280" }}>교필 · 선필교 영역 · 일반교양</span>
              </div>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                {(v.geTabs ?? []).map((c: any, i_c: number) => (
                  <button key={i_c} onClick={c.go} style={{ border: c.border, fontSize: "12px", fontWeight: "700", padding: "6px 12px", borderRadius: "14px", background: c.bg, color: c.fg }}>{c.label}</button>
                ))}
              </div>
              {v.geSearch && <input aria-label="교양 과목 검색" value={v.geKw} onChange={v.setGeKw} placeholder="과목명 검색" style={{ ...ui.input, maxWidth: "320px" }} />}
              {v.geErr && <span role="alert" style={{ fontSize: "12px", color: "#B91C1C" }}>{v.geErr}</span>}
              {v.geLoading && <span style={{ fontSize: "12px", color: "#6B7280" }}>교양 과목 불러오는 중…</span>}
              {!v.geLoading && v.geEmpty && <span style={{ fontSize: "12px", color: "#6B7280" }}>검색 결과 없음</span>}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px", maxHeight: "300px", overflowY: "auto" }}>
                {(v.geRows ?? []).map((c: any, i_c: number) => (
                  <button key={i_c} onClick={c.go} style={{ display: "flex", gap: "10px", alignItems: "center", textAlign: "left", border: "1px solid #E5E9F0", background: c.bg, borderRadius: "10px", padding: "9px 12px" }}>
                    <span style={{ width: "18px", height: "18px", borderRadius: "5px", border: "1px solid #CBD2DC", background: c.fill, color: "#FFFFFF", fontSize: "12px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{c.mark}</span>
                    <span style={{ flex: "1", display: "flex", flexDirection: "column", gap: "2px" }}>
                      <span style={{ fontSize: "13px" }}>{c.name}</span>
                      <span style={{ fontSize: "11px", color: "#6B7280" }}>{c.meta}</span>
                    </span>
                  </button>
                ))}
              </div>
              {(v.geChosen ?? []).length > 0 && <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
                <span style={{ fontSize: "12px", color: "#374151", fontWeight: 700 }}>이 학기 교양</span>
                {(v.geChosen ?? []).map((c: any, i_c: number) => (
                  <button key={i_c} onClick={c.remove} aria-label={`${c.name} 빼기`} style={{ border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#003C8F", fontSize: "12px", fontWeight: 700, padding: "4px 10px", borderRadius: "12px" }}>{c.name} ×</button>
                ))}
              </div>}
            </div>}
            {v.live && v.otherShow && <div style={{ display: "flex", flexDirection: "column", gap: "10px", background: "#F7F8FA", borderRadius: "12px", padding: "12px 14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <b style={{ fontSize: "14px" }}>다른 학과·트랙 과목 · {v.geTerm}</b>
                <span style={{ fontSize: "12px", color: "#6B7280" }}>일반선택 기본</span>
              </div>
              <input aria-label="다른 과목 검색" value={v.otherKw} onChange={v.setOtherKw} placeholder="과목명 (2글자 이상)" style={{ ...ui.input, maxWidth: "320px" }} />
              {v.otherErr && <span role="alert" style={{ fontSize: "12px", color: "#B91C1C" }}>{v.otherErr}</span>}
              {v.otherBusy && <span style={{ fontSize: "12px", color: "#6B7280" }}>찾는 중…</span>}
              {v.otherNone && <span style={{ fontSize: "12px", color: "#6B7280" }}>검색 결과 없음 · 아래에 직접 넣기</span>}
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
                <input aria-label="목록에 없는 과목 이름" value={v.customName} onChange={v.setCustomName} placeholder="목록에 없는 과목 이름" style={{ ...ui.input, flex: "1 1 200px", maxWidth: "260px" }} />
                <select aria-label="학점" value={v.customCr} onChange={v.setCustomCr} style={ui.input}>{["1","2","3","4"].map(c => <option key={c} value={c}>{c}학점</option>)}</select>
                <button onClick={v.addCustom} disabled={!v.customName?.trim()} style={ui.outline}>직접 넣기</button>
              </div>
              {(v.otherRows ?? []).length > 0 && <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px", maxHeight: "260px", overflowY: "auto" }}>
                {(v.otherRows ?? []).map((c: any, i_c: number) => (
                  <button key={i_c} onClick={c.go} style={{ display: "flex", gap: "10px", alignItems: "center", textAlign: "left", border: "1px solid #E5E9F0", background: c.bg, borderRadius: "10px", padding: "9px 12px" }}>
                    <span style={{ width: "18px", height: "18px", borderRadius: "5px", border: "1px solid #CBD2DC", background: c.fill, color: "#FFFFFF", fontSize: "12px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{c.mark}</span>
                    <span style={{ flex: "1", display: "flex", flexDirection: "column", gap: "2px" }}>
                      <span style={{ fontSize: "13px" }}>{c.name}</span>
                      <span style={{ fontSize: "11px", color: "#6B7280" }}>{c.meta}</span>
                    </span>
                  </button>
                ))}
              </div>}
              {(v.otherChosen ?? []).length > 0 && <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
                <span style={{ fontSize: "12px", color: "#374151", fontWeight: 700 }}>이 학기 추가 과목</span>
                {(v.otherChosen ?? []).map((c: any, i_c: number) => (
                  <span key={i_c} style={{ display: "inline-flex", gap: "4px", alignItems: "center", border: "1px solid #C9D6EA", background: "#FFFFFF", borderRadius: "12px", padding: "2px 4px 2px 10px", fontSize: "12px", color: "#003C8F", fontWeight: 700 }}>
                    {c.name}
                    <select aria-label={`${c.name} 이수구분`} value={c.cat} onChange={c.setCat} style={{ border: "none", background: "#F4F8FE", borderRadius: "8px", fontSize: "11px", padding: "2px 4px" }}>{["일선", "전기", "전필", "전선", "교양"].map(x => <option key={x} value={x}>{x}</option>)}</select>
                    <button onClick={c.remove} aria-label={`${c.name} 빼기`} style={{ border: "none", background: "none", color: "#003C8F", fontWeight: 700, cursor: "pointer" }}>×</button>
                  </span>
                ))}
              </div>}
            </div>}
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              {!v.live && <><b style={{ fontSize: "13px" }}>비교과 포인트</b>
              <span style={{ fontSize: "12px", color: "#6B7280" }}>선택</span>
              <input value={v.pts} onChange={v.setPts} placeholder="0" style={{ width: "90px", border: "1px solid #D9DEE6", borderRadius: "10px", padding: "8px 10px", fontFamily: "inherit", fontSize: "14px" }} />
              <span style={{ fontSize: "13px", color: "#374151" }}>P</span></>}
              <span style={{ flex: "1" }}></span>
              <span style={{ fontSize: "13px", color: "#003C8F", fontWeight: "700" }}>{v.doneCount}과목 · {v.doneCredit}학점</span>
            </div>
          </>) : null}
          {v.isCareer ? (<>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <b style={{ fontSize: "15px" }}>희망 진로</b>
              <span style={{ fontSize: "12px", color: "#6B7280" }}>{v.trackPair} 학우들이 많이 고른 순</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {(v.popCareers ?? []).map((c: any, i_c: number) => (
                <Fragment key={i_c}>
                  <button onClick={c.go} style={{ display: "flex", gap: "12px", alignItems: "center", border: c.border, background: "#FFFFFF", borderRadius: "12px", padding: "10px 14px", textAlign: "left" }}>
                    <b style={{ width: "150px", fontSize: "14px" }}>{c.n}</b>
                    <div style={{ flex: "1", height: "6px", background: "#EEF1F5", borderRadius: "3px", overflow: "hidden" }}>
                      <div style={{ height: "6px", width: c.w, background: "#2C82C9" }}></div>
                    </div>
                    <span style={{ width: "44px", fontSize: "12px", color: "#6B7280", textAlign: "right" }}>{c.w}</span>
                  </button>
                </Fragment>
              ))}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <b style={{ fontSize: "13px" }}>관심 키워드로 찾기</b>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                {(v.kw ?? []).map((c: any, i_c: number) => (
                  <Fragment key={i_c}>
                    <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
                  </Fragment>
                ))}
              </div>
              {v.live && <>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}><input aria-label="희망 진로 직접 입력" value={v.careerText} onChange={v.setCareerText} placeholder="희망 진로 직접 입력" style={{ ...ui.input, flex: "1 1 240px", maxWidth: "360px" }} /><button disabled={v.busy} onClick={v.suggest} style={ui.outline}>키워드로 진로 추천</button></div>
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>{(v.sugChips ?? []).map((c: any) => <button key={c.label} onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>)}</div>
              </>}
            </div>
          </>) : null}
          {v.isDone ? (<>
            <div style={{ display: "flex", gap: "28px", flexWrap: "wrap", alignItems: "center" }}>
              <img src={v.charImg} alt="" style={{ height: "200px" }} />
              <div style={{ flex: "1 1 420px", display: "flex", flexDirection: "column", gap: "12px" }}>
                <h2 style={{ margin: "0", fontSize: "24px", fontWeight: "900" }}>{v.name}의 첫 로드맵</h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", border: "1px solid #E5E9F0", borderRadius: "12px", overflow: "hidden" }}>
                  {(v.summary ?? []).map((m: any, i_m: number) => (
                    <Fragment key={i_m}>
                      <div style={{ padding: "12px 14px", display: "flex", flexDirection: "column", gap: "4px", borderRight: "1px solid #EEF1F5" }}>
                        <span style={{ fontSize: "12px", color: "#6B7280" }}>{m.k}</span>
                        <b style={{ fontSize: "16px" }}>{m.v}</b>
                      </div>
                    </Fragment>
                  ))}
                </div>
                <div style={{ display: "flex", gap: "10px", alignItems: "center", background: "#F7F8FA", borderRadius: "12px", padding: "10px 14px" }}>
                  <b style={{ fontSize: "13px" }}>부기홈 공개</b>
                  <div style={{ display: "flex", gap: "6px" }}>
                    {(v.visOpts ?? []).map((c: any, i_c: number) => (
                      <Fragment key={i_c}>
                        <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
                      </Fragment>
                    ))}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  <Go href="/v2/roadmap" style={{ background: "#003C8F", color: "#FFFFFF", fontSize: "15px", fontWeight: "700", padding: "12px 20px", borderRadius: "12px" }}>로드맵 보기</Go>
                  {v.upper ? (<>
                    <Go href="/v2/explore" style={{ border: "1px solid #003C8F", color: "#003C8F", fontSize: "15px", fontWeight: "700", padding: "11px 20px", borderRadius: "12px" }}>같은 트랙 학우 로드맵</Go>
                  </>) : null}
                  <Go href="/v2/home" style={{ border: "1px solid #C9D6EA", color: "#374151", fontSize: "15px", fontWeight: "700", padding: "11px 20px", borderRadius: "12px" }}>내 부기홈</Go>
                </div>
              </div>
            </div>
          </>) : null}
        </section>
        <div style={{ display: "flex", gap: "10px" }}>
          {v.canBack ? (<>
            <button disabled={v.busy} onClick={v.back} style={{ border: "1px solid #D9DEE6", background: "#FFFFFF", color: "#374151", fontSize: "15px", fontWeight: "700", padding: "12px 22px", borderRadius: "12px" }}>이전</button>
          </>) : null}
          <span style={{ flex: "1" }}></span>
          {v.canNext ? (<>
            <button disabled={v.loading||v.busy} onClick={v.next} style={{ border: "none", background: v.busy ? "#4A6FA8" : "#003C8F", color: "#FFFFFF", fontSize: "15px", fontWeight: "700", padding: "12px 26px", borderRadius: "12px", display: "flex", alignItems: "center", gap: "8px" }}>{v.busy && <span className="v2-spin v2-spinner" style={{ borderColor: "rgba(255,255,255,.35)", borderTopColor: "#FFFFFF" }} />}{v.nextLabel}</button>
          </>) : null}
        </div>
      <SourceNote k="start" />
      </main>
    </div>
  );
}
