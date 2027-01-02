/** BGM 주소 종류: 유튜브(소리 조절 가능) · 오디오 파일(소리 조절 가능) · Spotify(플레이어 안에서만 조절) */
export type BgmKind = { kind: "youtube"; id: string } | { kind: "audio"; url: string } | { kind: "spotify"; embed: string } | null;
export function bgmKind(url?: string | null): BgmKind {
  if (!url) return null;
  const u = url.trim();
  const yt = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|music\.youtube\.com\/watch\?(?:.*&)?v=)([\w-]{11})/.exec(u);
  if (yt) return { kind: "youtube", id: yt[1] };
  const sp = /open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]+)/.exec(u) ?? /^spotify:(track|album|playlist|artist|episode|show):([A-Za-z0-9]+)$/.exec(u);
  if (sp) return { kind: "spotify", embed: `https://open.spotify.com/embed/${sp[1]}/${sp[2]}?utm_source=generator` };
  if (/^https?:\/\/.+\.(mp3|m4a|ogg|wav|aac)(\?.*)?$/i.test(u)) return { kind: "audio", url: u };
  return null;
}
const VKEY = "boogi-bgm-volume";
export const savedVolume = () => { try { const v = Number(localStorage.getItem(VKEY)); return Number.isFinite(v) && localStorage.getItem(VKEY) != null ? v : 30; } catch { return 30; } };
export const keepVolume = (v: number) => { try { localStorage.setItem(VKEY, String(v)); } catch { /* 무시 */ } };
