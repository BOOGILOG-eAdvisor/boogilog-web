import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import V2Header from "../V2Header";
import { liveMock } from "../ui";
import { Go } from "../Go";
import { kindStyle, ui } from "../ui";
import { addCompletion, deleteCompletion, errorMessage, getCompletions, listRoadmaps, updateBlockStatus } from "../api/studentApi";
import type { Completion, CompletionInput } from "../api/studentApi";
import ProgramPoints from "../ProgramPoints";
import PdfImport from "../PdfImport";
import GePanel from "../GePanel";
import { getGeneralEducation } from "../api/geApi";
import type { GeStatus } from "../api/geApi";
import { fetchAcademicSummary, fetchCourses, fetchRoadmapDetail } from "../../pages/academicPlan/roadmapApi";
import type { CourseOption } from "../../pages/academicPlan/roadmapApi";

const MAIN_GRADES = ["A+", "A0", "B+", "B0", "C+", "P"], MORE_GRADES = ["C0", "D+", "D0", "F", "NP"];
const POINT: Record<string, number> = { "A+": 4.5, A0: 4, "B+": 3.5, B0: 3, "C+": 2.5, C0: 2, "D+": 1.5, D0: 1, F: 0 };
const failed = (grade: string) => grade === "F" || grade === "NP";
/** C+ 이하(F·NP 포함)는 재수강할 수 있어요 */
const canRetake = (grade?: string | null) => !!grade && ["C+", "C0", "C", "D+", "D0", "D", "F", "NP"].includes(grade.toUpperCase());
const termOf = (r: { academicYear: number; semester: number }) => `${r.academicYear}-${r.semester}`;
/** 성적을 넣을 수 있는 기록: 수강 중이거나, 이수했지만 성적이 비어 있는 과목. 이미 성적이 있으면 바꾸지 않아요. */
const isOpen = (r: Completion) => r.status === "IN_PROGRESS" || (r.status === "COMPLETED" && !r.grade);
function thisTerm(today = new Date()) {
  const month = today.getMonth() + 1;
  return { academicYear: month < 3 ? today.getFullYear() - 1 : today.getFullYear(), semester: month >= 3 && month <= 8 ? 1 : 2 };
}
const inputOf = (r: Completion): CompletionInput => ({ courseCode: r.courseCode, courseName: r.name, academicYear: r.academicYear, semester: r.semester, category: r.category, credits: r.credits, grade: r.grade, status: r.status });
const earned = () => fetchAcademicSummary(new AbortController().signal).then(s => s.earnedCredits).catch(() => null);

/** TODO(API): 성적 수정 API가 생기면 한 번의 호출로 바꿔요. 지금은 지우고 다시 추가하며, 실패하면 원래 기록을 되돌려요. */
async function saveGrade(row: Completion, grade: string) {
  await deleteCompletion(row.id);
  try { await addCompletion({ ...inputOf(row), grade, status: failed(grade) ? "FAILED" : "COMPLETED" }); }
  catch (e) {
    try { await addCompletion(inputOf(row)); }
    catch { throw new Error(`${row.name} 기록을 되돌리지 못했어요. 아래 과목 추가에서 다시 넣어 주세요. (${errorMessage(e)})`, { cause: e }); }
    throw new Error(`${row.name} 성적을 저장하지 못해 원래 기록을 되돌렸어요. (${errorMessage(e)})`, { cause: e });
  }
}
/** 로드맵에 남아 있는 같은 과목 블록도 이수로 바꿔요. */
async function completeBlocks(codes: Set<string>) {
  const details = await Promise.all((await listRoadmaps()).map(r => fetchRoadmapDetail(r.id)));
  for (const b of details.flatMap(d => d.plan.flat())) if (b.code && codes.has(b.code) && b.status !== "COMPLETED") await updateBlockStatus(b.id, "COMPLETED");
}

