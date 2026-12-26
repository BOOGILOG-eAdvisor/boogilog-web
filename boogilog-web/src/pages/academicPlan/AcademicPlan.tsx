import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import MainHeader from "../../components/layouts/MiniHeader";
import RoadmapScreen from "./RoadmapScreen";
import { CareerSelection, TrackRecommendation } from "./CareerSteps";
import { emptyCareer, fetchCurriculum, fetchUnits } from "./advisingApi";
import type { CareerInput, Unit, CurriculumCourse } from "./advisingApi";
import { liveRoadmap } from "./roadmapApi";
import { academicOptions, careers, catalog, graduationProgress, mockStudent, themes, normalizeStoredPlan } from "./planData";
import type { PlanCourse } from "./planData";
import "./academicPlan.css";

const steps = [
  { route: "", label: "학업정보 입력", title: "학업정보를 입력하세요", description: "입학 연도와 이수 현황을 바탕으로 학생별 교육과정을 확인해요." },
  { route: "/career", label: "진로 선택", title: "어떤 진로에 관심 있나요?", description: "관심 있는 진로를 고르면 관련 트랙과 과목을 추천해 드려요." },
  { route: "/recommendation", label: "추천 결과", title: "내 진로에 맞는 트랙", description: "선택한 진로와 이수 현황을 바탕으로 추천 트랙과 과목을 확인해요." },
  { route: "/plan", label: "학기별 로드맵", title: "나의 학업 로드맵", description: "1학년부터 4학년까지 수강 계획을 살펴보고 학기별로 조정해요." },
];

const defaults = {
  entry: mockStudent.entry, year: mockStudent.year, college: mockStudent.college,
  track: mockStudent.track, credits: mockStudent.credits, completed: mockStudent.completed,
  career: 0, careerSelected: false, careerInput: emptyCareer, chosenTrack: null as Unit | null, postgradPlan: null as string | null, theme: 0, plan: null as PlanCourse[][] | null,
};
type Draft = typeof defaults;

function restoreDraft(): Draft {
  try {
    const current = localStorage.getItem("boogilog-academic-plan-v2");
    const saved: Partial<Draft> | null = JSON.parse(current ?? localStorage.getItem("boogilog-academic-plan-v1") ?? "null");
    if (!saved || !careers[saved.career ?? 0] || !themes[saved.theme ?? 0]) return defaults;
    if (!current) saved.plan = null; // v1의 기존 과목 배열은 새로운 블록 API 형식과 다르다.
    if (saved.plan) saved.plan = normalizeStoredPlan(saved.plan);
    if (saved.careerSelected === undefined) saved.careerSelected = Boolean(saved.plan) || ((saved.career ?? 0) > 0 && (saved.career ?? 0) < 5);
    if (saved.career === 5) { saved.careerSelected = false; saved.career = 0; }
    return { ...defaults, ...saved, careerInput: { ...emptyCareer, ...saved.careerInput }, careerSelected: Boolean(saved.careerInput?.career && saved.careerInput?.admissionUnitId) };
  } catch {
    return defaults;
  }
}

function Compass({ theme }: { theme: (typeof themes)[number] }) {
  return (
    <figure className="ap-art" style={{ backgroundColor: theme.color }} aria-hidden="true">
      <svg viewBox="0 0 370 146" fill="none">
        <path d="M18 8v130M38 8v130M58 8v130M78 8v130M98 8v130M118 8v130M138 8v130M158 8v130M178 8v130M12 18h175M12 38h175M12 58h175M12 78h175M12 98h175M12 118h175M12 138h175" stroke={theme.highlight} opacity=".3" />
        <circle cx="274" cy="73" r="66" stroke={theme.highlight} />
        <circle cx="274" cy="73" r="54" stroke={theme.highlight} opacity=".7" />
        <path d="M10 123C45 127 43 43 83 42s36 64 67 60 38-36 65-28h59" stroke="white" strokeWidth="2" strokeLinecap="round" strokeDasharray="5 5" />
        <path d="m274 27 10 34 24-16-16 23 30 5-30 8 16 25-24-15-10 29-9-29-25 15 16-25-30-8 30-5-16-23 25 16z" fill={theme.highlight} />
        <path d="m274 27 9 37 39 9-39 9-9 38-9-38-39-9 39-9z" fill="white" />
        {[ [32, 118], [82, 42], [149, 102], [274, 73] ].map(([x, y]) => (
          <g key={x}><circle cx={x} cy={y} r="7" fill={theme.highlight} /><circle cx={x} cy={y} r="3" fill="white" /></g>
        ))}
      </svg>
    </figure>
  );
}

