import { useState } from "react";
import { fetchCourses } from "../pages/academicPlan/roadmapApi";
import type { CourseOption } from "../pages/academicPlan/roadmapApi";
import { fetchCurriculum } from "../pages/academicPlan/advisingApi";
import { request } from "../pages/academicPlan/roadmapApi";
import { addCompletion, deleteCompletion, errorMessage, getCompletions, getProfile, getProgramCompletions, getTracks, listRoadmaps } from "./api/studentApi";
import type { Completion } from "./api/studentApi";
import { fetchGeCourses } from "./api/geApi";
import { parseExtraReport, parseGradeReport, readPdf } from "./pdfRecords";
import type { ExtraReport, GradeReport } from "./pdfRecords";
import { ui } from "./ui";

/**
 * 종합정보시스템 성적조회(누적) PDF, 비교과 활동증명서 PDF 를 올리면 읽어서 이수 과목·성적·비교과 포인트를 넣는다.
 * PDF 는 브라우저에서만 읽고 서버로 보내지 않는다. 학번·학년이 학적 정보와 다르면 먼저 경고한다.
 */
const norm = (s: string) => s.replace(/\s|\(R\)/g, "").replace(/Ⅰ/g, "1").replace(/Ⅱ/g, "2").replace(/Ⅲ/g, "3").toLowerCase();
const CAT: Record<string, string> = { 전지: "전필" };
type Plan = { kind: "grade"; report: GradeReport; items: { row: GradeReport["rows"][number]; code: string; found: boolean; action: "add" | "update" | "skip"; existing?: Completion }[] }
  | { kind: "extra"; report: ExtraReport; items: { row: ExtraReport["rows"][number]; action: "add" | "skip" }[] };

export type PdfInfo = { studentNumber: string | null; grade: number | null; status: string | null; deptName: string | null; trackName: string | null };

