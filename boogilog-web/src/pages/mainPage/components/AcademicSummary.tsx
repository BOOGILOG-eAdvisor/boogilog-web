
import { academicSummary } from "../data/mockMainPage";

export default function AcademicSummary() {
  const data = academicSummary;

  const creditRate = Math.min(
    (data.earnedCredits / data.requiredCredits) * 100,
    100
  );

  const items = [
    {
      label: "총 취득 학점",
      value: `${data.earnedCredits}`,
      unit: `/ ${data.requiredCredits}학점`,
      description: "졸업 기준 대비",
    },
    {
      label: "이번 학기 신청",
      value: `${data.appliedCredits}`,
      unit: "학점",
      description: "현재 학기 기준",
    },
    {
      label: "전체 평점",
      value: data.gpa.toFixed(2),
      unit: `/ ${data.maxGpa}`,
      description: "누적 평균 평점",
    },
    {
      label: "비교과 활동",
      value: `${data.extracurricular}`,
      unit: "%",
      description: "목표 달성률",
    },
  ];

  return (
    <section className="academic-summary" id="academic">
      <div className="dashboard-section-heading">
        <div>
          <span className="section-eyebrow">ACADEMIC OVERVIEW</span>
          <h2>나의 학업 현황</h2>
        </div>

        <span className="summary-period">2026학년도 2학기</span>
      </div>

      <div className="summary-grid">
        {items.map((item, index) => (
          <article className="summary-card" key={item.label}>
            <span className="summary-label">{item.label}</span>

            <div className="summary-value">
              <strong>{item.value}</strong>
              <span>{item.unit}</span>
            </div>

            <span className="summary-description">
              {item.description}
            </span>

            {index === 0 && (
              <div className="summary-progress">
                <div style={{ width: `${creditRate}%` }} />
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
