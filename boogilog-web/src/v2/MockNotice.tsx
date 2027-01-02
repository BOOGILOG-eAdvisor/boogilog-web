import { liveApi } from "./api/v2Api";

export default function MockNotice({ todo = false, guest = false, scope = "" }: { todo?: boolean; guest?: boolean; scope?: string }) {
  return (
    <div role="status" style={{ padding: "12px 16px", background: "#FFF3CD", color: "#713F12", borderBottom: "2px solid #D97706", fontSize: 14, fontWeight: 700, textAlign: "center" }}>
      {scope && <strong>{scope} · </strong>}
      {guest || (liveApi && !todo) ? "둘러보기 · 예시 화면 · 로그인하면 내 정보로 보여요" :
        todo && liveApi ? "예시 데이터 · 저장되지 않음" :
        "서버 연결 안 됨 · 예시 데이터 · 저장되지 않음"}
    </div>
  );
}
