import { useEffect, useRef, useState } from "react";
import RoadmapBoard from "./RoadmapBoard";
import { capstoneMessages, createRoadmap, fetchAcademicSummary, fetchRoadmap, fetchRoadmapCheck, fetchRoadmapDetail, liveRoadmap, persistRoadmapEdit, savePostgradPlan } from "./roadmapApi";
import { fetchCurriculum } from "./advisingApi";
import type { AcademicSummary, CourseOption, RoadmapCreationMode, RoadmapDetail, RoadmapEdit, RoadmapPlan } from "./roadmapApi";

type Props = {
  entry: string; track: string; credits: number; completed: string[];
  unitId: string; postgradPlan: string | null; saveMockPostgradPlan: (value: string) => void;
  editedPlan: RoadmapPlan | null;
  updatePlan: (update: (previous: RoadmapPlan) => RoadmapPlan, initial: RoadmapPlan) => void;
  resetPlan: () => void;
};

// 검사·부족분의 세부 DTO가 명세에 없으므로 확인된 메시지를 표시하고 나머지는 원문을 보존한다.
function DiagnosticResult({ value }: { value: unknown }) {
  if (value == null) return <p>서버 응답에 검사 항목이 없어요.</p>;
  if (Array.isArray(value)) {
    if (value.length === 0) return <p>표시할 항목이 없어요.</p>;
    return <ul className="ap-diagnostic-list">{value.map((item, index) => <li key={index}><DiagnosticResult value={item} /></li>)}</ul>;
  }
  if (typeof value === "object") {
    const result = value as Record<string, unknown>;
    const severity = result.severity ?? result.level;
    const labels: Record<string, string> = { ERROR: "오류", WARNING: "경고", WARN: "경고", INFO: "안내" };
    if (typeof result.message === "string") return <div>{typeof severity === "string" && <strong>{labels[severity] ?? severity} · </strong>}{result.message}</div>;
    return <dl className="ap-diagnostic-values">{Object.entries(result).map(([key, item]) => <div key={key}><dt>{key}</dt><dd><DiagnosticResult value={item} /></dd></div>)}</dl>;
  }
  return <span>{String(value)}</span>;
}

function PostgradEditor({ value, busy, save }: { value: string; busy: boolean; save: (value: string) => Promise<void> }) {
  const [draft, setDraft] = useState(value);
  const [message, setMessage] = useState("");
  return <section className="dashboard-card ap-input ap-postgrad"><h2>졸업 후 5년 계획</h2>
    <form onSubmit={async event => { event.preventDefault(); setMessage(""); try { await save(draft); setMessage("저장했어요."); } catch (error) { setMessage(error instanceof Error ? error.message : "저장 실패"); } }}>
      <textarea aria-label="졸업 후 5년 계획" rows={6} maxLength={2000} placeholder="졸업 후 5년간 이루고 싶은 목표와 계획을 작성하세요." value={draft} disabled={busy} onChange={event => { setDraft(event.target.value); setMessage(""); }} />
      <div className="ap-split"><p role="status">{message}</p><button className="ap-button ap-primary" disabled={busy || draft === value} type="submit">계획 저장</button></div>
    </form></section>;
}

