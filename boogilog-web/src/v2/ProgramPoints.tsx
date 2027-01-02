import { useEffect, useMemo, useState } from "react";
import { request } from "../pages/academicPlan/roadmapApi";
import { errorMessage, fetchPrograms, getProgramCompletions } from "./api/studentApi";
import type { Program, ProgramCompletion } from "./api/studentApi";
import { ui } from "./ui";

/**
 * 비교과 포인트 기록: 상담·검사, 특강, 부스 참여처럼 포인트를 받은 활동을 적는다.
 * 실제 적립 내역은 학교 스마트자기관리시스템(HS-PASS)이 기준이라, 거기서 확인한 포인트를 옮겨 적는 방식.
 */
const now = new Date(), thisYear = now.getMonth() < 2 ? now.getFullYear() - 1 : now.getFullYear(), thisSem = now.getMonth() >= 2 && now.getMonth() < 8 ? 1 : 2;

export default function ProgramPoints({ required = 800 }: { required?: number | null }) {
  const [rows, setRows] = useState<ProgramCompletion[]>([]);
  const [catalog, setCatalog] = useState<Program[]>([]);
  const [q, setQ] = useState(""), [pick, setPick] = useState(""), [name, setName] = useState(""), [pts, setPts] = useState("");
  const [year, setYear] = useState(String(thisYear)), [sem, setSem] = useState(String(thisSem));
  const [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const load = () => getProgramCompletions().then(setRows).catch(e => setErr(errorMessage(e)));
  useEffect(() => { void load(); fetchPrograms("").then(setCatalog).catch(() => undefined); }, []);
  const hits = useMemo(() => { const w = q.trim(); return w.length < 1 ? [] : catalog.filter(p => p.name.includes(w) || p.category.includes(w) || (p.activityType ?? "").includes(w)).slice(0, 30); }, [q, catalog]);
  const chosen = catalog.find(p => p.programId === pick);
  const total = rows.reduce((n, r) => n + Number(r.points || 0), 0);
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const points = Number(pts || chosen?.minPoints || 0);
    if (!chosen && !name.trim()) { setErr("활동을 고르거나 이름을 적어 주세요."); return; }
    setBusy(true); setErr("");
    try {
      await request("/me/program-completions", { method: "POST", body: JSON.stringify({ programId: chosen?.programId ?? null, name: chosen ? chosen.name : name.trim(), academicYear: Number(year), semester: Number(sem), points }) });
      setPick(""); setName(""); setPts(""); setQ(""); await load();
    } catch (er) { setErr(errorMessage(er)); } finally { setBusy(false); }
  };
  const remove = async (id: number) => { setBusy(true); try { await request(`/me/program-completions/${id}`, { method: "DELETE" }); await load(); } catch (er) { setErr(errorMessage(er)); } finally { setBusy(false); } };
  return (
    <section style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", padding: "16px 18px", display: "flex", flexDirection: "column", gap: "12px" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: "10px", flexWrap: "wrap" }}>
        <b style={{ fontSize: "15px" }}>비교과 포인트</b>
        <span style={{ fontSize: "14px", fontWeight: 700, color: "#B45309" }}>{total}P{required ? ` / ${required}P` : ""}</span>
        <span style={{ flex: 1 }} />
        <a href="https://hsportal.hansung.ac.kr" target="_blank" rel="noreferrer" style={{ fontSize: "12px", color: "#003C8F", fontWeight: 700 }}>스마트자기관리시스템에서 적립 내역 확인</a>
      </div>
      <span style={{ fontSize: "12px", color: "#6B7280" }}>상담·검사, 특강, 행사 부스 참여처럼 포인트를 받은 활동을 적어 두면 졸업 비교과 계산에 들어가요. 포인트는 학교 시스템에 적립된 값 기준</span>
      {err && <span role="alert" style={{ fontSize: "12px", color: "#B91C1C" }}>{err}</span>}
      <form onSubmit={add} style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
        <input aria-label="비교과 검색" value={q} onChange={e => { setQ(e.target.value); setPick(""); }} placeholder="활동 검색 (예: 상담, 부스, 특강)" style={{ ...ui.input, flex: "1 1 200px" }} />
        <select aria-label="비교과 활동" value={pick} onChange={e => { setPick(e.target.value); const p = catalog.find(x => x.programId === e.target.value); if (p?.minPoints) setPts(String(p.minPoints)); }} style={{ ...ui.input, flex: "2 1 240px" }}>
          <option value="">{q.trim() ? `검색 결과 ${hits.length}개` : "목록에서 고르기 (검색하면 나와요)"}</option>
          {hits.map(p => <option key={p.programId} value={p.programId}>{p.name} · {p.points ?? "?"}P</option>)}
        </select>
        {!pick && <input aria-label="직접 쓰기" value={name} onChange={e => setName(e.target.value)} placeholder="목록에 없으면 직접 쓰기" style={{ ...ui.input, flex: "1 1 180px" }} />}
        <input aria-label="포인트" type="number" min={0} value={pts} onChange={e => setPts(e.target.value)} placeholder="포인트" style={{ ...ui.input, width: "90px" }} />
        <input aria-label="연도" type="number" min={2000} max={2100} value={year} onChange={e => setYear(e.target.value)} style={{ ...ui.input, width: "90px" }} />
        <select aria-label="학기" value={sem} onChange={e => setSem(e.target.value)} style={ui.input}><option value="1">1학기</option><option value="2">2학기</option></select>
        <button disabled={busy} style={ui.primary}>추가</button>
      </form>
      {rows.length > 0 && <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        {rows.map(r => (
          <div key={r.id} style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13px", padding: "8px 10px", background: "#F7F8FA", borderRadius: "10px" }}>
            <span style={{ flex: 1 }}>{r.name}</span>
            <span style={{ color: "#6B7280" }}>{r.academicYear}-{r.semester}</span>
            <b style={{ color: "#B45309" }}>{Number(r.points)}P</b>
            <button disabled={busy} onClick={() => void remove(r.id)} aria-label={`${r.name} 지우기`} style={{ border: "none", background: "none", color: "#9CA3AF", cursor: "pointer" }}>×</button>
          </div>
        ))}
      </div>}
    </section>
  );
}
