import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { plannedCourseCredits, graduationProgress, mockStudent, semesterNames, moveRoadmapCourse } from "./planData";
import type { PlanCourse } from "./planData";
import type { AcademicSummary, CourseOption, RoadmapEdit } from "./roadmapApi";

type Plan = PlanCourse[][];

export default function RoadmapBoard({ plan, updatePlan, availableCourses, busy, summary, track, entry, credits, completed }: {
  plan: Plan; updatePlan: (update: (previous: Plan) => Plan, edit: RoadmapEdit) => Promise<void>;
  availableCourses: CourseOption[]; busy: boolean; summary: AcademicSummary | null;
  track: string; entry: string; credits: number; completed: string[];
}) {
  const [editing, setEditing] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const selected = searchParams.get("semester");
  const detail = selected !== null && /^[1-8]$/.test(selected) ? Number(selected) - 1 : null;
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("전체");
  const [destination, setDestination] = useState(3);
  const [message, setMessage] = useState("");
  const [dragTarget, setDragTarget] = useState<number | null>(null);
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const termQuery = query.trim().toLowerCase();
  const results = availableCourses.filter(course => (category === "전체" || (category === "교양" ? course.category.includes("교양") : !course.category.includes("교양"))) &&
    (course.name.toLowerCase().includes(termQuery) || course.code.toLowerCase().includes(termQuery)));
  const graduation = graduationProgress(credits, completed, plan, summary ? { creditTarget: summary.requiredCredits, pointTarget: summary.requiredExtracurricularPoints, earnedPoints: summary.recognizedTotal, requiredCourses: summary.missingRequiredCourses.map(course => course.name) } : undefined);

  const isDone = (course: PlanCourse) => course.status === "COMPLETED" || completed.includes(course.name);
  const blockLabel = (course: PlanCourse) => ({ COURSE: "과목", EXTRACURRICULAR: "비교과", ACADEMIC_SYSTEM: "학사제도", EMPTY: "빈칸" })[course.blockType ?? "COURSE"];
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
    if (busy || plan.some(semester => semester.some(course => course.code === info.code || course.name === name)) || completed.includes(name)) return;
    let id = "catalog-" + name;
    while (plan.flat().some(course => course.id === id)) id += "-new";
    void submit(previous => previous.map((semester, i) => i === destination ? [...semester, { id, name, credits: info.credits, code: info.code, category: info.category, blockType: "COURSE", status: "PLANNED" }] : semester), { type: "add", course: info, destination, order: plan[destination].length }, semesterNames[destination] + "에 " + name + " 과목을 추가했어요.");
  }

  return (
    <>
      <section className="ap-summary" aria-labelledby="ap-summary-heading">
        <div className="ap-split"><h2 id="ap-summary-heading">나의 학업 현황{summary ? "" : " (시연값)"}</h2><span>{summary ? "서버 조회" : mockStudent.semester}</span></div>
        <div className="ap-stats">
          {[
            { title: "총 취득 학점", value: String(credits), unit: `/ ${graduation.creditTarget}학점`, subtitle: "졸업 기준 대비", ratio: Math.min(credits / graduation.creditTarget, 1) },
            { title: "이번 학기 신청", value: String(summary?.appliedCredits ?? mockStudent.appliedCredits), unit: "학점", subtitle: "현재 학기 기준" },
            { title: "전체 평점", value: (summary?.gpa ?? mockStudent.gpa).toFixed(2), unit: `/ ${(summary?.maxGpa ?? mockStudent.maxGpa).toFixed(2)}`, subtitle: "누적 평균 평점" },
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
      <div className="ap-grid">
        <section className="dashboard-card ap-board" aria-labelledby="ap-board-heading">
          <div className="ap-split ap-board-top">
            <div><div className="ap-inline"><h2 id="ap-board-heading">학기별 수강 계획</h2><span className="ap-pill">{track} · {entry}</span></div>
              <p>{editing ? "과목을 끌어 놓거나 이동할 학기를 선택하세요." : "1학년부터 4학년까지 이수 과목과 수강 계획을 확인하세요."}</p></div>
            <button type="button" className="ap-button" disabled={busy} aria-pressed={editing && detail === null} onClick={editRoadmap}>{editing && detail === null ? "수정 완료" : "로드맵 수정"}</button>
          </div>
          {detail !== null ? <section className="ap-semester-detail" aria-labelledby="ap-detail-heading">
            <div className="ap-split"><h3 id="ap-detail-heading">{semesterNames[detail]} 상세 보기</h3><Link className="ap-button" to="?">목록으로</Link></div>
            <p>{plan[detail].length}블록 · 총 {plan[detail].reduce((total, course) => total + plannedCourseCredits(course), 0)}학점</p>
            {plan[detail].length === 0 ? <p className="ap-empty">등록된 과목이 없어요.</p> : <ul className="ap-detail-list">
              {plan[detail].map(course => {
                const info = availableCourses.find(item => item.name === course.name);
                return <li key={course.id}><div><strong>{course.name}</strong><small>{[blockLabel(course), course.code ?? info?.code, course.category ?? info?.category].filter(Boolean).join(" · ")}</small>{course.reason && <small>{course.reason}</small>}{course.note && <small>{course.note}</small>}</div><div>{course.blockType && course.blockType !== "COURSE" ? "" : `${plannedCourseCredits(course)}학점 · `}{statusLabel(course)}</div></li>;
              })}
            </ul>}
            <button type="button" className="ap-button ap-primary" onClick={editRoadmap}>로드맵에서 수정하기</button>
          </section> : <div className="ap-years">
            {[0, 1, 2, 3].map(year => <section key={year}><h3>{year + 1}학년</h3>
              {[year * 2, year * 2 + 1].map(index => (
                <section key={index} className={"ap-semester" + (dragTarget === index ? " ap-drop-target" : "")}
                  aria-label={semesterNames[index]}
                  onDragOver={event => { if (editing && draggedId && !busy) { event.preventDefault(); event.dataTransfer.dropEffect = "move"; setDragTarget(index); } }}
                  onDragLeave={event => { if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setDragTarget(null); }}
                  onDrop={event => { if (editing && draggedId) { event.preventDefault(); moveCourse(draggedId, index); } setDragTarget(null); setDraggedId(null); }}>
                  <div className="ap-split"><h4>{index % 2 + 1}학기</h4><span>{plan[index].some(course => !isDone(course)) ? "계획" : plan[index].length ? "이수" : "미정"}</span></div>
                  <Link className="ap-detail-link" to={`?semester=${index + 1}`} aria-label={semesterNames[index] + " 상세 보기"}>상세 보기</Link>
                  {plan[index].length === 0 && <p className="ap-empty">등록된 과목이 없어요.</p>}
                  <ul>{plan[index].map(course => {
                    const done = isDone(course);
                    return <li key={course.id} className={done ? "ap-course is-complete" : "ap-course"} draggable={editing && !done && !busy}
                      onDragStart={event => { if (editing && !done) { event.dataTransfer.setData("text/plain", course.id); event.dataTransfer.effectAllowed = "move"; setDraggedId(course.id); } }}
                      onDragEnd={() => { setDragTarget(null); setDraggedId(null); }}
                      onDrop={event => { if (editing && draggedId) { event.preventDefault(); event.stopPropagation(); moveCourse(draggedId, index, course.id); setDragTarget(null); setDraggedId(null); } }}>
                      <div><strong>{editing && !done ? "⠿ " : ""}{course.name}</strong><span>{done || course.status === "IN_PROGRESS" ? statusLabel(course) : course.blockType && course.blockType !== "COURSE" ? blockLabel(course) : plannedCourseCredits(course) + "학점"}</span></div>
                      {editing && !done && <div className="ap-course-actions">
                        <select disabled={busy} aria-label={course.name + " 이동할 학기"} value={index} onChange={event => moveCourse(course.id, Number(event.target.value))}>{semesterNames.map((semester, i) => <option key={semester} value={i}>{semester}</option>)}</select>
                        <button type="button" disabled={busy} aria-label={course.name + " 삭제"} onClick={() => {
                          void submit(previous => previous.map((semester, i) => i === index ? semester.filter(item => item.id !== course.id) : semester), { type: "delete", block: course }, course.name + " 블록을 삭제했어요.");
                        }}>×</button>
                      </div>}
                    </li>;
                  })}</ul>
                </section>
              ))}
            </section>)}
          </div>}
          <div className="ap-warning ap-simulation">
            <strong>졸업 요건 점검</strong> · 예상 {graduation.projectedCredits} / {graduation.creditTarget}학점
            ({graduation.missingProjectedCredits ? graduation.missingProjectedCredits + "학점 부족" : "학점 기준 충족"})
            {" · "}{graduation.missingPlannedCourses.length ? `${graduation.missingPlannedCourses.join(", ")} 미포함` : "필수 과목 반영"}
            {" · "}{graduation.missingPoints ? `비교과 ${graduation.missingPoints}P 부족` : "비교과 기준 충족"}
          </div>
          <p role="status" className="ap-status">{message}</p>
        </section>
        <aside className="dashboard-card ap-search" aria-labelledby="ap-search-heading">
          <h2 id="ap-search-heading">과목 검색</h2>
          <input type="search" aria-label="과목명 또는 과목 코드" placeholder="과목명 또는 과목 코드" value={query} onChange={event => setQuery(event.target.value)} />
          <div className="ap-tags">{["전체", "전공", "교양"].map(item => <button className="ap-pill" key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div>
          <label className="ap-destination">추가할 학기<select value={destination} onChange={event => setDestination(Number(event.target.value))}>{semesterNames.map((name, i) => <option key={name} value={i}>{name}</option>)}</select></label>
          <ul className="ap-search-results">
            {results.map(course => {
              const exists = plan.some(semester => semester.some(item => item.name === course.name)) || completed.includes(course.name);
              return <li key={course.code}><div><strong>{course.name}</strong><small>{course.category} · {course.credits}학점 · {course.code}</small></div>
                <button type="button" className="ap-pill" disabled={exists || busy} aria-label={course.name + " 추가"} onClick={() => addCourse(course)}>{exists ? "포함됨" : "＋"}</button>
              </li>;
            })}
          </ul>
          {results.length === 0 && <p className="ap-empty">검색 결과가 없어요.</p>}
        </aside>
      </div>
    </>
  );
}
