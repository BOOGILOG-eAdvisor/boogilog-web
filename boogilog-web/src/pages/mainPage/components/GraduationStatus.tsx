
import { creditCategories } from "../data/mockMainPage";

export default function GraduationStatus() {
  return (
    <section className="dashboard-card graduation-card">
      <div className="dashboard-section-heading">
        <div>
          <span className="section-eyebrow">GRADUATION</span>
          <h2>졸업 이수 현황</h2>
        </div>

        <button type="button" className="small-text-button">
          상세 보기 →
        </button>
      </div>

      <div className="graduation-list">
        {creditCategories.map((item) => {
          const rate = Math.min(
            (item.earned / item.required) * 100,
            100
          );

          return (
            <div className="graduation-item" key={item.name}>
              <div className="graduation-item-info">
                <strong>{item.name}</strong>
                <span>
                  {item.earned} / {item.required}학점
                </span>
              </div>

              <div className="graduation-progress">
                <div style={{ width: `${rate}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="graduation-notice">
        <span>ⓘ</span>
        <p>
          졸업 요건 및 이수 판정은 학과별 교육과정에 따라 달라질 수 있습니다.
        </p>
      </div>
    </section>
  );
}
