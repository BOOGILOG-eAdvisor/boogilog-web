import type { GeStatus } from "./api/geApi";

const short = (n: string) => n.replace(" 상상력", "").replace("적", "");
const box = { background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "14px", padding: "16px 18px", display: "flex", flexDirection: "column" as const, gap: "12px" };
const chip = (on: boolean) => ({ fontSize: "12px", fontWeight: 700, padding: "5px 10px", borderRadius: "12px", background: on ? "#EEF3FB" : "#F3F4F6", color: on ? "#003C8F" : "#6B7280", border: on ? "1px solid #C9D6EA" : "1px solid #E5E9F0" });

/** 교양 졸업요건 칸. plan=true 면 로드맵 계획까지 넣은 예상치 */
export default function GePanel({ status, plan = false, error }: { status: GeStatus | null; plan?: boolean; error?: string }) {
  if (error) return <section style={box}><b style={{ fontSize: "15px" }}>교양 졸업요건</b><span role="alert" style={{ fontSize: "12px", color: "#B91C1C" }}>{error}</span></section>;
  if (!status) return <section style={box}><b style={{ fontSize: "15px" }}>교양 졸업요건</b><span style={{ fontSize: "12px", color: "#6B7280" }}>불러오는 중…</span></section>;
  if (!status.supported) return <section style={box}><b style={{ fontSize: "15px" }}>교양 졸업요건</b><span style={{ fontSize: "12px", color: "#6B7280" }}>{status.notes[1] ?? "계산하지 않는 학번이에요"}</span></section>;
  const e = (plan ? status.planned : status.current)!;
  return (
    <section style={box} aria-label="교양 졸업요건">
      <div style={{ display: "flex", alignItems: "baseline", gap: "8px", flexWrap: "wrap" }}>
        <b style={{ fontSize: "15px" }}>교양 졸업요건</b>
        <span style={{ fontSize: "12px", color: "#6B7280" }}>{status.ruleLabel} · {plan ? "계획 포함" : "이수 기준"}</span>
        <span style={{ flex: 1 }} />
        <span style={{ fontSize: "12px", fontWeight: 700, color: e.passed ? "#047857" : "#B45309" }}>{e.passed ? (e.provisional ? "충족 (확인 필요 과목 있음)" : "충족") : `${e.shortfalls.length}개 남음`}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <span style={{ fontSize: "12px", color: "#374151", fontWeight: 700 }}>교양필수 {e.requiredCredits}{e.requiredCreditsMin ? ` / ${e.requiredCreditsMin}` : ""}학점</span>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {e.requiredGroups.map(g => <span key={g.id} style={chip(g.done)} title={g.doneBy ?? g.options.map(o => o.name).join(" / ")}>{g.done ? "✓ " : ""}{g.label}</span>)}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <span style={{ fontSize: "12px", color: "#374151", fontWeight: 700 }}>선택필수교양 {e.areasDone} / {e.areasMin}영역 · {e.distributionCredits}{e.distributionCreditsMin ? ` / ${e.distributionCreditsMin}` : ""}학점</span>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {e.areas.map(a => <span key={a.code} style={chip(a.done)} title={a.courses.join(", ")}>{a.done ? "✓ " : ""}{short(a.name)}{a.done ? ` ${a.credits}` : ""}</span>)}
        </div>
      </div>
      <span style={{ fontSize: "12px", color: "#374151", fontWeight: 700 }}>교양 전체 {e.totalCredits} / {e.totalCreditsMin}학점</span>
      {e.shortfalls.length > 0 && <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "12px", color: "#92400E", display: "flex", flexDirection: "column", gap: "2px" }}>{e.shortfalls.map(s => <li key={s}>{s}</li>)}</ul>}
      {e.reviewCourses.length > 0 && <span style={{ fontSize: "11px", color: "#6B7280" }}>확인 필요 · {e.reviewCourses.join(" · ")}</span>}
      {status.exception && <span style={{ fontSize: "11px", color: "#6B7280" }}>{status.exception}</span>}
      <span style={{ fontSize: "11px", color: "#9CA3AF" }}>학교 공개자료 기준 · 최종 졸업 여부는 학교 졸업사정으로 확인</span>
    </section>
  );
}
