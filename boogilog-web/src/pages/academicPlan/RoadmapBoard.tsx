import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { plannedCourseCredits, plannedCourseCreditLabel, formatCourseCredits, graduationProgress, mockStudent, semesterNames, moveRoadmapCourse, nextRoadmapBlockId } from "./planData";
import type { PlanCourse } from "./planData";
import type { AcademicSummary, CourseOption, RoadmapEdit } from "./roadmapApi";
import { courseSearchPageSize, fetchCourses } from "./roadmapApi";
import CourseSuggestionsPanel from "./CourseSuggestionsPanel";

type Plan = PlanCourse[][];
const lanes = ["교과", "비교과", "학사제도", "교외활동"] as const;
type Lane = typeof lanes[number];
function laneOf(block: PlanCourse): Lane {
  if (block.blockType === "ACADEMIC_SYSTEM") return "학사제도";
  if (block.blockType === "EXTRACURRICULAR") return block.category === "교외활동" || block.note?.startsWith("교외활동:") ? "교외활동" : "비교과";
  if (block.blockType === "EMPTY") return lanes.find(lane => lane === block.category) ?? "교과";
  return "교과";
}

export default function RoadmapBoard({ plan, roadmapId, updatePlan, availableCourses, busy, summary, track, entry, credits, completed }: {
  plan: Plan; updatePlan: (update: (previous: Plan) => Plan, edit: RoadmapEdit) => Promise<void>;
  roadmapId?: number;
  availableCourses: CourseOption[]; busy: boolean; summary: AcademicSummary | null;
  track: string; entry: string; credits: number; completed: string[];
}) {
  const [editing, setEditing] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const selected = searchParams.get("semester");
  const detail = selected !== null && /^[1-8]$/.test(selected) ? Number(selected) - 1 : null;
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"search" | "suggestions">("search");
  const [scope, setScope] = useState<"curriculum" | "all">(roadmapId ? "all" : "curriculum");
  const [page, setPage] = useState(0);
  const [searchRetry, setSearchRetry] = useState(0);
  const [serverSearch, setServerSearch] = useState<{ key: string; courses: CourseOption[]; error: string } | null>(null);
  const [category, setCategory] = useState("전체");
  const [destination, setDestination] = useState(3);
  const [message, setMessage] = useState("");
  const [dragTarget, setDragTarget] = useState<string | null>(null);
  const [activityLane, setActivityLane] = useState<Exclude<Lane, "교과">>("비교과");
  const [activityTitle, setActivityTitle] = useState("");
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const termQuery = query.trim().toLowerCase();
  const remote = Boolean(roadmapId) && scope === "all";
  const searchKey = JSON.stringify([termQuery, page, searchRetry]);
  useEffect(() => {
    if (!remote || tab !== "search") return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetchCourses(controller.signal, termQuery, page)
        .then(courses => { if (!controller.signal.aborted) setServerSearch({ key: searchKey, courses, error: "" }); })
        .catch(error => { if (!controller.signal.aborted) setServerSearch({ key: searchKey, courses: [], error: error instanceof Error ? error.message : "과목 검색 실패" }); });
    }, 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [remote, tab, termQuery, page, searchKey]);
  const currentSearch = serverSearch?.key === searchKey ? serverSearch : null;
  const searchLoading = remote && !currentSearch;
  const searchSource = remote ? currentSearch?.courses ?? [] : availableCourses;
  const results = [...new Map(searchSource.map(course => [course.code, course])).values()].filter(course => {
    const group = !course.category ? "미정" : course.category.includes("교양") ? "교양" : "전공";
    return (category === "전체" || category === group) && (remote || course.name.toLowerCase().includes(termQuery) || course.code.toLowerCase().includes(termQuery));
  });
  const graduation = graduationProgress(credits, completed, plan, summary ? { creditTarget: summary.requiredCredits ?? 130, pointTarget: summary.requiredExtracurricularPoints ?? 800, earnedPoints: summary.recognizedTotal, requiredCourses: summary.missingRequiredCourses.map(course => course.name) } : undefined);

  const isDone = (course: PlanCourse) => course.status === "COMPLETED" || completed.includes(course.name);
  const blockLabel = (course: PlanCourse) => course.blockType === "EMPTY" ? "빈칸" : laneOf(course);
  const statusLabel = (course: PlanCourse) => isDone(course) ? "이수" : course.status === "IN_PROGRESS" ? "진행 중" : "계획";

  async function submit(updater: (previous: Plan) => Plan, edit: RoadmapEdit, success: string) {
    setMessage("");
    try { await updatePlan(updater, edit); setMessage(success); }
    catch (error) { setMessage(error instanceof Error ? error.message : "수정 내용을 저장하지 못했어요."); }
  }

  function moveCourse(id: number, destinationIndex: number, beforeId?: number) {
    const origin = plan.findIndex(semester => semester.some(course => course.id === id));
    const course = plan[origin]?.find(item => item.id === id);
    if (busy || !course || beforeId === id || isDone(course) || !plan[destinationIndex]) return;
    const next = moveRoadmapCourse(plan, id, destinationIndex, completed, beforeId);
    const order = next[destinationIndex].findIndex(block => block.id === id);
    if (order < 0 || (origin === destinationIndex && order === plan[origin].findIndex(block => block.id === id))) return;
    void submit(previous => moveRoadmapCourse(previous, id, destinationIndex, completed, beforeId), { type: "move", block: course, destination: destinationIndex, order }, course.name + " 블록을 " + semesterNames[destinationIndex] + "로 이동했어요.");
  }

  function editRoadmap() {
    setEditing(active => detail !== null ? true : !active);
    if (detail !== null) setSearchParams({});
  }

  function addCourse(info: CourseOption) {
    const name = info.name;
    if (busy || isIncluded(info)) return;
    const id = nextRoadmapBlockId(plan);
    void submit(previous => previous.map((semester, i) => i === destination ? [...semester, { id, name, credits: info.credits, code: info.code, category: info.category, blockType: "COURSE", status: "PLANNED" }] : semester), { type: "add", course: info, destination, order: plan[destination].length }, semesterNames[destination] + "에 " + name + " 과목을 추가했어요.");
  }

  function isIncluded(info: CourseOption) {
    return plan.some(semester => semester.some(course => course.code === info.code || course.name === info.name)) || completed.includes(info.name);
  }

  function addActivity() {
    const name = activityTitle.trim();
    if (busy || !name) return;
    const block: PlanCourse = { id: nextRoadmapBlockId(plan), name, blockType: activityLane === "학사제도" ? "ACADEMIC_SYSTEM" : "EXTRACURRICULAR", category: activityLane,
      note: activityLane === "교외활동" ? "교외활동:" + name : undefined, status: "PLANNED" };
    void submit(previous => previous.map((semester, i) => i === destination ? [...semester, block] : semester), { type: "addActivity", block, destination, order: plan[destination].length }, "활동을 추가했어요.");
    setActivityTitle("");
  }

  return (
    <>
      <section className="ap-summary" aria-labelledby="ap-summary-heading">
        <div className="ap-split"><h2 id="ap-summary-heading">나의 학업 현황{summary ? "" : " (시연값)"}</h2><span>{summary ? "서버 조회" : mockStudent.semester}</span></div>
        <div className="ap-stats">
          {[
            { title: "총 취득 학점", value: String(credits), unit: `/ ${graduation.creditTarget}학점`, subtitle: "졸업 기준 대비", ratio: Math.min(credits / graduation.creditTarget, 1) },
            { title: "이번 학기 신청", value: String(summary?.appliedCredits ?? mockStudent.appliedCredits), unit: "학점", subtitle: "현재 학기 기준" },
            { title: "전체 평점", value: summary ? summary.gpa?.toFixed(2) ?? "—" : mockStudent.gpa.toFixed(2), unit: `/ ${(summary?.maxGpa ?? mockStudent.maxGpa).toFixed(2)}`, subtitle: "누적 평균 평점" },
            { title: "비교과 활동", value: String(graduation.earnedPoints), unit: `/ ${graduation.pointTarget}P`, subtitle: `${graduation.missingPoints}P 남음`, ratio: graduation.earnedPoints / graduation.pointTarget },
          ].map((stat, i) => (
            <div className="dashboard-card ap-stat" key={stat.title}>
              <span>{stat.title}</span><p><strong>{stat.value}</strong> <small>{stat.unit}</small></p>
              <span>{stat.subtitle}</span>
              {stat.ratio !== undefined && <progress value={stat.ratio} max={1} aria-label={stat.title} className={i === 3 ? "ap-green" : ""} />}
            </div>
          ))}
        </div>
      </section>
      <div className="ap-grid ap-roadmap-grid">
        <section className="dashboard-card ap-board" aria-labelledby="ap-board-heading">
          <div className="ap-split ap-board-top">
            <div><div className="ap-inline"><h2 id="ap-board-heading">학기별 교과·활동 계획</h2><span className="ap-pill">{track} · {entry}</span></div>
              <p>{editing ? "블록을 같은 활동 줄에서 다른 학기로 끌어 놓거나 이동할 학기를 선택하세요." : "1학년부터 4학년까지 이수 과목과 수강 계획을 확인하세요."}</p></div>
            <button type="button" className="ap-button" disabled={busy} aria-pressed={editing && detail === null} onClick={editRoadmap}>{editing && detail === null ? "수정 완료" : "로드맵 수정"}</button>
          </div>
          {detail !== null ? <section className="ap-semester-detail" aria-labelledby="ap-detail-heading">
            <div className="ap-split"><h3 id="ap-detail-heading">{semesterNames[detail]} 상세 보기</h3><Link className="ap-button" to="?">목록으로</Link></div>
            <p>{plan[detail].length}블록 · 총 {plan[detail].reduce((total, course) => total + plannedCourseCredits(course), 0)}학점</p>
            {plan[detail].length === 0 ? <p className="ap-empty">등록된 과목이 없어요.</p> : <ul className="ap-detail-list">
              {plan[detail].map(course => {
                const info = availableCourses.find(item => item.name === course.name);
                return <li key={course.id}><div>{course.trackLabel && <small className="ap-track-label">{course.trackLabel}</small>}<strong>{course.name}</strong><small>{[blockLabel(course), course.code ?? info?.code, course.category ?? info?.category].filter(Boolean).join(" · ")}</small>{course.reason && <small>{course.reason}</small>}{course.note && <small>{course.note}</small>}</div><div>{course.blockType && course.blockType !== "COURSE" ? "" : `${plannedCourseCreditLabel(course)} · `}{statusLabel(course)}</div></li>;
              })}
            </ul>}
            <button type="button" className="ap-button ap-primary" onClick={editRoadmap}>로드맵에서 수정하기</button>
          </section> : <div className="ap-roadmap-scroll"><div className="ap-roadmap-table" role="table" aria-label="학기별 교과 및 활동 로드맵">
            <div className="ap-roadmap-row ap-roadmap-header" role="row"><div role="columnheader">구분</div>{semesterNames.map((name, index) => <div role="columnheader" key={name}><strong>{name}</strong><Link className="ap-detail-link" to={`?semester=${index + 1}`} aria-label={name + " 상세 보기"}>상세 보기</Link></div>)}</div>
            {lanes.map(lane => <div className="ap-roadmap-row" role="row" key={lane}><div role="rowheader" className="ap-lane-title">{lane}</div>{plan.map((semester, index) => {
              const cellKey = lane + index;
              const items = semester.filter(block => laneOf(block) === lane);
              const canDrop = editing && draggedId !== null && !busy && laneOf(plan.flat().find(block => block.id === draggedId) ?? { id: -1, name: "" }) === lane;
              return <div role="cell" key={cellKey} className={`ap-lane-cell ${dragTarget === cellKey ? "ap-drop-target" : ""}`}
                onDragOver={event => { if (canDrop) { event.preventDefault(); event.dataTransfer.dropEffect = "move"; setDragTarget(cellKey); } }}
                onDragLeave={event => { if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setDragTarget(null); }}
                onDrop={event => { if (canDrop && draggedId !== null) { event.preventDefault(); moveCourse(draggedId, index); } setDragTarget(null); setDraggedId(null); }}>
                {items.length === 0 && <p className="ap-empty">—</p>}
                <ul>{items.map(course => {
                  const done = isDone(course);
                  return <li key={course.id} className={done ? "ap-course is-complete" : "ap-course"} draggable={editing && !done && !busy}
                    onDragStart={event => { if (editing && !done) { event.dataTransfer.setData("text/plain", String(course.id)); event.dataTransfer.effectAllowed = "move"; setDraggedId(course.id); } }}
                    onDragEnd={() => { setDragTarget(null); setDraggedId(null); }}
                    onDrop={event => { if (canDrop && draggedId !== null) { event.preventDefault(); event.stopPropagation(); moveCourse(draggedId, index, course.id); setDragTarget(null); setDraggedId(null); } }}>
                    {course.trackLabel && <small className="ap-track-label">{course.trackLabel}</small>}
                    <div><strong>{editing && !done ? "⠿ " : ""}{course.name}</strong><span>{done || course.status === "IN_PROGRESS" ? statusLabel(course) : course.blockType === "EMPTY" ? "빈칸" : lane === "교과" ? plannedCourseCreditLabel(course) : statusLabel(course)}</span></div>
                    {editing && !done && <div className="ap-course-actions">
                      <select disabled={busy} aria-label={course.name + " 이동할 학기"} value={index} onChange={event => moveCourse(course.id, Number(event.target.value))}>{semesterNames.map((semester, i) => <option key={semester} value={i}>{semester}</option>)}</select>
                      <button type="button" disabled={busy} aria-label={course.name + " 삭제"} onClick={() => { void submit(previous => previous.map((term, i) => i === index ? term.filter(item => item.id !== course.id) : term), { type: "delete", block: course }, course.name + " 블록을 삭제했어요."); }}>×</button>
                    </div>}
                  </li>;
                })}</ul>
              </div>;
            })}</div>)}
          </div></div>}
          <div className="ap-warning ap-simulation">
            <strong>졸업 요건 점검</strong> · 예상 {graduation.projectedCredits} / {graduation.creditTarget}학점
            ({graduation.missingProjectedCredits ? graduation.missingProjectedCredits + "학점 부족" : "학점 기준 충족"})
            {" · "}{graduation.missingPlannedCourses.length ? `${graduation.missingPlannedCourses.join(", ")} 미포함` : "필수 과목 반영"}
            {" · "}{graduation.missingPoints ? `비교과 ${graduation.missingPoints}P 부족` : "비교과 기준 충족"}
            {plan.flat().some(course => course.blockType === "COURSE" && course.credits === null) && <p>학점 미정 과목은 예상 학점 합계에서 제외돼요.</p>}
          </div>
          <p role="status" className="ap-status">{message}</p>
        </section>
        <aside className="dashboard-card ap-search" aria-labelledby="ap-search-heading">
          <h2 id="ap-search-heading">교육과정 과목 검색</h2>
          {roadmapId && <div className="ap-tags"><button className="ap-pill" type="button" aria-pressed={tab === "search"} onClick={() => setTab("search")}>과목 검색</button><button className="ap-pill" type="button" aria-pressed={tab === "suggestions"} onClick={() => setTab("suggestions")}>추천 과목</button></div>}
          <label className="ap-destination">추가할 학기<select value={destination} onChange={event => setDestination(Number(event.target.value))}>{semesterNames.map((name, i) => <option key={name} value={i}>{name}</option>)}</select></label>
          {tab === "suggestions" && roadmapId ? <CourseSuggestionsPanel roadmapId={roadmapId} plan={plan} busy={busy} isIncluded={isIncluded} onAdd={addCourse} /> : <>
          {roadmapId && <div className="ap-tags"><button className="ap-pill" type="button" aria-pressed={scope === "all"} onClick={() => { setScope("all"); setPage(0); }}>학교 전체</button><button className="ap-pill" type="button" aria-pressed={scope === "curriculum"} onClick={() => { setScope("curriculum"); setPage(0); }}>선택 트랙</button></div>}
          <input type="search" aria-label="과목명 또는 과목 코드" placeholder="과목명 또는 과목 코드" value={query} onChange={event => { setQuery(event.target.value); setPage(0); }} />
          <div className="ap-tags">{["전체", "전공", "교양", "미정"].map(item => <button className="ap-pill" key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div>
          {searchLoading && <p role="status">과목을 검색하고 있어요.</p>}
          {remote && currentSearch?.error && <p role="alert">{currentSearch.error} <button className="ap-button" type="button" onClick={() => setSearchRetry(value => value + 1)}>다시 검색</button></p>}
          <ul className="ap-search-results">
            {results.map(course => {
              const exists = isIncluded(course);
              return <li key={course.code}><div><strong>{course.name}</strong><small>{course.category ?? "이수구분 미정"} · {formatCourseCredits(course.credits)} · {course.code}</small></div>
                <button type="button" className="ap-pill" disabled={exists || busy} aria-label={course.name + " 추가"} onClick={() => addCourse(course)}>{exists ? "포함됨" : "＋"}</button>
              </li>;
            })}
          </ul>
          {!searchLoading && !(remote && currentSearch?.error) && results.length === 0 && <p className="ap-empty">{remote && category !== "전체" ? "이 페이지에 해당 이수구분 과목이 없어요." : "검색 결과가 없어요."}</p>}
          {remote && <div className="ap-split ap-search-pages"><button className="ap-button" type="button" disabled={page === 0 || searchLoading} onClick={() => setPage(value => value - 1)}>이전</button><small>{page + 1}페이지</small><button className="ap-button" type="button" disabled={searchLoading || searchSource.length < courseSearchPageSize} onClick={() => setPage(value => value + 1)}>다음</button></div>}
          </>}
          <form className="ap-history" onSubmit={event => { event.preventDefault(); addActivity(); }}>
            <h3>활동 추가</h3><label>종류<select value={activityLane} onChange={event => setActivityLane(event.target.value as Exclude<Lane, "교과">)}>{lanes.slice(1).map(lane => <option key={lane}>{lane}</option>)}</select></label>
            <label>활동명<input value={activityTitle} placeholder="활동명 입력" maxLength={255} onChange={event => setActivityTitle(event.target.value)} /></label>
            <button className="ap-button" type="submit" disabled={busy || !activityTitle.trim()}>선택한 학기에 추가</button>
          </form>
        </aside>
      </div>
    </>
  );
}
