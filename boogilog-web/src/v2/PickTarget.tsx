/* eslint-disable @typescript-eslint/no-explicit-any */
import { semesterLabel, ui } from "./ui";

/** "내 로드맵에 담은 것" 카드 안의 담을 학기 선택 (서버 모드에서만 보여요). */
export default function PickTarget({ v }: { v: any }) {
  if (!v.live) return null;
  return <>
    {v.pickNotice && <span style={ui.notice}>{v.pickNotice}</span>}
    {v.hasRoadmap && <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", fontSize: "13px", color: "#4B5563" }}>담을 학기
      <select value={v.semester} onChange={v.setSemester} style={{ ...ui.input, padding: "7px 10px", fontSize: "13px" }}>{Array.from({ length: 8 }, (_, i) => <option key={i} value={i}>{semesterLabel(i)}</option>)}</select>
    </label>}
    {v.pickError && <span role="alert" style={ui.error}>{v.pickError}</span>}
  </>;
}
