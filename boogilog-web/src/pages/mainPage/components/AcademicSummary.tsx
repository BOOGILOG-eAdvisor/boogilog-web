import { useEffect, useState } from "react";
import { getAcademicSummary } from "../../../api/academicApi";
import type { MainAcademicSummaryResponse } from "../../../api/types/mainAcademic";
import { formatAcademicValue as formatValue } from "../academicSummaryFormat";
import "./AcademicSummary.css";

export default function AcademicSummary() {
  const [data, setData] = useState<MainAcademicSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void getAcademicSummary(controller.signal)
      .then((result) => { if (!controller.signal.aborted) setData(result); })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "학업 현황을 불러오지 못했어요.");
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [retry]);

  const categories = data?.creditCategories ?? [];
  const missingCourses = data?.missingRequiredCourses ?? [];

  return (
    <section className="academic-summary" id="academic" aria-label="나의 학업 현황">
      <div className="academic-summary-card academic-summary-redesign">
        {loading && <p className="academic-summary-state" role="status">학업 현황을 불러오는 중이에요.</p>}
        {!loading && error && <div role="alert" className="academic-summary-error">
          <p>학업 현황을 불러오지 못했어요.</p>
          <button type="button" onClick={() => { setLoading(true); setError(""); setRetry((value) => value + 1); }}>다시 시도</button>
        </div>}
        {!loading && !error && !data && <p className="academic-summary-state" role="status">아직 표시할 학업 정보가 없어요.</p>}

        {!loading && !error && data && <>
          <div className="academic-overview-metrics">
            <section className="academic-credit-highlight" aria-label="취득 학점">
              <span className="academic-metric-label">취득 학점</span>
              <div className="academic-credit-value">
                <strong>{formatValue(data.earnedCredits)}</strong>
                <span>/ {formatValue(data.requiredCredits)}학점</span>
              </div>
              <small className="academic-credit-extra">남은 {formatValue(data.remainingCredits)} · 적용 {formatValue(data.appliedCredits)}학점</small>
            </section>

            <div className="academic-gpa-cards">
              <section className="academic-gpa-card">
                <span className="academic-metric-label">전체 평점</span>
                <strong>{formatValue(data.gpa, 2)}<small> / {formatValue(data.maxGpa, 1)}</small></strong>
              </section>
              <section className="academic-gpa-card">
                <span className="academic-metric-label">전공 평점</span>
                <strong>{formatValue(data.majorGpa, 2)}<small> / {formatValue(data.maxGpa, 1)}</small></strong>
              </section>
            </div>
          </div>

          <div className="academic-summary-breakdown">
            {categories.slice(0, 3).map((category, index) => {
              return <section
                className="academic-category-card"
                aria-label={`${category.name} 학점`}
                key={`${category.unitId ?? category.name}-${index}`}
              >
                <span className="academic-metric-label">{category.name}</span>
                <strong className="academic-category-value">
                  <span>{formatValue(category.earned)}</span>
                  <small> / {formatValue(category.required)}학점</small>
                </strong>
              </section>;
            })}

            <section className="academic-points-section" aria-label="비교과 포인트">
              <div className="academic-section-heading">
                <h3>비교과 포인트</h3>
                <span>인정 합계</span>
              </div>
              <strong className="academic-points-total">{formatValue(data.recognizedTotal)}<small>점</small></strong>
              <div className="academic-points-details">
                <span>이번 학기 <strong>{formatValue(data.recognizedThisSemester)}</strong></span>
                <span>이월 <strong>{formatValue(data.carryOver)}</strong></span>
                <span>졸업 기준 <strong>{formatValue(data.requiredExtracurricularPoints)}</strong></span>
              </div>
            </section>
          </div>

          {(missingCourses.length > 0 || (data.notes?.length ?? 0) > 0) && <details className="academic-summary-more">
            <summary>
              확인할 내용
              {missingCourses.length > 0 && <span>필수 과목 {missingCourses.length}개</span>}
            </summary>
            {missingCourses.length > 0 && <ul>
              {missingCourses.slice(0, 3).map((course) => <li key={`${course.track}-${course.courseCode}`}>{course.name} · {course.track}</li>)}
              {missingCourses.length > 3 && <li>외 {missingCourses.length - 3}개 과목</li>}
            </ul>}
            {(data.notes?.length ?? 0) > 0 && <ul>{data.notes?.slice(0, 2).map((note, index) => <li key={`${index}-${note}`}>{note}</li>)}</ul>}
          </details>}
        </>}
      </div>
    </section>
  );
}
