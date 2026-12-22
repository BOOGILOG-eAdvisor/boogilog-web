import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { catalog, plannedCourseCredits, graduationProgress, mockStudent, semesterNames, moveRoadmapCourse } from "./planData";
import type { PlanCourse } from "./planData";

type Plan = PlanCourse[][];

export default function RoadmapBoard({ plan, updatePlan, track, entry, credits, completed }: {
  plan: Plan; updatePlan: (update: (previous: Plan) => Plan) => void;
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
  const results = catalog.filter(course => (category === "전체" || course.category === category) &&
    (course.name.toLowerCase().includes(termQuery) || course.code.toLowerCase().includes(termQuery)));
  const graduation = graduationProgress(credits, completed, plan);

  function moveCourse(id: number, destinationIndex: number, beforeId?: number) {
    const origin = plan.findIndex(semester => semester.some(course => course.id === id));
    const course = plan[origin]?.find(item => item.id === id);
    if (!course || beforeId === id || completed.includes(course.name) || !plan[destinationIndex]) return;
    updatePlan(previous => moveRoadmapCourse(previous, id, destinationIndex, completed, beforeId));
    setMessage(course.name + " 과목을 " + semesterNames[destinationIndex] + "로 이동했어요.");
  }

  function editRoadmap() {
    setEditing(active => detail !== null ? true : !active);
    if (detail !== null) setSearchParams({});
  }

  function addCourse(name: string) {
    if (plan.some(semester => semester.some(course => course.name === name)) || completed.includes(name)) return;
    const info = catalog.find(course => course.name === name);
    let id = "catalog-" + name;
    while (plan.flat().some(course => course.id === id)) id += "-new";
    updatePlan(previous => previous.map((semester, i) => i === destination ? [...semester, { id, name, credits: info?.credits, code: info?.code, category: info?.category }] : semester));
    setMessage(semesterNames[destination] + "에 " + name + " 과목을 추가했어요.");
  }

  return (
    <>
      <section className="ap-summary" aria-labelledby="ap-summary-heading">
        <div className="ap-split"><h2 id="ap-summary-heading">나의 학업 현황</h2><span>{mockStudent.semester}</span></div>
        <div className="ap-stats">
          {[
            { title: "총 취득 학점", value: String(credits), unit: `/ ${graduation.creditTarget}학점`, subtitle: "졸업 기준 대비", ratio: Math.min(credits / graduation.creditTarget, 1) },
            { title: "이번 학기 신청", value: String(mockStudent.appliedCredits), unit: "학점", subtitle: "현재 학기 기준" },
            { title: "전체 평점", value: mockStudent.gpa.toFixed(2), unit: `/ ${mockStudent.maxGpa.toFixed(2)}`, subtitle: "누적 평균 평점" },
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
            <button type="button" className="ap-button" aria-pressed={editing && detail === null} onClick={editRoadmap}>{editing && detail === null ? "수정 완료" : "로드맵 수정"}</button>
          </div>
          {detail !== null ? <section className="ap-semester-detail" aria-labelledby="ap-detail-heading">
            <div className="ap-split"><h3 id="ap-detail-heading">{semesterNames[detail]} 상세 보기</h3><Link className="ap-button" to="?">목록으로</Link></div>
            <p>{plan[detail].length}과목 · 총 {plan[detail].reduce((total, course) => total + plannedCourseCredits(course), 0)}학점</p>
            {plan[detail].length === 0 ? <p className="ap-empty">등록된 과목이 없어요.</p> : <ul className="ap-detail-list">
              {plan[detail].map(course => {
                const info = catalog.find(item => item.name === course.name);
                return <li key={course.id}><div><strong>{course.name}</strong><small>{[course.code ?? info?.code, course.category ?? info?.category].filter(Boolean).join(" · ") || "과목 정보 미등록"}</small></div><div>{plannedCourseCredits(course)}학점 · {completed.includes(course.name) ? "이수" : "계획"}</div></li>;
              })}
            </ul>}
            <button type="button" className="ap-button ap-primary" onClick={editRoadmap}>로드맵에서 수정하기</button>
          </section> : <div className="ap-years">
            {[0, 1, 2, 3].map(year => <section key={year}><h3>{year + 1}학년</h3>
              {[year * 2, year * 2 + 1].map(index => (
                <section key={index} className={"ap-semester" + (dragTarget === index ? " ap-drop-target" : "")}
                  aria-label={semesterNames[index]}
                  onDragOver={event => { if (editing && draggedId) { event.preventDefault(); event.dataTransfer.dropEffect = "move"; setDragTarget(index); } }}
                  onDragLeave={event => { if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setDragTarget(null); }}
                  onDrop={event => { if (editing && draggedId) { event.preventDefault(); moveCourse(draggedId, index); } setDragTarget(null); setDraggedId(null); }}>
                  <div className="ap-split"><h4>{index % 2 + 1}학기</h4><span>{plan[index].some(course => !completed.includes(course.name)) ? "계획" : plan[index].length ? "이수" : "미정"}</span></div>
                  <Link className="ap-detail-link" to={`?semester=${index + 1}`} aria-label={semesterNames[index] + " 상세 보기"}>상세 보기</Link>
                  {plan[index].length === 0 && <p className="ap-empty">등록된 과목이 없어요.</p>}
                  <ul>{plan[index].map(course => {
                    const done = completed.includes(course.name);
                    return <li key={course.id} className={done ? "ap-course is-complete" : "ap-course"} draggable={editing && !done}
                      onDragStart={event => { if (editing && !done) { event.dataTransfer.setData("text/plain", course.id); event.dataTransfer.effectAllowed = "move"; setDraggedId(course.id); } }}
                      onDragEnd={() => { setDragTarget(null); setDraggedId(null); }}
                      onDrop={event => { if (editing && draggedId) { event.preventDefault(); event.stopPropagation(); moveCourse(draggedId, index, course.id); setDragTarget(null); setDraggedId(null); } }}>
                      <div><strong>{editing && !done ? "⠿ " : ""}{course.name}</strong><span>{done ? "이수" : plannedCourseCredits(course) + "학점"}</span></div>
                      {editing && !done && <div className="ap-course-actions">
                        <select aria-label={course.name + " 이동할 학기"} value={index} onChange={event => moveCourse(course.id, Number(event.target.value))}>{semesterNames.map((semester, i) => <option key={semester} value={i}>{semester}</option>)}</select>
                        <button type="button" aria-label={course.name + " 삭제"} onClick={() => {
                          updatePlan(previous => previous.map((semester, i) => i === index ? semester.filter(item => item.id !== course.id) : semester));
                          setMessage(course.name + " 과목을 삭제했어요.");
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
                <button type="button" className="ap-pill" disabled={exists} aria-label={course.name + " 추가"} onClick={() => addCourse(course.name)}>{exists ? "포함됨" : "＋"}</button>
              </li>;
            })}
          </ul>
          {results.length === 0 && <p className="ap-empty">검색 결과가 없어요.</p>}
        </aside>
      </div>
    </>
  );
}
