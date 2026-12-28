import { useEffect, useState } from "react";
import { fetchCourseSuggestions } from "./roadmapApi";
import type { CourseOption, CourseSuggestions, RoadmapPlan } from "./roadmapApi";
import { formatCourseCredits } from "./planData";

export default function CourseSuggestionsPanel({ roadmapId, plan, busy, isIncluded, onAdd }: {
  roadmapId: number; plan: RoadmapPlan; busy: boolean;
  isIncluded: (course: CourseOption) => boolean; onAdd: (course: CourseOption) => void;
}) {
  const [keyword, setKeyword] = useState("");
  const [search, setSearch] = useState({ keyword: "", revision: 0 });
  const [result, setResult] = useState<{ roadmapId: number; plan: RoadmapPlan; search: typeof search; data: CourseSuggestions | null; error: string } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchCourseSuggestions(roadmapId, search.keyword, controller.signal)
      .then(data => { if (!controller.signal.aborted) setResult({ roadmapId, plan, search, data, error: "" }); })
      .catch(error => { if (!controller.signal.aborted) setResult({ roadmapId, plan, search, data: null, error: error instanceof Error ? error.message : "추천 과목 조회 실패" }); });
    return () => controller.abort();
  }, [roadmapId, plan, search]);

  const current = result?.roadmapId === roadmapId && result.plan === plan && result.search === search ? result : null;
  const data = current?.data;
  return <section className="ap-course-suggestions" aria-label="추천 과목">
    <form className="ap-inline" onSubmit={event => { event.preventDefault(); setSearch(previous => ({ keyword: keyword.trim(), revision: previous.revision + 1 })); }}>
      <input type="search" aria-label="추천 관심 키워드" placeholder="관심 키워드 (선택)" value={keyword} onChange={event => setKeyword(event.target.value)} />
      <button className="ap-button" type="submit">추천</button>
    </form>
    {!current ? <p role="status">추천 과목을 불러오고 있어요.</p> : current.error ? <p role="alert">{current.error}</p> : data && <>
      <div className="ap-warning"><strong>남은 학점: {formatCourseCredits(data.remainingCredits)}</strong><p>자유 선택 가능: {formatCourseCredits(data.freeCredits)}</p><p>{data.message}</p></div>
      <ul className="ap-search-results">{data.courses.map(course => {
        const included = isIncluded(course);
        return <li key={course.code}><div><strong>{course.name}</strong><small>{[course.track, course.category ?? "이수구분 미정", formatCourseCredits(course.credits), course.code].filter(Boolean).join(" · ")}</small>{course.semesters.length > 0 && <small>최근 개설: {course.semesters.join(", ")}학기</small>}<small>{course.reason}</small></div>
          <button className="ap-pill" type="button" disabled={busy || included} aria-label={course.name + " 추가"} onClick={() => onAdd(course)}>{included ? "포함됨" : "＋"}</button>
        </li>;
      })}</ul>
      {data.courses.length === 0 && <p className="ap-empty">추천 과목이 없어요.</p>}
    </>}
  </section>;
}
