import { useEffect, useState } from "react";
import { fetchCareerList, fetchCurriculum, fetchPopularCareers, fetchUnits, recommendTracks, suggestCareers } from "./advisingApi";
import type { CareerInput, CareerSuggestion, CurriculumCourse, PopularCareer, TrackResults, Unit } from "./advisingApi";
import { liveRoadmap } from "./roadmapApi";
import { formatCourseCredits } from "./planData";

const keywords = ["웹", "서버", "클라우드", "코딩", "데이터", "AI", "게임", "그래픽", "디자인", "보안", "기획"];
const errorText = (error: unknown) => error instanceof Error ? error.message : "요청에 실패했어요.";

export function CareerSelection({ input, onChange }: { input: CareerInput; onChange: (input: CareerInput) => void }) {
  const [units, setUnits] = useState<Unit[]>([]);
  const [unitError, setUnitError] = useState("");
  const [popular, setPopular] = useState<{ track: PopularCareer[]; department: PopularCareer[]; errors: string[] } | null>(null);
  const [list, setList] = useState<string[]>([]);
  const [listError, setListError] = useState("");
  const [custom, setCustom] = useState("");
  const [extraKeyword, setExtraKeyword] = useState("");
  const [suggestions, setSuggestions] = useState<CareerSuggestion[] | null>(null);
  const [suggestError, setSuggestError] = useState("");
  const [loading, setLoading] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetchUnits(controller.signal).then(data => { if (!controller.signal.aborted) { setUnits(data); setUnitError(""); } }).catch(error => { if (!controller.signal.aborted) setUnitError(errorText(error)); });
    return () => controller.abort();
  }, [retry]);
  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      const settled = await Promise.allSettled([input.trackUnitId ? fetchPopularCareers(input.trackUnitId, "TRACK", controller.signal) : Promise.resolve([]), input.admissionUnitId ? fetchPopularCareers(input.trackUnitId || input.admissionUnitId, "DEPARTMENT", controller.signal) : Promise.resolve([])]);
      if (!controller.signal.aborted) setPopular({ track: settled[0].status === "fulfilled" ? settled[0].value : [], department: settled[1].status === "fulfilled" ? settled[1].value : [], errors: settled.flatMap(item => item.status === "rejected" ? [errorText(item.reason)] : []) });
    };
    void load();
    const unitId = input.trackUnitId || input.admissionUnitId;
    if (unitId) fetchCareerList(unitId, controller.signal).then(data => { if (!controller.signal.aborted) { setList(data); setListError(""); } }).catch(error => { if (!controller.signal.aborted) setListError(errorText(error)); });
    return () => controller.abort();
  }, [input.trackUnitId, input.admissionUnitId, retry]);
  const departments = units.filter(unit => unit.type === "학과" || unit.type === "학부" || unit.type === "전공" || unit.type?.toUpperCase().includes("DEPART"));
  const tracks = units.filter(unit => unit.type === "트랙" || unit.type?.toUpperCase().includes("TRACK"));
  function update(patch: Partial<CareerInput>) { onChange({ ...input, ...patch }); }
  function choose(career: string) { update({ career }); }
  function changeUnit(patch: Partial<CareerInput>) { setPopular(null); setList([]); setListError(""); setSuggestions(null); update({ ...patch, career: "" }); }
  async function suggest() {
    setLoading(true); setSuggestError(""); setSuggestions(null);
    try { setSuggestions(await suggestCareers(input, new AbortController().signal)); }
    catch (error) { setSuggestError(errorText(error)); }
    finally { setLoading(false); }
  }
  function choice(career: string, count?: number) {
    return <button type="button" className="ap-pill" aria-pressed={input.career === career} key={career} onClick={() => choose(career)}>{career}{count !== undefined ? ` · ${count}명` : ""}</button>;
  }
  return <section className="dashboard-card ap-input ap-career-stage">
    <h2>관심 진로 (필수)</h2><p>{liveRoadmap ? "선배들의 진로와 관심 키워드로 나의 진로를 선택하세요." : "시연용 진로 데이터 · 서버 연결 시 실제 데이터를 조회해요."}</p>
    <div className="ap-fields"><label>입학 학과<select value={input.admissionUnitId} disabled={loading} onChange={event => changeUnit({ admissionUnitId: event.target.value })}><option value="">학과 선택</option>{(departments.length ? departments : units).map(unit => <option key={unit.unitId} value={unit.unitId}>{unit.name}</option>)}</select></label>
      <label>현재 트랙<select value={input.trackUnitId} disabled={loading} onChange={event => changeUnit({ trackUnitId: event.target.value })}><option value="">트랙 미정</option>{(tracks.length ? tracks : units).map(unit => <option key={unit.unitId} value={unit.unitId}>{unit.name}</option>)}</select></label></div>
    {unitError && <p role="alert">학교 정보: {unitError} <button className="ap-button" onClick={() => setRetry(value => value + 1)}>다시 조회</button></p>}
    <div className="ap-history"><h3>같은 트랙 선배 인기 진로</h3><div className="ap-tags">{popular?.track.map(item => choice(item.career, item.count))}</div>{!input.trackUnitId ? <p>현재 트랙을 선택하면 볼 수 있어요.</p> : !popular ? <p>조회 중...</p> : !popular.track.length && <p>표시할 인기 진로가 없어요.</p>}
      <h3>같은 학과 선배 인기 진로</h3><div className="ap-tags">{popular?.department.map(item => choice(item.career, item.count))}</div>{!input.admissionUnitId ? <p>입학 학과를 선택하세요.</p> : !popular ? <p>조회 중...</p> : !popular.department.length && <p>표시할 인기 진로가 없어요.</p>}{popular?.errors.map((error, i) => <p role="alert" key={i}>인기 진로: {error}</p>)}</div>
    <div className="ap-history"><h3>관심 키워드</h3><div className="ap-tags">{[...new Set([...keywords, ...input.keywords])].map(word => <button key={word} type="button" className="ap-pill" disabled={loading || (!input.keywords.includes(word) && input.keywords.length >= 10)} aria-pressed={input.keywords.includes(word)} onClick={() => { setSuggestions(null); update({ keywords: input.keywords.includes(word) ? input.keywords.filter(item => item !== word) : [...input.keywords, word] }); }}>{word}</button>)}</div>
      <form className="ap-inline" onSubmit={event => { event.preventDefault(); if (extraKeyword.trim()) { update({ keywords: [...new Set([...input.keywords, extraKeyword.trim()])] }); setExtraKeyword(""); setSuggestions(null); } }}><input aria-label="관심 키워드 추가" placeholder="다른 관심 키워드" maxLength={30} value={extraKeyword} disabled={loading} onChange={event => setExtraKeyword(event.target.value)} /><button className="ap-button" disabled={loading || !extraKeyword.trim() || input.keywords.length >= 10}>추가</button></form>
      <label>고용24 직업선호도 검사 추천 직업 (선택)<textarea rows={2} placeholder="추천받은 직업을 쉼표로 구분해 입력" defaultValue={input.topJobs.join(", ")} disabled={loading} onChange={event => { update({ topJobs: event.target.value.split(",").map(job => job.trim().slice(0, 100)).filter(Boolean).slice(0, 5) }); setSuggestions(null); }} /></label>
      <button className="ap-button ap-primary" type="button" disabled={loading || !input.admissionUnitId || (!input.keywords.length && !input.topJobs.length)} onClick={() => void suggest()}>{loading ? "추천 중..." : "진로 자동 추천"}</button>
      {suggestError && <p role="alert">{suggestError}</p>}{suggestions && (suggestions.length ? <div className="ap-stack">{suggestions.map(item => <div className="ap-note" key={`${item.career}-${item.unitId}`}>{choice(item.career)} <strong>{item.score}점</strong><p>{item.reason}</p></div>)}</div> : <p>추천 결과가 없어요. 다른 키워드를 선택하세요.</p>)}
    </div>
    <div className="ap-history"><h3>진로 직접 선택</h3><div className="ap-tags">{[...new Set(list)].map(name => choice(name))}</div>{listError && <p role="alert">진로 목록: {listError}</p>}
      <form className="ap-inline" onSubmit={event => { event.preventDefault(); if (custom.trim()) { choose(custom.trim()); setCustom(""); } }}><input aria-label="희망 진로 직접 입력" placeholder="희망 진로 직접 입력" maxLength={100} value={custom} onChange={event => setCustom(event.target.value)} /><button className="ap-button" disabled={!custom.trim()}>선택</button></form>
      <p role="status"><strong>선택한 진로: {input.career || "아직 선택하지 않았어요."}</strong></p></div>
  </section>;
}