export default function RecordLivePage() {
  const [rows, setRows] = useState<Completion[]>([]), [loading, setLoading] = useState(true), [busy, setBusy] = useState(false);
  const [error, setError] = useState(""), [notice, setNotice] = useState("");
  const [term, setTerm] = useState(termOf(thisTerm())), [grades, setGrades] = useState<Record<number, string>>({});
  const [done, setDone] = useState<{ before: number | null; after: number | null; gpa: string } | null>(null);
  const [query, setQuery] = useState(""), [options, setOptions] = useState<CourseOption[]>([]), [code, setCode] = useState("");
  const [year, setYear] = useState(String(thisTerm().academicYear)), [semester, setSemester] = useState(String(thisTerm().semester)), [newGrade, setNewGrade] = useState("");

  const [ge, setGe] = useState<GeStatus | null>(null), [geError, setGeError] = useState("");
  useEffect(() => {
    if (loading) return;
    let active = true;
    getGeneralEducation().then(g => { if (active) { setGe(g); setGeError(""); } }).catch(e => { if (active) setGeError(errorMessage(e)); });
    return () => { active = false; };
  }, [rows, loading]);
  useEffect(() => {
    let active = true;
    getCompletions().then(list => {
      if (!active) return;
      setRows(list);
      // 이번 학기 기록이 없으면 성적을 넣을 과목이 있는 학기, 그것도 없으면 가장 최근 학기를 먼저 보여줘요.
      const now = termOf(thisTerm()), terms = [...new Set(list.map(termOf))].sort().reverse();
      if (!terms.includes(now)) setTerm([...new Set(list.filter(isOpen).map(termOf))].sort().reverse()[0] ?? terms[0] ?? now);
    }).catch(e => { if (active) setError(errorMessage(e)); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    const c = new AbortController();
    const timer = window.setTimeout(() => { fetchCourses(c.signal, query).then(r => { if (!c.signal.aborted) setOptions(r); }).catch(e => { if (!c.signal.aborted) setError(errorMessage(e)); }); }, 250);
    return () => { clearTimeout(timer); c.abort(); };
  }, [query]);
  const run = useCallback(async (work: () => Promise<void>) => {
    setBusy(true); setError(""); setNotice(""); setDone(null);
    try { await work(); } catch (e) { setError(errorMessage(e)); }
    try { setRows(await getCompletions()); } catch (e) { setError(errorMessage(e)); }
    setBusy(false);
  }, []);

  const terms = [...new Set([term, termOf(thisTerm()), ...rows.map(termOf)])].sort();
  const shown = rows.filter(r => termOf(r) === term), open = shown.filter(isOpen), ready = open.filter(r => grades[r.id]);
  const confirm = () => void run(async () => {
    const before = await earned(), saved: { row: Completion; grade: string }[] = [];
    try { for (const row of ready) { await saveGrade(row, grades[row.id]); saved.push({ row, grade: grades[row.id] }); } }
    finally { setGrades(g => Object.fromEntries(Object.entries(g).filter(([id]) => !saved.some(s => s.row.id === Number(id))))); }
    const graded = [...shown.filter(r => r.grade).map(r => ({ row: r, grade: r.grade! })), ...saved].filter(x => POINT[x.grade] != null), credits = graded.reduce((n, x) => n + x.row.credits, 0);
    setDone({ before, after: await earned(), gpa: credits ? (graded.reduce((n, x) => n + POINT[x.grade] * x.row.credits, 0) / credits).toFixed(2) : "P/F" });
    try { await completeBlocks(new Set(saved.filter(s => !failed(s.grade)).map(s => s.row.courseCode))); }
    catch (e) { setNotice(`성적은 저장했지만 로드맵의 이수 표시는 바꾸지 못했어요. (${errorMessage(e)})`); }
  });
  const add = (e: FormEvent) => {
    e.preventDefault();
    const course = options.find(c => c.code === code), y = Number(year), s = Number(semester);
    if (!course || busy) return;
    if (!Number.isInteger(y) || y < 2000 || y > 2100) { setError("수강 연도를 확인하세요."); return; }
    if (rows.some(r => r.courseCode === code && r.academicYear === y && r.semester === s)) { setError("해당 학기에 이미 추가한 과목이에요."); return; }
    void run(async () => {
      await addCompletion({ courseCode: course.code, courseName: course.name, category: course.category, credits: course.credits, academicYear: y, semester: s, grade: newGrade || null, status: !newGrade ? "IN_PROGRESS" : failed(newGrade) ? "FAILED" : "COMPLETED" });
      setTerm(`${y}-${s}`); setCode(""); setNewGrade(""); setNotice(`${course.name} 과목을 추가했어요.`);
    });
  };
  const remove = (row: Completion) => { if (window.confirm(`${row.name} 이수 기록을 삭제할까요?`)) void run(async () => { await deleteCompletion(row.id); setNotice(`${row.name} 기록을 삭제했어요.`); }); };

  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#F5F7FA", minHeight: "100vh" }}>
      <V2Header mock={liveMock()} variant="user" active="" />
      <main style={{ maxWidth: "1240px", margin: "0 auto", padding: "28px 24px 64px", display: "flex", flexDirection: "column", gap: "18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <h1 style={{ margin: "0", fontSize: "26px", fontWeight: "900" }}>성적·비교과 입력</h1>
          <a href="#grades" style={{ fontSize: "13px", fontWeight: 700, color: "#003C8F", background: "#EEF3FB", padding: "6px 12px", borderRadius: "14px" }}>성적</a>
          <a href="#extra" style={{ fontSize: "13px", fontWeight: 700, color: "#B45309", background: "#FFF4D6", padding: "6px 12px", borderRadius: "14px" }}>비교과</a>
          <span style={{ fontSize: "14px", color: "#6B7280" }}>{term}학기 · {shown.length}과목</span>
          <span style={{ flex: "1" }}></span>
          <select aria-label="학기 선택" value={term} disabled={busy} onChange={e => { setTerm(e.target.value); setDone(null); }} style={ui.input}>{terms.map(t => <option key={t} value={t}>{t}학기</option>)}</select>
          <button disabled={busy || !open.length} onClick={() => setGrades(g => ({ ...g, ...Object.fromEntries(open.map(r => [r.id, g[r.id] || "P"])) }))} style={{ border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#003C8F", fontSize: "14px", fontWeight: "700", padding: "10px 16px", borderRadius: "10px" }}>전부 이수(P)로</button>
        </div>
        {error && <div role="alert" style={ui.error}>{error}</div>}
        {notice && <div role="status" style={ui.notice}>{notice}</div>}
        <PdfImport onDone={() => setTimeout(() => window.location.reload(), 1200)} />
        {done && <div role="status" style={{ background: "#E3F4EE", border: "1px solid #BFE8D6", borderRadius: "14px", padding: "16px 18px", display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
          <b style={{ fontSize: "15px", color: "#0F5B4F" }}>이수 확정{done.before != null && done.after != null ? ` · 졸업학점 ${done.before} → ${done.after}` : ""}</b>
          <span style={{ fontSize: "14px", color: "#0F5B4F" }}>이번 학기 평점 {done.gpa}</span>
          <span style={{ flex: "1" }}></span>
          <Go href="/v2/roadmap" style={{ fontSize: "14px", fontWeight: "700", color: "#003C8F", background: "#FFFFFF", border: "1px solid #C9D6EA", padding: "9px 14px", borderRadius: "10px" }}>로드맵 보기</Go>
          <Go href="/v2" style={{ fontSize: "14px", fontWeight: "700", color: "#003C8F" }}>메인으로</Go>
        </div>}
        <section id="grades" style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "20px", padding: "10px 24px", scrollMarginTop: "90px" }}>
          {loading && <p role="status" style={{ padding: "20px 0", fontSize: "14px", color: "#6B7280" }}>이수 기록을 불러오는 중</p>}
          {!loading && !shown.length && <p style={{ padding: "20px 0", fontSize: "14px", color: "#6B7280" }}>이 학기에 등록한 과목이 없어요. 아래에서 추가해 주세요.</p>}
          {shown.map(r => {
            const k = kindStyle(r.category), grade = grades[r.id];
            return <div key={r.id} style={{ display: "flex", alignItems: "center", gap: "14px", padding: "14px 0", borderBottom: "1px solid #F0F2F5", flexWrap: "wrap" }}>
              <span style={{ fontSize: "11px", fontWeight: "700", padding: "3px 8px", borderRadius: "8px", background: k.bg, color: k.fg }}>{k.kind}</span>
              <b style={{ flex: "1", fontSize: "15px" }}>{r.name}</b>
              <span style={{ fontSize: "13px", color: "#6B7280" }}>{r.credits}학점</span>
              {isOpen(r) ? <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                {MAIN_GRADES.map(g => <button key={g} aria-pressed={grade === g} aria-label={`${r.name} ${g}`} disabled={busy} onClick={() => setGrades({ ...grades, [r.id]: g })} style={{ width: "42px", height: "36px", borderRadius: "8px", border: grade === g ? "1px solid #003C8F" : "1px solid #E5E9F0", background: grade === g ? "#003C8F" : "#FFFFFF", color: grade === g ? "#FFFFFF" : "#374151", fontSize: "13px", fontWeight: "700" }}>{g}</button>)}
                <select aria-label={`${r.name} 다른 성적`} disabled={busy} value={MORE_GRADES.includes(grade) ? grade : ""} onChange={e => setGrades({ ...grades, [r.id]: e.target.value })} style={{ ...ui.input, height: "36px", padding: "0 6px", fontSize: "13px", borderRadius: "8px", ...(MORE_GRADES.includes(grade) ? { border: "1px solid #003C8F", color: "#003C8F" } : {}) }}><option value="">기타</option>{MORE_GRADES.map(g => <option key={g}>{g}</option>)}</select>
              </div> : <span style={{ fontSize: "12px", fontWeight: "700", padding: "5px 10px", borderRadius: "10px", background: r.status === "FAILED" ? "#FCEDE2" : "#E3F4EE", color: r.status === "FAILED" ? "#9A3412" : "#0F7B6C" }}>{r.grade ?? "미이수"}{canRetake(r.grade) ? " · 재수강 가능" : ""}</span>}
              <button aria-label={`${r.name} 삭제`} disabled={busy} onClick={() => remove(r)} style={{ width: "36px", height: "36px", borderRadius: "18px", border: "1px solid #E5E9F0", background: "#FFFFFF", color: "#6B7280", fontSize: "18px", lineHeight: "1" }}>×</button>
            </div>;
          })}
          {open.length > 0 && <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "16px 0" }}>
            <span style={{ fontSize: "14px", color: "#4B5563" }}>입력 {ready.length} / {open.length}</span>
            <span style={{ flex: "1" }}></span>
            <button disabled={busy || !ready.length} onClick={confirm} style={{ border: "none", background: ready.length ? "#003C8F" : "#5B6B82", color: "#FFFFFF", fontSize: "15px", fontWeight: "700", padding: "12px 22px", borderRadius: "10px" }}>{busy ? "저장 중" : "이수 확정"}</button>
          </div>}
        </section>
        <form onSubmit={add} style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "16px 18px", display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
          <b style={{ fontSize: "15px", marginRight: "6px" }}>과목 추가</b>
          <input aria-label="과목 검색" value={query} placeholder="과목명 검색" onChange={e => { setQuery(e.target.value); setCode(""); }} style={{ ...ui.input, flex: "1 1 140px" }} />
          <select aria-label="과목" required value={code} onChange={e => setCode(e.target.value)} style={{ ...ui.input, flex: "2 1 220px" }}><option value="">과목 선택</option>{options.map(c => <option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}</select>
          <input aria-label="수강 연도" type="number" min={2000} max={2100} required value={year} onChange={e => setYear(e.target.value)} style={{ ...ui.input, width: "90px" }} />
          <select aria-label="학기" value={semester} onChange={e => setSemester(e.target.value)} style={ui.input}><option value="1">1학기</option><option value="2">2학기</option></select>
          <select aria-label="성적" value={newGrade} onChange={e => setNewGrade(e.target.value)} style={ui.input}><option value="">수강 중</option>{[...MAIN_GRADES, ...MORE_GRADES].map(g => <option key={g}>{g}</option>)}</select>
          <button disabled={busy || !code} style={ui.primary}>추가</button>
        </form>
        <div id="extra" style={{ scrollMarginTop: "90px" }}><ProgramPoints /></div>
        <GePanel status={ge} error={geError} />
      </main>
    </div>
  );
}
