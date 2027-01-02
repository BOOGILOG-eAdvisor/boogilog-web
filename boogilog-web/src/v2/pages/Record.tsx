/* eslint-disable @typescript-eslint/no-explicit-any */
import SourceNote from "../SourceNote";
import { Fragment } from "react";
import { useLogic } from "../runtime";
import V2Header from "../V2Header";
import { liveMock } from "../ui";
import { Go } from "../Go";
import RecordLogic from "./Record.logic";
import RecordLivePage from "./Record.live";
import { liveApi } from "../../pages/auth/authApi";

export default function RecordPage() { return liveApi ? <RecordLivePage /> : <MockRecordPage />; }
function MockRecordPage() {
  const v: any = useLogic(RecordLogic);
  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#F5F7FA", minHeight: "100vh" }}>
      <V2Header mock={liveMock()} variant="user" active="" />
      <main style={{ maxWidth: "1240px", margin: "0 auto", padding: "28px 24px 64px", display: "flex", flexDirection: "column", gap: "18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <h1 style={{ margin: "0", fontSize: "26px", fontWeight: "900" }}>이수 입력</h1>
          <span style={{ fontSize: "14px", color: "#6B7280" }}>2026-2학기 · 6과목</span>
          <span style={{ flex: "1" }}></span>
          <button onClick={v.fillAll} style={{ border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#003C8F", fontSize: "14px", fontWeight: "700", padding: "10px 16px", borderRadius: "10px" }}>전부 이수(P)로</button>
        </div>
        {v.done ? (<>
          <div style={{ background: "#E3F4EE", border: "1px solid #BFE8D6", borderRadius: "14px", padding: "16px 18px", display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
            <b style={{ fontSize: "15px", color: "#0F5B4F" }}>이수 확정 · 졸업학점 45 → 63</b>
            <span style={{ fontSize: "14px", color: "#0F5B4F" }}>이번 학기 평점 {v.gpa}</span>
            <span style={{ flex: "1" }}></span>
            <Go href="/v2/roadmap" style={{ fontSize: "14px", fontWeight: "700", color: "#003C8F", background: "#FFFFFF", border: "1px solid #C9D6EA", padding: "9px 14px", borderRadius: "10px" }}>로드맵 보기</Go>
            <Go href="/v2" style={{ fontSize: "14px", fontWeight: "700", color: "#003C8F" }}>메인으로</Go>
          </div>
        </>) : null}
        <section style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "20px", padding: "10px 24px" }}>
          {(v.rows ?? []).map((r: any, i_r: number) => (
            <Fragment key={i_r}>
              <div style={{ display: "flex", alignItems: "center", gap: "14px", padding: "14px 0", borderBottom: "1px solid #F0F2F5", flexWrap: "wrap" }}>
                <span style={{ fontSize: "11px", fontWeight: "700", padding: "3px 8px", borderRadius: "8px", background: r.bg, color: r.fg }}>{r.kind}</span>
                <b style={{ flex: "1", fontSize: "15px" }}>{r.name}</b>
                <span style={{ fontSize: "13px", color: "#6B7280" }}>3학점</span>
                <div style={{ display: "flex", gap: "4px" }}>
                  {(r.grades ?? []).map((g: any, i_g: number) => (
                    <Fragment key={i_g}>
                      <button onClick={g.go} style={{ width: "42px", height: "36px", borderRadius: "8px", border: g.border, background: g.bg, color: g.fg, fontSize: "13px", fontWeight: "700" }}>{g.label}</button>
                    </Fragment>
                  ))}
                </div>
              </div>
            </Fragment>
          ))}
          <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "16px 0" }}>
            <span style={{ fontSize: "14px", color: "#4B5563" }}>입력 {v.filled} / 6</span>
            <span style={{ flex: "1" }}></span>
            <button onClick={v.confirm} style={{ border: "none", background: v.cBg, color: "#FFFFFF", fontSize: "15px", fontWeight: "700", padding: "12px 22px", borderRadius: "10px" }}>이수 확정</button>
          </div>
        </section>
      <SourceNote k="record" />
      </main>
    </div>
  );
}
