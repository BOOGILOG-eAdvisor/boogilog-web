import { useEffect, useRef, useState } from "react";
import RoadmapBoard from "./RoadmapBoard";
import { createRoadmap, fetchAcademicSummary, fetchCourses, fetchRoadmap, fetchRoadmapDetail, liveRoadmap, persistRoadmapEdit } from "./roadmapApi";
import type { AcademicSummary, CourseOption, RoadmapDetail, RoadmapEdit, RoadmapPlan } from "./roadmapApi";
import { catalog } from "./planData";

type Props = {
  entry: string; career: number; track: string; credits: number; completed: string[];
  editedPlan: RoadmapPlan | null;
  updatePlan: (update: (previous: RoadmapPlan) => RoadmapPlan, initial: RoadmapPlan) => void;
  resetPlan: () => void;
};

export default function RoadmapScreen({ entry, career, track, credits, completed, editedPlan, updatePlan, resetPlan }: Props) {
  const [detail, setDetail] = useState<RoadmapDetail | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [courses, setCourses] = useState<CourseOption[]>(liveRoadmap ? [] : catalog);
  const [courseError, setCourseError] = useState("");
  const [summary, setSummary] = useState<AcademicSummary | null>(null);
  const [summaryError, setSummaryError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetchRoadmap(career, controller.signal)
      .then(data => { if (!controller.signal.aborted) { setDetail(data); setReady(true); } })
      .catch(reason => { if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "로드맵 조회 실패"); });
    if (liveRoadmap) fetchCourses(controller.signal)
      .then(data => { if (!controller.signal.aborted) setCourses(data); })
      .catch(reason => { if (!controller.signal.aborted) setCourseError(reason instanceof Error ? reason.message : "과목 검색 실패"); });
    if (liveRoadmap) fetchAcademicSummary(controller.signal)
      .then(data => { if (!controller.signal.aborted) setSummary(data); })
      .catch(reason => { if (!controller.signal.aborted) setSummaryError(reason instanceof Error ? reason.message : "학업 현황 조회 실패"); });
    return () => controller.abort();
  }, [career, attempt]);

  function refresh() { setReady(false); setError(""); setCourseError(""); setSummaryError(""); setAttempt(value => value + 1); }

  async function create() {
    if (lock.current) return;
    lock.current = true; setBusy(true);
    try { await createRoadmap(); refresh(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "로드맵 생성 실패"); }
    finally { lock.current = false; setBusy(false); }
  }

  async function edit(updater: (previous: RoadmapPlan) => RoadmapPlan, action: RoadmapEdit): Promise<void> {
    if (!detail || lock.current) throw new Error("로드맵을 저장 중이에요.");
    if (!liveRoadmap) { updatePlan(updater, detail.plan); return; }
    lock.current = true; setBusy(true);
    try {
      await persistRoadmapEdit(detail.id, action);
      try { setDetail(await fetchRoadmapDetail(detail.id)); }
      catch { setError("서버에 수정 요청을 완료했지만 재조회에 실패했어요. 현재 로드맵을 다시 불러오세요."); throw new Error("재조회 실패"); }
    } finally { lock.current = false; setBusy(false); }
  }

  if (error) return <section className="dashboard-card ap-input" role="alert">
    <h2>로드맵 처리 실패</h2><p>{error}</p><button type="button" className="ap-button" onClick={refresh}>다시 불러오기</button>
  </section>;
  if (!ready) return <section className="dashboard-card ap-input" role="status"><h2>로드맵을 불러오고 있어요.</h2></section>;
  if (!detail) return <section className="dashboard-card ap-input"><h2>등록된 로드맵이 없어요.</h2><button className="ap-button ap-primary" disabled={busy} onClick={create}>새 로드맵 만들기</button></section>;

  const displayPlan = liveRoadmap ? detail.plan : editedPlan ?? detail.plan;
  const done = liveRoadmap ? displayPlan.flat().filter(block => block.status === "COMPLETED").map(block => block.name) : completed;
  return <>
    <div className="ap-split ap-local-plan"><small>{detail.title} · {liveRoadmap ? "서버 로드맵" : "Mock 로드맵"}{busy ? " · 저장 중" : ""}</small>
      {!liveRoadmap && editedPlan && <button type="button" className="ap-button" onClick={() => {
        if (window.confirm("저장된 수정 내용을 지우고 API 원본 로드맵을 표시할까요?")) resetPlan();
      }}>API 원본 보기</button>}
    </div>
    {courseError && <p role="alert">과목 검색: {courseError}</p>}
    {summaryError && <p role="alert">학업 현황: {summaryError} (시연값 표시)</p>}
    <RoadmapBoard plan={displayPlan} updatePlan={edit} availableCourses={courses} busy={busy} summary={summary}
      track={track} entry={entry} credits={summary?.earnedCredits ?? credits} completed={done} />
  </>;
}