function Meter({ label, total, remaining, ratio, green = false }: {
  label: string; total: string; remaining: string; ratio: number; green?: boolean;
}) {
  return (
    <div className="ap-meter">
      <div><span>{label}</span><strong>{total}</strong></div><small>{remaining}</small>
      <progress className={green ? "ap-green" : ""} value={ratio} max={1} aria-label={label} />
    </div>
  );
}

export default function AcademicPlan() {
  const { step } = useParams();
  const index = steps.findIndex(item => item.route === (step ? "/" + step : ""));
  const [draft, setDraft] = useState(restoreDraft);
  const [showCourses, setShowCourses] = useState(false);
  const [historyCourse, setHistoryCourse] = useState("");
  const [units, setUnits] = useState<Unit[]>([]);
  const [historyCatalog, setHistoryCatalog] = useState<CurriculumCourse[]>(liveRoadmap ? [] : catalog);
  const [schoolError, setSchoolError] = useState("");
  const careerReady = Boolean(draft.careerInput.career.trim() && draft.careerInput.admissionUnitId);
  const heading = steps[index];
  const graduation = graduationProgress(draft.credits, draft.completed);

  useEffect(() => {
    try { localStorage.setItem("boogilog-academic-plan-v2", JSON.stringify(draft)); }
    catch { /* The current session still works if storage is unavailable. */ }
  }, [draft]);
  useEffect(() => {
    if (!heading) return;
    const originalTitle = document.title;
    document.title = heading.label + " | 한성 e-ADVISOR";
    window.scrollTo(0, 0);
    document.getElementById("ap-heading")?.focus({ preventScroll: true });
    return () => { document.title = originalTitle; };
  }, [heading]);

  useEffect(() => {
    if (index !== 0) return;
    const controller = new AbortController();
    fetchUnits(controller.signal).then(data => { if (!controller.signal.aborted) setUnits(data); }).catch(error => { if (!controller.signal.aborted) setSchoolError(String(error)); });
    const unitId = draft.careerInput.trackUnitId || draft.careerInput.admissionUnitId;
    if (unitId) fetchCurriculum(unitId, controller.signal).then(data => { if (!controller.signal.aborted) setHistoryCatalog(data); }).catch(error => { if (!controller.signal.aborted) setSchoolError(String(error)); });
    return () => controller.abort();
  }, [index, draft.careerInput.trackUnitId, draft.careerInput.admissionUnitId]);

  function updateCareer(input: CareerInput) {
    setDraft(previous => ({ ...previous, careerInput: input, careerSelected: Boolean(input.career && input.admissionUnitId), chosenTrack: null }));
  }

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft(previous => ({ ...previous, [key]: value, ...(key === "entry" && previous.entry !== value ? { plan: null } : {}) }));
  }

  if (!heading) return <Navigate to="/roadmap" replace />;
  if (index >= 2 && !careerReady) return <Navigate to="/roadmap/career" replace />;
  if (index === 3 && !draft.chosenTrack) return <Navigate to="/roadmap/recommendation" replace />;
  const details = index === 0
    ? [["학교", academicOptions.school], ["교육과정", draft.entry], ["현재 학년", draft.year], ["이수 학점", draft.credits + "학점"]]
    : [["교육과정", draft.entry], ["소속", draft.college], ["관심 진로", draft.careerInput.career || "선택 전"], ["수강 이력", draft.completed.length + "과목 입력"]];

  return (
    <div className="main-page academic-plan">
      <MainHeader />
      <main className="main-container ap-container">
        <nav aria-label="학업 설계 단계" className="ap-steps">
          <ol>{steps.map((item, i) => (
            <li key={item.route}>
              {i < index ? <Link to={"/roadmap" + item.route}><b>✓</b>{item.label}</Link> :
                <span aria-current={i === index ? "step" : undefined}><b>{i + 1}</b>{item.label}</span>}
            </li>
          ))}</ol>
        </nav>
        <section className="ap-intro">
          <div><h1 id="ap-heading" tabIndex={-1}>{heading.title}</h1><p>{heading.description}</p></div>
          <Compass theme={themes[draft.theme]} />
        </section>

        {index < 2 && (
          <div className="ap-grid">
            {index === 0 ? (
              <section className="dashboard-card ap-input">
                <h2>기본 학업정보</h2>
                <p>입학 연도, 소속과 이수 현황을 입력하세요.</p>
                <div className="ap-fields">
                  <label>대학교<select defaultValue={academicOptions.school}><option>{academicOptions.school}</option></select></label>
                  <label>입학 연도<select value={draft.entry} onChange={e => update("entry", e.target.value)}>{academicOptions.admissionYears.map(year => <option key={year}>{year}학년도</option>)}</select></label>
                  <label>현재 학년<select value={draft.year} onChange={e => update("year", e.target.value)}>{[1, 2, 3, 4].map(year => <option key={year}>{year}학년</option>)}</select></label>
                  <label>소속 단과대학<select value={draft.college} onChange={e => update("college", e.target.value)}>{academicOptions.colleges.map(college => <option key={college}>{college}</option>)}</select></label>
                  <><label>입학 학과<select value={draft.careerInput.admissionUnitId} onChange={e => { setHistoryCatalog([]); updateCareer({ ...draft.careerInput, admissionUnitId: e.target.value }); }}><option value="">학과 선택</option>{units.filter(unit => unit.type !== "트랙" && !unit.type?.toUpperCase().includes("TRACK")).map(unit => <option key={unit.unitId} value={unit.unitId}>{unit.name}</option>)}</select></label><label>현재 트랙<select value={draft.careerInput.trackUnitId} onChange={e => { setHistoryCatalog([]); updateCareer({ ...draft.careerInput, trackUnitId: e.target.value }); }}><option value="">트랙 미정</option>{units.filter(unit => unit.type === "트랙" || unit.type?.toUpperCase().includes("TRACK")).map(unit => <option key={unit.unitId} value={unit.unitId}>{unit.name}</option>)}</select></label></>
                  <label>이수 학점<input type="number" min="0" max="200" value={draft.credits} onChange={e => update("credits", Math.min(200, Math.max(0, Math.trunc(Number(e.target.value) || 0))))} /></label>
                </div>
                {schoolError && <p role="alert">학교 데이터: {schoolError}</p>}
                <div className="ap-history">
                  <h3>수강 이력</h3><p>이미 이수한 과목을 추천과 졸업 요건 점검에 반영해요.</p>
                  <div className="ap-tags">{draft.completed.map(name => <button type="button" className="ap-pill" key={name} aria-label={name + " 제거"} onClick={() => update("completed", draft.completed.filter(course => course !== name))}>{name} ×</button>)}</div>
                  <button className="ap-button" type="button" onClick={() => setShowCourses(open => !open)} aria-expanded={showCourses}>＋ 수강 과목 추가</button>
                  {showCourses && <form className="ap-inline" onSubmit={e => {
                    e.preventDefault();
                    if (historyCourse && !draft.completed.includes(historyCourse)) {
                      update("completed", [...draft.completed, historyCourse]); setHistoryCourse(""); setShowCourses(false);
                    }
                  }}><select aria-label="수강 이력에 추가할 과목" value={historyCourse} onChange={e => setHistoryCourse(e.target.value)}><option value="">과목 선택</option>{historyCatalog.filter(item => !draft.completed.includes(item.name)).map(item => <option key={item.code}>{item.name}</option>)}</select><button className="ap-button ap-primary" disabled={!historyCourse}>추가</button></form>}
                </div>
              </section>
            ) : (
              <CareerSelection input={draft.careerInput} onChange={updateCareer} />
            )}
            <aside className="dashboard-card ap-aside">
              <span className="ap-pill">{index ? "추천에 사용하는 정보" : "적용 기준"}</span>
              <h2>{index ? "선택 내용" : "입력 정보 미리보기"}</h2>
              <dl>{details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
              <p className="ap-note">{index ? "추천 결과에서 관련 트랙, 추천 이유와 수강하면 좋은 과목을 볼 수 있어요." : "비교과 포인트와 남은 졸업 학점은 로드맵에서 함께 확인할 수 있어요."}</p>
            </aside>
          </div>
        )}

        {index === 2 && (
          <div className="ap-grid">
            <TrackRecommendation input={draft.careerInput} selectedUnitId={draft.chosenTrack?.unitId ?? ""} onSelect={unit => setDraft(previous => ({ ...previous, chosenTrack: unit, plan: previous.chosenTrack?.unitId === unit.unitId ? previous.plan : null }))} />
            <aside className="dashboard-card ap-aside"><span className="ap-pill">입학 · {draft.entry}</span><h2>졸업 요건 미리보기</h2>
              <Meter label="졸업 학점" total={`${draft.credits} / ${graduation.creditTarget}학점`} remaining={graduation.missingCredits + "학점 남음"} ratio={Math.min(draft.credits / graduation.creditTarget, 1)} />
              <Meter label="비교과 포인트" total={`${graduation.earnedPoints} / ${graduation.pointTarget}P`} remaining={graduation.missingPoints + "P 남음"} ratio={graduation.earnedPoints / graduation.pointTarget} green />
              <div className="ap-warning"><strong>필수 이수 확인</strong><p>{graduation.missingCourses.length ? `${graduation.missingCourses.join(", ")} 미이수` : "시연 기준 필수 과목을 이수했어요."}</p></div>
            </aside>
          </div>
        )}

        {index === 3 && <RoadmapScreen key={`${draft.entry}-${draft.chosenTrack?.unitId}`}
          editedPlan={draft.plan} updatePlan={(updater, initial) => setDraft(previous => ({ ...previous, plan: updater(previous.plan ?? initial) }))}
          resetPlan={() => update("plan", null)}
          postgradPlan={draft.postgradPlan} saveMockPostgradPlan={value => update("postgradPlan", value)}
          unitId={draft.chosenTrack?.unitId ?? ""} track={draft.chosenTrack?.name ?? draft.track} entry={draft.entry} credits={draft.credits} completed={draft.completed}
        />}

        {index < 3 && <div className="ap-actions">
          {index > 0 && <Link className="ap-button" to={"/roadmap" + steps[index - 1].route}>← {index === 1 ? "학업정보 입력" : "진로 다시 선택"}</Link>}
          {(index === 1 && !careerReady) || (index === 2 && !draft.chosenTrack) ? <button type="button" className="ap-button ap-primary" disabled>{index === 1 ? "입학 학과와 진로를 선택하세요" : "추천 트랙을 선택하세요"}</button> : <Link className="ap-button ap-primary" to={"/roadmap" + steps[index + 1].route}>{["다음 · 진로 선택", "추천 결과 보기", "내 로드맵 만들기"][index]} →</Link>}
        </div>}
      </main>
      <footer className="main-footer ap-footer">
        <label>대표 그래픽 색상<select value={draft.theme} onChange={e => update("theme", Number(e.target.value))}>{themes.map((theme, i) => <option key={theme.label} value={i}>{theme.label}</option>)}</select></label>
        <span>HANSUNG UNIVERSITY · STUDENT e-ADVISOR</span>
        <small>{liveRoadmap ? "교육과정은 서버에서 조회합니다. 일부 학업 현황은 시연값일 수 있어요." : "교육과정은 실제 학교 데이터 사본이며 학업 현황과 추천은 시연용입니다."}</small>
      </footer>
    </div>
  );
}
