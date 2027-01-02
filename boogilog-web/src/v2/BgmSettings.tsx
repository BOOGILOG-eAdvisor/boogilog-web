import { useState } from "react";
import BgmPlayer from "./BgmPlayer";
import { bgmKind } from "./bgm";

const TABS = [
  { k: "youtube", label: "유튜브", ph: "https://www.youtube.com/watch?v=…", help: "유튜브에서 노래 영상 → 공유 → 복사한 주소를 붙여 넣어요. 소리 크기를 여기서 조절할 수 있어요." },
  { k: "spotify", label: "Spotify", ph: "https://open.spotify.com/…", help: "Spotify에서 곡·플레이리스트 → … → 공유 → 링크 복사. 소리는 Spotify 플레이어 안에서 조절해요 (로그인 안 하면 30초 미리듣기)." },
  { k: "audio", label: "음악 파일 주소", ph: "https://…/song.mp3", help: "mp3·m4a 같은 음악 파일 주소. 소리 크기를 여기서 조절할 수 있어요." },
] as const;

/** BGM 설정 창: 종류 고르기 → 주소·제목 → 미리 듣기 → 저장 */
export default function BgmSettings({ title, url, onSave, onClose, busy }: { title: string; url: string; busy?: boolean; onSave: (title: string, url: string) => void; onClose: () => void }) {
  const first = bgmKind(url)?.kind ?? "youtube";
  const [tab, setTab] = useState<string>(first);
  const [t, setT] = useState(title), [u, setU] = useState(url);
  const kind = bgmKind(u);
  const info = TABS.find(x => x.k === tab)!;
  const wrong = !!u.trim() && (!kind || kind.kind !== tab);
  return (
    <div role="dialog" aria-modal="true" aria-label="BGM 설정" onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(17,24,39,.45)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div onClick={e => e.stopPropagation()} style={{ width: "min(460px, 100%)", background: "#FFFFFF", borderRadius: 18, padding: 22, display: "flex", flexDirection: "column", gap: 14, boxShadow: "0 20px 50px rgba(0,0,0,.25)" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <b style={{ fontSize: 17 }}>BGM 설정</b><span style={{ flex: 1 }} />
          <button onClick={onClose} aria-label="닫기" style={{ border: "none", background: "none", fontSize: 20, color: "#6B7280", cursor: "pointer" }}>×</button>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {TABS.map(x => <button key={x.k} onClick={() => setTab(x.k)} style={{ border: tab === x.k ? "1px solid #111827" : "1px solid #E5E9F0", background: tab === x.k ? "#111827" : "#FFFFFF", color: tab === x.k ? "#FFFFFF" : "#4B5563", fontSize: 13, fontWeight: 700, padding: "7px 12px", borderRadius: 14, cursor: "pointer" }}>{x.label}</button>)}
        </div>
        <span style={{ fontSize: 12, color: "#6B7280", lineHeight: 1.6 }}>{info.help}</span>
        <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13, fontWeight: 700 }}>주소
          <input value={u} onChange={e => setU(e.target.value)} placeholder={info.ph} style={{ border: "1px solid #D9DEE6", borderRadius: 10, padding: "10px 12px", fontFamily: "inherit", fontSize: 14, fontWeight: 400 }} />
        </label>
        {wrong && <span role="alert" style={{ fontSize: 12, color: "#B91C1C" }}>{info.label} 주소가 아니에요</span>}
        <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13, fontWeight: 700 }}>제목
          <input value={t} onChange={e => setT(e.target.value)} maxLength={100} placeholder="예: 공부할 때 듣는 로파이" style={{ border: "1px solid #D9DEE6", borderRadius: 10, padding: "10px 12px", fontFamily: "inherit", fontSize: 14, fontWeight: 400 }} />
        </label>
        {kind && !wrong && <div style={{ display: "flex", flexDirection: "column", gap: 6 }}><b style={{ fontSize: 12, color: "#6B7280" }}>미리 듣기 · 처음 소리 30%</b><BgmPlayer url={u} title={t} /></div>}
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          {url && <button onClick={() => onSave("", "")} disabled={busy} style={{ border: "1px solid #F3D3D3", background: "#FFFFFF", color: "#B91C1C", fontSize: 14, fontWeight: 700, padding: "10px 14px", borderRadius: 10, marginRight: "auto" }}>BGM 끄기</button>}
          <button onClick={onClose} style={{ border: "1px solid #D9DEE6", background: "#FFFFFF", color: "#374151", fontSize: 14, fontWeight: 700, padding: "10px 16px", borderRadius: 10 }}>취소</button>
          <button onClick={() => onSave(t.trim(), u.trim())} disabled={busy || wrong || !kind} style={{ border: "none", background: "#003C8F", color: "#FFFFFF", fontSize: 14, fontWeight: 700, padding: "10px 18px", borderRadius: 10, opacity: busy || wrong || !kind ? 0.5 : 1 }}>{busy ? "저장 중" : "저장"}</button>
        </div>
      </div>
    </div>
  );
}
