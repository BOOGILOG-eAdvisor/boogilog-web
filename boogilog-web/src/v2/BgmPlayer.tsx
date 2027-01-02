import { useEffect, useRef, useState } from "react";
import { bgmKind, keepVolume, savedVolume } from "./bgm";

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global { interface Window { YT?: any; onYouTubeIframeAPIReady?: () => void } }
let ytReady: Promise<any> | null = null;
function loadYT(): Promise<any> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  ytReady ??= new Promise(res => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); res(window.YT); };
    const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(s);
  });
  return ytReady;
}

/** 부기홈 BGM. 유튜브·오디오 파일은 처음 소리 30%, 막대로 조절. Spotify 는 공식 플레이어(소리는 그 안에서) */
export default function BgmPlayer({ url, title }: { url?: string | null; title?: string | null }) {
  const k = bgmKind(url);
  const [vol, setVol] = useState(savedVolume);
  const [playing, setPlaying] = useState(false);
  const [err, setErr] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const yt = useRef<any>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const kindKey = k ? (k.kind === "youtube" ? "y" + k.id : k.kind === "audio" ? "a" + k.url : "s") : "";

  useEffect(() => {
    if (!k || k.kind !== "youtube" || !box.current) return;
    let alive = true;
    const holder = document.createElement("div"); box.current.appendChild(holder);
    void loadYT().then(YT => {
      if (!alive) return;
      yt.current = new YT.Player(holder, { width: 200, height: 113, videoId: k.id, playerVars: { playsinline: 1, loop: 1, playlist: k.id },
        events: { onReady: (e: any) => e.target.setVolume(savedVolume()), onStateChange: (e: any) => setPlaying(e.data === 1), onError: (e: any) => setErr(e?.data === 101 || e?.data === 150 ? "이 영상은 다른 사이트에서 재생을 막아 뒀어요. 다른 영상으로 바꿔 주세요" : "이 영상은 재생할 수 없어요") } });
    });
    return () => { alive = false; try { yt.current?.destroy(); } catch { /* 무시 */ } yt.current = null; holder.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kindKey]);
  useEffect(() => () => { audio.current?.pause(); audio.current = null; }, [kindKey]);

  if (!k) return null;
  if (k.kind === "spotify") return <iframe title={title ? `${title} · Spotify` : "Spotify 플레이어"} src={k.embed} width="100%" height="80" style={{ border: 0, borderRadius: "12px", display: "block" }} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" />;

  const toggle = () => {
    setErr("");
    if (k.kind === "youtube") { const p = yt.current; if (!p?.playVideo) return; if (playing) p.pauseVideo(); else { p.setVolume(vol); p.playVideo(); } return; }
    if (!audio.current) { audio.current = new Audio(k.url); audio.current.loop = true; audio.current.onplay = () => setPlaying(true); audio.current.onpause = () => setPlaying(false); }
    audio.current.volume = vol / 100;
    if (playing) audio.current.pause(); else audio.current.play().catch(() => setErr("이 주소는 재생할 수 없어요"));
  };
  const changeVol = (v: number) => { setVol(v); keepVolume(v); yt.current?.setVolume?.(v); if (audio.current) audio.current.volume = v / 100; };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px", background: "#111827", borderRadius: "12px", padding: "9px 12px" }}>
      <div ref={box} style={{ position: "fixed", left: -400, top: 0, width: 200, height: 113, overflow: "hidden", opacity: 0, pointerEvents: "none" }} />
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <button onClick={toggle} aria-label={playing ? "일시정지" : "재생"} style={{ width: "30px", height: "30px", borderRadius: "15px", border: "none", background: "#1ED760", color: "#111827", fontSize: "12px", fontWeight: 900, padding: 0, flexShrink: 0 }}>{playing ? "❚❚" : "▶"}</button>
        <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <b style={{ fontSize: "12px", color: "#FFFFFF", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title || "BGM"}</b>
          <span style={{ fontSize: "11px", color: err ? "#FCA5A5" : "#9CA3AF" }}>{err || (k.kind === "youtube" ? "유튜브" : "오디오")}</span>
        </span>
        <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11px", color: "#9CA3AF" }}>소리
          <input type="range" min={0} max={100} value={vol} onChange={e => changeVol(Number(e.target.value))} aria-label="BGM 소리 크기" style={{ width: "70px", accentColor: "#1ED760" }} />
          <span style={{ width: "26px", textAlign: "right" }}>{vol}%</span>
        </label>
      </div>
    </div>
  );
}
