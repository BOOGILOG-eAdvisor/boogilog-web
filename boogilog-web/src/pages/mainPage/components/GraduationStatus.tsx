import { graduationRequirements } from "../data/mockMainPage";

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
  const rate =
    item.required > 0
      ? Math.min((item.earned / item.required) * 100, 100)
      : 0;

  return (
    <div className="graduation-item">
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
}

function TrackSection({ track }: { track: TrackData }) {
  return (
    <div className="graduation-track">
      <h3>{track.name}</h3>

      <div className="graduation-list">
        {track.items.map((item) => (
          <CreditProgress key={item.name} item={item} />
        ))}
      </div>
    </div>
  );
}

export default function GraduationStatus() {
  const { track1, track2, commonRequirements } =
    graduationRequirements;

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

      <div className="graduation-track-list">
        <TrackSection track={track1} />
        <TrackSection track={track2} />
      </div>

      <div className="graduation-common">
        <h3>공통 졸업요건</h3>

        <div className="graduation-list">
          {commonRequirements.map((item) => (
            <CreditProgress key={item.name} item={item} />
          ))}
        </div>
      </div>

      <div className="graduation-notice">
        <span>ⓘ</span>
        <p>
          졸업 요건 및 이수 판정은 입학 연도와 학과별 교육과정에 따라
          달라질 수 있습니다.
        </p>
      </div>
    </section>
  );
}