export default function RoadmapScreen({ entry, track, credits, completed, unitId, postgradPlan, saveMockPostgradPlan, editedPlan, updatePlan, resetPlan }: Props) {
  const [detail, setDetail] = useState<RoadmapDetail | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [courseError, setCourseError] = useState("");
  const [summary, setSummary] = useState<AcademicSummary | null>(null);
  const [summaryError, setSummaryError] = useState("");
  const [mode, setMode] = useState<RoadmapCreationMode>("RECOMMENDED");
  const [creditsPerSemester, setCreditsPerSemester] = useState("18");
  const [check, setCheck] = useState<{ detail: RoadmapDetail; value: unknown; error: string } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchRoadmap(unitId, controller.signal)
      .then(data => { if (!controller.signal.aborted) { setDetail(data); setReady(true); } })
      .catch(reason => { if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "로드맵 조회 실패"); });
    fetchCurriculum(unitId, controller.signal)
      .then(data => { if (!controller.signal.aborted) setCourses(data); })
      .catch(reason => { if (!controller.signal.aborted) setCourseError(reason instanceof Error ? reason.message : "과목 검색 실패"); });
    if (liveRoadmap) fetchAcademicSummary(controller.signal)
      .then(data => { if (!controller.signal.aborted) setSummary(data); })
      .catch(reason => { if (!controller.signal.aborted) setSummaryError(reason instanceof Error ? reason.message : "학업 현황 조회 실패"); });
    return () => controller.abort();
  }, [unitId, attempt]);

  useEffect(() => {
    if (!liveRoadmap || !detail || !ready) return;
    const controller = new AbortController();
    fetchRoadmapCheck(detail.id, controller.signal)
      .then(value => { if (!controller.signal.aborted) setCheck({ detail, value, error: "" }); })
      .catch(reason => { if (!controller.signal.aborted) setCheck({ detail, value: null, error: reason instanceof Error ? reason.message : "검사 결과 조회 실패" }); });
    return () => controller.abort();
  }, [detail, ready]);

  function refresh() { setReady(false); setError(""); setCourseError(""); setSummaryError(""); setAttempt(value => value + 1); }

  async function create() {
    if (lock.current) return;
    lock.current = true; setBusy(true);
    try { await createRoadmap(mode, Number(creditsPerSemester), unitId); refresh(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "로드맵 생성 실패"); }
    finally { lock.current = false; setBusy(false); }
  }

  async function edit(updater: (previous: RoadmapPlan) => RoadmapPlan, action: RoadmapEdit): Promise<void> {
    if (!detail || lock.current) throw new Error("로드맵을 저장 중이에요.");
    if (!liveRoadmap) { updatePlan(updater, detail.plan); return; }
    lock.current = true; setBusy(true);
    try {
      await persistRoadmapEdit(detail.id, action);
      try {
        const updated = await fetchRoadmapDetail(detail.id);
        setDetail(updated);
        if (action.type === "delete" && action.block.blockType === "COURSE") {
          const warnings = capstoneMessages(updated.shortfalls);
          if (warnings.length) window.alert(warnings.join("\n"));
        }
      }
      catch { setError("서버에 수정 요청을 완료했지만 재조회에 실패했어요. 현재 로드맵을 다시 불러오세요."); throw new Error("재조회 실패"); }
    } finally { lock.current = false; setBusy(false); }
  }

  if (error) return <section className="dashboard-card ap-input" role="alert">
    <h2>로드맵 처리 실패</h2><p>{error}</p><button type="button" className="ap-button" onClick={refresh}>다시 불러오기</button>
  </section>;
  if (!ready) return <section className="dashboard-card ap-input" role="status"><h2>로드맵을 불러오고 있어요.</h2></section>;
  if (!detail) return <section className="dashboard-card ap-input"><h2>등록된 로드맵이 없어요.</h2>
    <form onSubmit={event => { event.preventDefault(); void create(); }}>
      <div className="ap-fields"><label>로드맵 생성 방식<select value={mode} onChange={event => setMode(event.target.value === "EMPTY" ? "EMPTY" : "RECOMMENDED")}><option value="RECOMMENDED">추천 로드맵 자동 생성</option><option value="EMPTY">빈 로드맵</option></select></label>
        <label>학기당 목표 학점<input type="number" min="3" max="24" step="1" required value={creditsPerSemester} onChange={event => setCreditsPerSemester(event.target.value)} /></label></div>
      <button className="ap-button ap-primary" type="submit" disabled={busy || !Number.isSafeInteger(Number(creditsPerSemester)) || Number(creditsPerSemester) < 3 || Number(creditsPerSemester) > 24}>새 로드맵 만들기</button>
    </form></section>;

  const displayPlan = liveRoadmap ? detail.plan : editedPlan ?? detail.plan;
  const done = liveRoadmap ? displayPlan.flat().filter(block => block.status === "COMPLETED").map(block => block.name) : completed;
  async function savePlan(value: string) {
    if (lock.current || !detail) throw new Error("로드맵을 저장 중이에요.");
    if (!liveRoadmap) { saveMockPostgradPlan(value); return; }
    lock.current = true; setBusy(true);
    try { await savePostgradPlan(detail.id, value); setDetail(await fetchRoadmapDetail(detail.id)); }
    finally { lock.current = false; setBusy(false); }
  }
  return <>
    <div className="ap-split ap-local-plan"><small>{detail.title} · {liveRoadmap ? "서버 로드맵" : "Mock 로드맵"}{busy ? " · 저장 중" : ""}</small>
      {!liveRoadmap && editedPlan && <button type="button" className="ap-button" onClick={() => {
        if (window.confirm("저장된 수정 내용을 지우고 API 원본 로드맵을 표시할까요?")) resetPlan();
      }}>API 원본 보기</button>}
    </div>
    {courseError && <p role="alert">과목 검색: {courseError}</p>}
    {summaryError && <p role="alert">학업 현황: {summaryError} (시연값 표시)</p>}
    <RoadmapBoard plan={displayPlan} roadmapId={liveRoadmap ? detail.id : undefined} updatePlan={edit} availableCourses={courses} busy={busy} summary={summary}
      track={track} entry={entry} credits={summary?.earnedCredits ?? credits} completed={done} />
    <PostgradEditor key={detail.id} value={(liveRoadmap ? detail.postgradPlan : postgradPlan ?? detail.postgradPlan) ?? ""} busy={busy} save={savePlan} />
    {liveRoadmap && <section className="dashboard-card ap-diagnostics ap-input" aria-label="서버 로드맵 검사 결과">
      <h2>서버 검사 결과</h2>
      {detail.shortfalls !== undefined && <div><h3>졸업 요건 부족분</h3><DiagnosticResult value={detail.shortfalls} /></div>}
      <h3>로드맵 검사</h3>
      {check?.detail === detail ? check.error ? <p role="alert">{check.error}</p> : <DiagnosticResult value={check.value} /> : <p role="status">검사 결과를 불러오고 있어요.</p>}
    </section>}
  </>;
}