/** firstRun: 첫 시작 화면용. 학적 비교 대신 PDF 내용으로 학적 칸을 채우고(onParsed), 과목 코드는 돌려받은 학과·트랙으로 찾는다 */
export default function PdfImport({ onDone, firstRun, onParsed }: { onDone?: () => void; firstRun?: boolean; onParsed?: (info: PdfInfo) => string[] | void }) {
  const [plan, setPlan] = useState<Plan | null>(null);
  const [warn, setWarn] = useState<string[]>([]);
  const [busy, setBusy] = useState(""), [err, setErr] = useState(""), [msg, setMsg] = useState("");

  const check = async (sn: string | null, grade: number | null) => {
    const w: string[] = [];
    if (firstRun) return w;
    try {
      const p = await getProfile();
      if (sn && p.studentNumber && p.studentNumber.replace(/\D/g, "") !== sn) w.push(`PDF 학번은 ${sn}인데, 학적 정보 학번은 ${p.studentNumber}예요.`);
      if (grade && p.currentGrade && p.currentGrade !== grade) w.push(`PDF에는 ${grade}학년인데, 학적 정보에는 ${p.currentGrade}학년으로 되어 있어요. 학적 정보 수정에서 학년을 확인해 주세요.`);
    } catch { w.push("학적 정보를 불러오지 못해 학번·학년을 비교하지 못했어요."); }
    return w;
  };

  const onGrade = async (file: File) => {
    setErr(""); setMsg(""); setPlan(null); setBusy("성적표 읽는 중");
    try {
      const report = parseGradeReport(await readPdf(file));
      if (!report.rows.length) throw new Error("성적조회 PDF에서 과목을 찾지 못했어요. 종합정보시스템 > 성적 > 성적조회(누적) 화면을 PDF로 저장해 주세요.");
      const fromPdf = onParsed?.({ studentNumber: report.studentNumber, grade: report.grade, status: report.status, deptName: report.deptName, trackName: null }) || [];
      setBusy("과목 코드 찾는 중");
      const [mine, tracks, ge, profile] = await Promise.all([getCompletions(), getTracks().catch(() => ({ track1: null, track2: null })), fetchGeCourses().catch(() => []), getProfile().catch(() => null)]);
      const signal = new AbortController().signal;
      const units = [...new Set([...fromPdf, tracks.track1, tracks.track2, profile?.admissionUnitId].filter(Boolean))] as string[];
      const curr = (await Promise.all(units.map(u => fetchCurriculum(u, signal).catch(() => [])))).flat();
      const known = new Map<string, string>();
      for (const c of [...curr, ...ge]) if (!known.has(norm(c.name))) known.set(norm(c.name), c.code);
      const items = [];
      for (const row of report.rows) {
        let code = known.get(norm(row.name)) ?? "";
        if (!code) {
          const found: CourseOption[] = await fetchCourses(signal, norm(row.name)).catch(() => []);
          code = found.find(c => norm(c.name) === norm(row.name))?.code ?? "";
        }
        const found = !!code;
        if (!code) code = "ETC" + Math.abs([...row.name].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 7)).toString(36).toUpperCase().slice(0, 8);
        const existing = mine.find(c => (c.courseCode === code || norm(c.name) === norm(row.name)) && c.academicYear === row.year && c.semester === row.semester);
        const action: "add" | "update" | "skip" = !existing ? "add" : existing.grade === row.grade ? "skip" : "update";
        items.push({ row, code, found, action, existing });
      }
      setWarn(await check(report.studentNumber, report.grade));
      if (firstRun) setMsg(`학번·학년·학적 상태${fromPdf.length ? "·학과" : ""}를 성적표대로 채웠어요 · 아래 과목도 넣을 수 있어요`);
      setPlan({ kind: "grade", report, items });
    } catch (e) { setErr(errorMessage(e)); } finally { setBusy(""); }
  };

  const onExtra = async (file: File) => {
    setErr(""); setMsg(""); setPlan(null); setBusy("활동증명서 읽는 중");
    try {
      const report = parseExtraReport(await readPdf(file));
      if (!report.rows.length) throw new Error("활동증명서 PDF에서 활동을 찾지 못했어요. 스마트자기관리시스템에서 받은 비교과 활동증명서를 올려 주세요.");
      onParsed?.({ studentNumber: report.studentNumber, grade: report.grade, status: null, deptName: report.deptName, trackName: report.trackName });
      const mine = await getProgramCompletions().catch(() => []);
      const items = report.rows.map(row => ({ row, action: (mine.some(m => norm(m.name) === norm(row.name) && m.academicYear === row.year && m.semester === row.semester) ? "skip" : "add") as "add" | "skip" }));
      setWarn(await check(report.studentNumber, report.grade));
      if (firstRun) setMsg("학번·학년·학과·트랙을 증명서대로 채웠어요 · 아래 활동도 넣을 수 있어요");
      setPlan({ kind: "extra", report, items });
    } catch (e) { setErr(errorMessage(e)); } finally { setBusy(""); }
  };

  const apply = async () => {
    if (!plan) return;
    setBusy("저장하는 중"); setErr("");
    let n = 0;
    const failed: string[] = [];
    // 한 과목이 안 들어가도 나머지는 계속 넣는다
    if (plan.kind === "grade") {
      for (const it of plan.items) {
        if (it.action === "skip") continue;
        try {
          if (it.action === "update" && it.existing) await deleteCompletion(it.existing.id);
          const fail = it.row.grade === "F" || it.row.grade === "NP";
          await addCompletion({ courseCode: it.code, courseName: it.row.name, academicYear: it.row.year, semester: it.row.semester, category: CAT[it.row.category] ?? it.row.category, credits: it.row.credits, grade: it.row.grade, status: fail ? "FAILED" : "COMPLETED" });
          n++;
        } catch (e) { failed.push(`${it.row.name}: ${errorMessage(e)}`); }
      }
      setBusy("로드맵에 넣는 중");
      let synced = 0;
      try {
        const rms = await listRoadmaps();
        const main = rms.find(r => r.isPrimary) ?? rms[0];
        if (main) { await request(`/roadmaps/${main.id}/sync-completions`, { method: "POST" }); synced = 1; }
      } catch (e) { failed.push(`로드맵 반영: ${errorMessage(e)}`); }
      setMsg(`${n}과목을 넣었어요${synced ? " · 대표 로드맵 지난 학기에도 넣었어요" : ""}`);
    } else {
      for (const it of plan.items) {
        if (it.action === "skip") continue;
        try {
          await request("/me/program-completions", { method: "POST", body: JSON.stringify({ programId: null, name: it.row.name.slice(0, 255), academicYear: it.row.year, semester: it.row.semester, points: it.row.points, completionDate: it.row.end }) });
          n++;
        } catch (e) { failed.push(`${it.row.name}: ${errorMessage(e)}`); }
      }
      setMsg(`${n}개를 넣었어요`);
    }
    if (failed.length) setErr(`못 넣은 것 ${failed.length}개 · ${failed.slice(0, 3).join(" / ")}${failed.length > 3 ? " …" : ""}`);
    setPlan(null); setWarn([]); setBusy("");
    if (!failed.length) onDone?.();
  };

  const pick = (fn: (f: File) => Promise<void>) => (e: React.ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void fn(f); };
  const label = { ...ui.outline, cursor: "pointer", display: "inline-flex", alignItems: "center" } as React.CSSProperties;
  const adds = plan ? plan.items.filter(i => i.action !== "skip").length : 0;
  return (
    <section style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "16px 18px", display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
        <b style={{ fontSize: "15px" }}>{firstRun ? "학교 PDF로 채우기" : "학교 PDF로 한 번에 넣기"}</b>
        <span style={{ flex: 1 }} />
        <label style={label}>성적표 PDF<input type="file" accept="application/pdf" style={{ display: "none" }} onChange={pick(onGrade)} /></label>
        <label style={label}>비교과 활동증명서 PDF<input type="file" accept="application/pdf" style={{ display: "none" }} onChange={pick(onExtra)} /></label>
      </div>
      <span style={{ fontSize: "12px", color: "#6B7280", lineHeight: 1.6 }}>성적표: 종합정보시스템 → 성적 → 성적조회(누적) → 인쇄 → PDF로 저장 · 비교과: 스마트자기관리시스템 → 비교과 활동증명서 PDF. 파일은 이 브라우저에서만 읽고 서버로 보내지 않아요</span>
      {busy && <span role="status" style={{ fontSize: "13px", color: "#374151", display: "flex", alignItems: "center", gap: 8 }}><span className="v2-spin v2-spinner" />{busy}</span>}
      {err && <span role="alert" style={{ fontSize: "13px", color: "#B91C1C" }}>{err}</span>}
      {msg && <span role="status" style={{ fontSize: "13px", color: "#0F7B6C", fontWeight: 700 }}>{msg}</span>}
      {plan && <div style={{ display: "flex", flexDirection: "column", gap: "8px", borderTop: "1px solid #EEF1F5", paddingTop: "10px" }}>
        {warn.length > 0 && <div role="alert" style={{ background: "#FEF2F2", border: "1px solid #FCA5A5", borderRadius: "10px", padding: "10px 12px", display: "flex", flexDirection: "column", gap: 4 }}>
          <b style={{ fontSize: "13px", color: "#B91C1C" }}>학적 정보와 PDF가 달라요</b>
          {warn.map((w, i) => <span key={i} style={{ fontSize: "12px", color: "#7F1D1D" }}>{w}</span>)}
          <span style={{ fontSize: "12px", color: "#7F1D1D" }}>내 PDF가 맞는지 확인하고, 맞으면 그대로 넣어도 돼요.</span>
        </div>}
        <b style={{ fontSize: "13px" }}>
          {plan.kind === "grade" ? `${plan.report.rows.length}과목 · ${plan.report.rows.reduce((n, r) => n + r.credits, 0)}학점 읽음${plan.report.totalCredits ? ` (PDF 취득학점 ${plan.report.totalCredits})` : ""}` : `${plan.report.rows.length}개 활동 · ${plan.report.rows.reduce((n, r) => n + r.points, 0)}P 읽음${plan.report.total != null ? ` (PDF 합계 ${plan.report.total}P)` : ""}`} · 새로 넣을 것 {adds}개
        </b>
        <div style={{ maxHeight: "300px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
          {plan.kind === "grade" ? plan.items.map((it, i) => (
            <div key={i} style={{ display: "flex", gap: 8, fontSize: "12px", padding: "6px 8px", background: it.action === "skip" ? "#F7F8FA" : "#F4F8FE", borderRadius: 8, color: it.action === "skip" ? "#9CA3AF" : "#111827" }}>
              <span style={{ width: 52 }}>{it.row.year}-{it.row.semester}</span><span style={{ width: 40 }}>{it.row.category}</span><span style={{ flex: 1 }}>{it.row.name}</span><span>{it.row.credits}학점</span><b style={{ width: 28 }}>{it.row.grade}</b>
              <span style={{ width: 70, textAlign: "right", color: it.found ? "#6B7280" : "#B45309" }}>{it.action === "skip" ? "이미 있음" : it.action === "update" ? "성적 고침" : it.found ? "새로" : "새로·코드 없음"}</span>
            </div>)) : plan.items.map((it, i) => (
            <div key={i} style={{ display: "flex", gap: 8, fontSize: "12px", padding: "6px 8px", background: it.action === "skip" ? "#F7F8FA" : "#F4F8FE", borderRadius: 8, color: it.action === "skip" ? "#9CA3AF" : "#111827" }}>
              <span style={{ width: 52 }}>{it.row.year}-{it.row.semester}</span><span style={{ flex: 1 }}>{it.row.name}</span><b>{it.row.points}P</b><span style={{ width: 56, textAlign: "right" }}>{it.action === "skip" ? "이미 있음" : "새로"}</span>
            </div>))}
        </div>
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button onClick={() => { setPlan(null); setWarn([]); }} style={ui.ghost}>취소</button>
          <button onClick={() => void apply()} disabled={!!busy || !adds} style={ui.primary}>{warn.length ? "확인했어요, 넣기" : `${adds}개 넣기`}</button>
        </div>
      </div>}
    </section>
  );
}
