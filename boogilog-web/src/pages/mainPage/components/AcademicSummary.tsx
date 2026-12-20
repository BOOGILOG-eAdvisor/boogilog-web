import { academicSummary, graduationRequirements } from "../data/mockMainPage";

interface CreditItem {
  name: string;
  earned: number;
  required: number;
}

interface TrackData {
  name: string;
  items: CreditItem[];
}

function CreditProgress({ item }: { item: CreditItem }) {
  const rate = item.required > 0 ? Math.min((item.earned / item.required) * 100, 100) : 0;
  return (
    <div className="graduation-item">
      <div className="graduation-item-info">
        <strong>{item.name}</strong>
        <span>{item.earned} / {item.required}학점</span>
      </div>
      <div className="graduation-progress"><div style={{ width: `${rate}%` }} /></div>
    </div>
  );
}

function TrackSection({ track }: { track: TrackData }) {
  return (
    <div className="graduation-track">
      <h3>{track.name}</h3>
      <div className="graduation-list">
        {track.items.map((item) => <CreditProgress key={item.name} item={item} />)}
      </div>
    </div>
  );
}

export default function AcademicSummary() {
  const data = academicSummary;
  const { track1, track2 } = graduationRequirements;

  return (
    <section className="academic-summary" id="academic">
      <div className="academic-summary-card">
        <div className="dashboard-section-heading">
          <div>
            <span className="section-eyebrow">ACADEMIC OVERVIEW</span>
            <h2>나의 학업 현황</h2>
          </div>
          <span className="summary-period">2026학년도 2학기</span>
        </div>
        <div className="summary-academic-metrics">
          <div className="summary-credit-area">
            <div className="summary-credit-heading">
              <span>취득 학점</span>
              <strong>{data.earnedCredits}<small> / {data.requiredCredits}학점</small></strong>
            </div>
            <div className="summary-credit-breakdown">
              <span>전공 <strong>72학점</strong></span>
              <span>교양 <strong>36학점</strong></span>
            </div>
          </div>
          <div className="summary-gpa-area">
            <div className="summary-gpa-value">
              <span className="summary-label">전체 평점</span>
              <strong>{data.gpa.toFixed(2)}</strong><small>/ {data.maxGpa}</small>
            </div>
            <div className="summary-gpa-value">
              <span className="summary-label">전공 평점</span>
              <strong>{data.majorGpa.toFixed(2)}</strong><small>/ {data.maxGpa}</small>
            </div>
          </div>
        </div>
        <div className="summary-extracurricular-area">
          <div className="summary-extracurricular-heading">
            <span className="summary-label">비교과 포인트</span>
            <span className="summary-point-cap">이번 학기 취득 최대 300</span>
          </div>
          <strong className="summary-points-total">200 <small>/ 800점</small></strong>
        </div>
        <section className="graduation-summary-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="section-eyebrow">GRADUATION</span>
              <h2>졸업 이수 현황</h2>
            </div>
            <button type="button" className="small-text-button">상세 보기 →</button>
          </div>
          <div className="graduation-track-list">
            <TrackSection track={track1} />
            <TrackSection track={track2} />
          </div>
        </section>
      </div>
    </section>
  );
}
