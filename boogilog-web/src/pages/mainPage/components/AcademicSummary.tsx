import { academicSummary } from "../data/mockMainPage";

export default function AcademicSummary() {
  const data = academicSummary;

  const creditRate = Math.min(
    (data.earnedCredits / data.requiredCredits) * 100,
    100
  );

  const extracurricularRate = Math.min(
    (data.recognizedTotal / data.requiredExtracurricularPoints) * 100,
    100
  );

  return (
    <section className="academic-summary" id="academic">
      <div className="dashboard-section-heading">
        <div>
          <span className="section-eyebrow">ACADEMIC OVERVIEW</span>
          <h2>나의 학업 현황</h2>
        </div>

        <span className="summary-period">2026학년도 2학기</span>
      </div>

      <div className="academic-summary-card">
        <div className="summary-credit-area">
          <div className="summary-credit-heading">
            <span>총 취득 학점</span>
            <strong>
              {data.earnedCredits}
              <small> / {data.requiredCredits}학점</small>
            </strong>
          </div>

          <div className="summary-progress">
            <div style={{ width: `${creditRate}%` }} />
          </div>

          <div className="summary-credit-footer">
            <span>졸업 기준 {data.requiredCredits}학점</span>
            <span>이번 학기 신청 {data.appliedCredits}학점</span>
          </div>
        </div>

        <div className="summary-divider" />

        <div className="summary-gpa-area">
          <span className="summary-label">전체 평점</span>
          <strong>{data.gpa.toFixed(2)}</strong>
          <small>/ {data.maxGpa}</small>
          <span className="summary-description">누적 평균 평점</span>
        </div>

        <div className="summary-extracurricular-area">
          <div className="summary-extracurricular-heading">
            <div>
              <span className="summary-label">비교과 포인트</span>
              <strong>
                {data.recognizedTotal}
                <small> / {data.requiredExtracurricularPoints}점</small>
              </strong>
            </div>
            <span className="summary-point-cap">학기당 최대 200점 인정</span>
          </div>

          <div className="summary-progress">
            <div style={{ width: `${extracurricularRate}%` }} />
          </div>

          <div className="summary-point-details">
            <div>
              <span>누적 취득</span>
              <strong>{data.earnedTotal}점</strong>
            </div>
            <div>
              <span>이번 학기 인정</span>
              <strong>{data.recognizedThisSemester}점</strong>
            </div>
            <div>
              <span>다음 학기 이월</span>
              <strong>{data.carryOver}점</strong>
            </div>
            <div>
              <span>졸업까지 잔여</span>
              <strong>
                {Math.max(
                  data.requiredExtracurricularPoints - data.recognizedTotal,
                  0
                )}
                점
              </strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}