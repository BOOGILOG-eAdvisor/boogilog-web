import { useEffect, useState } from "react";
import { getAcademicSummary } from "../../../api/academicApi";
import type { MainAcademicSummaryResponse } from "../../../api/types/mainAcademic";
import { formatAcademicValue as numberText } from "../academicSummaryFormat";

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
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Academic summary could not be loaded.");
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [retry]);

  return (
    <section className="academic-summary" id="academic" aria-labelledby="academic-summary-title">
      <div className="academic-summary-card">
        <div className="dashboard-section-heading">
          <div>
            <span className="section-eyebrow">ACADEMIC OVERVIEW</span>
            <h2 id="academic-summary-title">Academic summary</h2>
          </div>
          {data && <div className="summary-track-area">
            {data.track1 && <div className="summary-track-item"><span>Track 1</span><strong>{data.track1}</strong></div>}
            {data.track2 && <div className="summary-track-item"><span>Track 2</span><strong>{data.track2}</strong></div>}
          </div>}
        </div>

        {loading && <p role="status">Loading academic summary?</p>}
        {!loading && error && <div role="alert" className="academic-summary-error">
          <p>{error}</p>
          <button type="button" onClick={() => { setLoading(true); setError(""); setRetry((value) => value + 1); }}>Retry</button>
        </div>}
        {!loading && !error && !data && <p role="status">Academic summary is not available yet.</p>}

        {!loading && !error && data && <>
          <div className="summary-academic-metrics">
            <div className="summary-credit-area">
              <div className="summary-credit-heading">
                <span>Earned credits</span>
                <strong>{numberText(data.earnedCredits)} <small>/ {numberText(data.requiredCredits)} credits</small></strong>
              </div>
              <p className="summary-description">Remaining: {numberText(data.remainingCredits)} ? Applied: {numberText(data.appliedCredits)}</p>
            </div>
            <div className="summary-gpa-area">
              <div className="summary-gpa-value"><span className="summary-label">Overall GPA</span><strong>{numberText(data.gpa, 2)}</strong><small>/ {numberText(data.maxGpa, 1)}</small></div>
              <div className="summary-gpa-value"><span className="summary-label">Major GPA</span><strong>{numberText(data.majorGpa, 2)}</strong><small>/ {numberText(data.maxGpa, 1)}</small></div>
            </div>
          </div>

          <section className="summary-credit-categories" aria-label="Credit categories">
            <h3>Credit categories</h3>
            {(data.creditCategories ?? []).length === 0
              ? <p>Category details are not available.</p>
              : <ul>{data.creditCategories?.map((category, index) => <li key={`${category.unitId ?? category.name}-${index}`}>
                <span>{category.name}</span>
                <strong>{numberText(category.earned)} / {numberText(category.required)} credits</strong>
                <small>Remaining: {numberText(category.remaining)}</small>
              </li>)}</ul>}
          </section>

          <section className="summary-extracurricular-area" aria-label="Extracurricular points">
            <h3>Extracurricular points</h3>
            <dl>
              <div><dt>Recognized total</dt><dd>{numberText(data.recognizedTotal)}</dd></div>
              <div><dt>This semester</dt><dd>{numberText(data.recognizedThisSemester)}</dd></div>
              <div><dt>Carry-over</dt><dd>{numberText(data.carryOver)}</dd></div>
              <div><dt>Required points</dt><dd>{numberText(data.requiredExtracurricularPoints)}</dd></div>
            </dl>
          </section>

          {(data.notes?.length ?? 0) > 0 && <ul className="academic-summary-notes">{data.notes?.map((note, index) => <li key={`${index}-${note}`}>{note}</li>)}</ul>}
          {(data.missingRequiredCourses?.length ?? 0) > 0 && <section className="academic-summary-missing">
            <h3>Missing required courses</h3>
            <ul>{data.missingRequiredCourses?.map((course) => <li key={`${course.track}-${course.courseCode}`}>{course.name} ({course.courseCode}) ? {course.track}</li>)}</ul>
          </section>}
        </>}
      </div>
    </section>
  );
}
