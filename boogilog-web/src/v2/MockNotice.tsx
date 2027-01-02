import { liveApi } from "./api/v2Api";

export default function MockNotice({ todo = false, guest = false, scope = "" }: { todo?: boolean; guest?: boolean; scope?: string }) {
  return (
    <div role="status" style={{ padding: "12px 16px", background: "#FFF3CD", color: "#713F12", borderBottom: "2px solid #D97706", fontSize: 14, fontWeight: 700, textAlign: "center" }}>
      {scope && <strong>{scope} · </strong>}
      {guest ? "로그인 전에는 목업 데이터를 표시합니다. 변경 내용은 서버에 저장되지 않습니다." :
        todo && liveApi ? "목업 데이터를 표시 중입니다. 변경 내용은 서버에 저장되지 않습니다." :
        "서버에 연결되지 않아 목업 데이터를 표시 중입니다. 변경 내용은 서버에 저장되지 않습니다."}
      {" 변경은 이 브라우저에서만 적용됩니다."}
      {todo && " (TODO: 화면 API 연동)"}
    </div>
  );
}