export function TrackRecommendation({ input, selectedUnitId, onSelect }: { input: CareerInput; selectedUnitId: string; onSelect: (unit: Unit) => void }) {
  const [result, setResult] = useState<TrackResults | null>(null);
  const [error, setError] = useState("");
  const [curriculum, setCurriculum] = useState<{ unitId: string; courses: CurriculumCourse[]; error: string } | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    recommendTracks(input, controller.signal).then(data => { if (!controller.signal.aborted) { setResult(data); setError(""); } }).catch(error => { if (!controller.signal.aborted) setError(errorText(error)); });
    return () => controller.abort();
  }, [input, retry]);
  useEffect(() => {
    if (!selectedUnitId) return;
    const controller = new AbortController();
    fetchCurriculum(selectedUnitId, controller.signal).then(courses => { if (!controller.signal.aborted) setCurriculum({ unitId: selectedUnitId, courses, error: "" }); }).catch(error => { if (!controller.signal.aborted) setCurriculum({ unitId: selectedUnitId, courses: [], error: errorText(error) }); });
    return () => controller.abort();
  }, [selectedUnitId, retry]);
  if (error) return <section className="dashboard-card ap-input" role="alert"><h2>트랙 추천 조회 실패</h2><p>{error}</p><button className="ap-button" onClick={() => { setError(""); setResult(null); setRetry(value => value + 1); }}>다시 조회</button></section>;
  if (!result) return <section className="dashboard-card ap-input" role="status">트랙을 추천받는 중이에요.</section>;
  return <div className="ap-stack"><section className="dashboard-card ap-recommendation"><h2>트랙 추천 결과</h2><p>{input.career} · {liveRoadmap ? "서버 추천" : "시연용 추천"}</p>
    {([ ["성적 기반", result.byGrades], ["진로 기반", result.byCareer] ] as const).map(([label, items]) => <div className="ap-history" key={label}><h3>{label}</h3>{items.length ? items.map(item => <div className="ap-note" key={item.unitId}><div className="ap-split"><strong>{item.name} · {item.score}점</strong><button type="button" className="ap-button" aria-pressed={selectedUnitId === item.unitId} onClick={() => onSelect(item)}>{selectedUnitId === item.unitId ? "선택됨" : "트랙 선택"}</button></div><p>{item.reason}</p></div>) : <p>추천 결과가 없어요.</p>}</div>)}
    {result.combination?.message && <div className="ap-note"><strong>1·2트랙 조합 제안</strong><p>{result.combination.message}</p><p>{[result.combination.track1?.name, result.combination.track2?.name].filter(Boolean).join(" + ")}</p></div>}
    {Boolean(result.preparing?.length) && <div className="ap-history"><h3>교육과정 준비 중</h3>{result.preparing?.map(item => <p key={item.unitId}>{item.name} · {item.reason}</p>)}</div>}
    {result.seniors.length > 0 && <div className="ap-history"><h3>추천 트랙 선배</h3><ul>{result.seniors.map(item => <li key={item.userId}>{item.displayName}</li>)}</ul></div>}</section>
    {selectedUnitId && <section className="dashboard-card ap-input"><h2>선택한 트랙 교육과정</h2><p>{liveRoadmap ? "학교 교육과정 API 조회" : "실제 학교 교육과정 오프라인 사본"}</p>{curriculum?.unitId !== selectedUnitId ? <p role="status">교육과정 조회 중...</p> : curriculum.error ? <p role="alert">{curriculum.error} <button className="ap-button" onClick={() => setRetry(value => value + 1)}>다시 조회</button></p> : curriculum.courses.length ? <ul className="ap-detail-list">{curriculum.courses.map((course, index) => <li key={`${course.code}-${index}`}><div><strong>{course.name}</strong><small>{course.code} · {course.category ?? "이수구분 미정"}{course.year && course.semester ? ` · ${course.year}학년 ${course.semester}학기` : ""}</small></div>{formatCourseCredits(course.credits)}</li>)}</ul> : <p>등록된 교육과정이 없어요.</p>}</section>}</div>;
}

