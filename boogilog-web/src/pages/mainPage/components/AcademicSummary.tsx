import { useEffect, useState } from "react";
import { getAcademicSummary } from "../../../api/academicApi";
import type { MainAcademicSummaryResponse } from "../../../api/types/mainAcademic";
import { formatAcademicValue as formatValue } from "../academicSummaryFormat";
import "./AcademicSummary.css";

function getProgress(earned: number, required: number | null): number | null {
  if (required === null || required <= 0) return null;
  return Math.max(0, Math.min(100, (earned / required) * 100));
}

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
  const creditProgress = data ? getProgress(data.earnedCredits, data.requiredCredits) : null;
  const tracks = data ? [data.track1, data.track2].filter((track): track is string => Boolean(track)) : [];

  return (
    <section className="academic-summary" id="academic" aria-labelledby="academic-summary-title">
      <div className="academic-summary-card academic-summary-redesign">
        <header className="academic-overview-header">
          <div>
            <span className="section-eyebrow">학업 요약</span>
            <h2 id="academic-summary-title">나의 학업 현황</h2>
          </div>
          {tracks.length > 0 && <div className="academic-track-chips" aria-label="선택 트랙">
            {tracks.map((track) => <span key={track}>{track}</span>)}
          </div>}
        </header>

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
              {creditProgress === null
                ? <p className="academic-progress-unknown">졸업 기준 학점 정보가 아직 없어요.</p>
                : <div
                  className="academic-progress-track"
                  role="progressbar"
                  aria-label="졸업 기준 학점 진행률"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={creditProgress}
                >
                  <span style={{ width: `${creditProgress}%` }} />
                </div>}
              <p>
                남은 학점 <strong>{formatValue(data.remainingCredits)}</strong>
                <span> · </span>
                적용 학점 <strong>{formatValue(data.appliedCredits)}</strong>
              </p>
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
            <section className="academic-category-section" aria-label="이수 구분별 학점">
              <div className="academic-section-heading">
                <h3>이수 구분</h3>
                <span>{categories.length}개 영역</span>
              </div>
              {categories.length === 0
                ? <p className="academic-summary-empty">영역별 학점 정보가 없어요.</p>
                : <ul className="academic-category-list">{categories.slice(0, 4).map((category, index) => {
                  const progress = getProgress(category.earned, category.required);
                  return <li key={`${category.unitId ?? category.name}-${index}`}>
                    <div className="academic-category-heading">
                      <strong>{category.name}</strong>
                      <span>{formatValue(category.earned)} / {formatValue(category.required)}학점</span>
                    </div>
                    {progress !== null && <div className="academic-progress-track" aria-hidden="true">
                      <span style={{ width: `${progress}%` }} />
                    </div>}
                  </li>;
                })}</ul>}
            </section>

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
