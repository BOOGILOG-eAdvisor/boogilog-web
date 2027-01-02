import { useEffect, useRef, useState } from "react";
import V2Header from "../V2Header";
import { Go } from "../Go";
import PostBody from "../PostBody";
import { createPost, liveApi } from "../api/v2Api";
import { getAuthToken, apiBaseUrl } from "../../pages/auth/authApi";
import { uploadImage } from "../postImages";
import { plainText, sanitize, toStorage } from "../richHtml";

/**
 * 블로그 글쓰기 (네이버 블로그 스마트에디터처럼):
 * 위 도구 막대에서 사진(여러 장)·동영상·인용구·구분선·링크·표·장소·소스코드를 커서 자리에 넣고,
 * 아래 막대에서 본문/소제목, 글자 크기, 굵게·기울임·밑줄·취소선, 글자색·배경색, 정렬, 목록을 고른다.
 * 본문은 HTML 로 저장하고(허용한 태그만), 보여 줄 때도 다시 정리한다.
 */
const CATS: [string, string][] = [["수업", "CLASS"], ["해커톤", "HACKATHON"], ["공모전", "CONTEST"], ["자격증", "CERTIFICATE"], ["비교과", "EXTRACURRICULAR"], ["프로젝트", "PROJECT"], ["기타", "ETC"]];
const SIZES: [string, string][] = [["11", "2"], ["13", "3"], ["16", "4"], ["19", "5"], ["24", "6"], ["28", "7"]];
const DRAFT = "boogi-post-draft-v2";
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

const big = { border: "none", background: "none", display: "flex", flexDirection: "column" as const, alignItems: "center", gap: "4px", fontSize: "12px", color: "#374151", padding: "6px 10px", borderRadius: "8px", cursor: "pointer", fontFamily: "inherit", minWidth: "48px" };
const small = { border: "none", background: "none", fontSize: "15px", color: "#374151", padding: "6px 8px", borderRadius: "6px", cursor: "pointer", fontFamily: "inherit", minWidth: "30px" };
const sep = <span style={{ width: 1, height: 22, background: "#E5E9F0", margin: "0 6px" }} />;
const Icon = ({ d }: { d: string }) => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const chip = (on: boolean) => ({ border: on ? "1px solid #111827" : "1px solid #E5E9F0", background: on ? "#111827" : "#FFFFFF", color: on ? "#FFFFFF" : "#4B5563", fontSize: "12px", fontWeight: 700, padding: "6px 11px", borderRadius: "14px", cursor: "pointer" });

export default function PostWritePage() {
  const live = liveApi && !!getAuthToken();
  const ed = useRef<HTMLDivElement>(null);
  const range = useRef<Range | null>(null);
  const [draft] = useState<{ title?: string; cat?: string; tags?: string[]; html?: string; at?: string } | null>(() => { try { return JSON.parse(localStorage.getItem(DRAFT) || "null"); } catch { return null; } });
  const [title, setTitle] = useState(draft?.title ?? "");
  const [cat, setCat] = useState(draft?.cat ?? "");
  const [vis, setVis] = useState("PUBLIC");
  const [ach, setAch] = useState(false);
  const [tags, setTags] = useState<string[]>(draft?.tags ?? []);
  const [tagInput, setTagInput] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [panel, setPanel] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [err, setErr] = useState("");
  const [saved, setSaved] = useState<string | null>(draft?.at ?? null);
  const [done, setDone] = useState<{ label: string; type: string } | null>(null);
  const [, bump] = useState(0);

  useEffect(() => {
    if (draft?.html && ed.current) ed.current.innerHTML = sanitize(draft.html);
    document.execCommand("styleWithCSS", false, "true");
  }, [draft]);

  const keepRange = () => { const s = window.getSelection(); if (s && s.rangeCount && ed.current?.contains(s.anchorNode)) range.current = s.getRangeAt(0).cloneRange(); };
  const restore = () => {
    ed.current?.focus();
    const s = window.getSelection();
    if (range.current && s) { s.removeAllRanges(); s.addRange(range.current); }
    else if (s && ed.current) { const r = document.createRange(); r.selectNodeContents(ed.current); r.collapse(false); s.removeAllRanges(); s.addRange(r); }
  };
  const cmd = (name: string, value?: string) => { restore(); document.execCommand(name, false, value); keepRange(); bump(x => x + 1); };
  const insert = (html: string) => { restore(); document.execCommand("insertHTML", false, html); keepRange(); };

  const addPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    if (!live) { setErr("사진은 로그인하면 올릴 수 있어요."); return; }
    setErr(""); setUploading(n => n + files.length);
    for (const f of [...files]) {
      if (f.type === "image/gif" && f.size > 5 * 1024 * 1024) { setErr("GIF는 5MB까지 올릴 수 있어요."); setUploading(n => n - 1); continue; }
      try { const url = await uploadImage(f); insert(`<figure><img data-src="${url}" src="${apiBaseUrl}${url}" alt="사진"></figure><p><br></p>`); }
      catch (e) { setErr(e instanceof Error ? e.message : "사진을 올리지 못했어요."); }
      finally { setUploading(n => n - 1); }
    }
  };
  const addVideo = () => {
    const u = window.prompt("유튜브 주소를 붙여 넣으세요");
    const id = u && (/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{6,})/.exec(u)?.[1]);
    if (u && !id) { setErr("유튜브 주소만 넣을 수 있어요."); return; }
    if (id) insert(`<iframe src="https://www.youtube.com/embed/${id}"></iframe><p><br></p>`);
  };
  const addLink = () => {
    const u = window.prompt("링크 주소 (https://...)"); if (!u) return;
    if (!/^https?:\/\//.test(u)) { setErr("https:// 로 시작하는 주소를 넣어 주세요."); return; }
    const sel = window.getSelection()?.toString();
    if (sel) cmd("createLink", u); else insert(`<a href="${esc(u)}">${esc(u)}</a>&nbsp;`);
  };
  const addTable = () => {
    const v = window.prompt("표 크기 (줄 x 칸)", "3x3"); const m = v && /^(\d+)\s*[xX×]\s*(\d+)$/.exec(v.trim()); if (!m) return;
    const rows = Math.min(10, +m[1]), cols = Math.min(6, +m[2]);
    insert(`<table><tbody>${Array.from({ length: rows }, () => `<tr>${"<td><br></td>".repeat(cols)}</tr>`).join("")}</tbody></table><p><br></p>`);
  };
  const addPlace = () => {
    const name = window.prompt("장소 이름 (예: 한성대학교 상상관)"); if (!name) return;
    insert(`<p><a href="https://map.naver.com/p/search/${encodeURIComponent(name)}">장소 · ${esc(name)}</a></p><p><br></p>`);
  };
  const addCode = () => insert(`<pre><code>코드를 붙여 넣으세요</code></pre><p><br></p>`);
  const addQuote = () => insert(`<blockquote>인용할 문장</blockquote><p><br></p>`);
  const addLine = () => insert(`<hr><p><br></p>`);
  const addTag = (raw = tagInput) => { const t = raw.replace(/[#,\s]/g, ""); if (t && !tags.includes(t) && tags.length < 10) setTags([...tags, t]); setTagInput(""); };

  const html = () => ed.current?.innerHTML ?? "";
  const saveDraft = () => {
    const at = new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
    try { localStorage.setItem(DRAFT, JSON.stringify({ title, cat, tags, html: sanitize(html(), true), at })); setSaved(at); } catch { setErr("임시저장을 못 했어요."); }
  };
  const publish = async () => {
    const body = toStorage(html());
    const text = plainText(body);
    if (!title.trim()) { setErr("제목을 입력해 주세요."); return; }
    if (!text.trim() && !/<img|<iframe/.test(body)) { setErr("본문을 입력해 주세요."); return; }
    if (!cat) { setErr("카테고리를 골라 주세요."); setPanel(true); return; }
    if (uploading) { setErr("사진을 올리는 중이에요."); return; }
    if (!live) { setDone({ label: "미리보기", type: "PHOTO_ALBUM" }); setPanel(false); return; }
    const full = tags.length ? body + `<p>${tags.map(t => "#" + esc(t)).join(" ")}</p>` : body;
    setBusy(true); setErr("");
    try {
      const code = CATS.find(c => c[0] === cat)![1];
      const res = await createPost({ category: code as never, title: title.trim(), content: full, achieved: (cat === "공모전" || cat === "자격증") && ach, visibility: vis as never });
      try { localStorage.removeItem(DRAFT); } catch { /* 없음 */ }
      setDone({ label: res.grantedObject.typeLabel, type: res.grantedObject.type }); setPanel(false);
      // 발행 뒤에는 새 글을 바로 쓸 수 있게 비운다
      setTitle(""); setTags([]); setCat(""); setAch(false); setPreview(null); range.current = null;
      if (ed.current) ed.current.innerHTML = "";
    } catch (e) { setErr(e instanceof Error ? e.message : "발행하지 못했어요."); }
    finally { setBusy(false); }
  };
  const blockVal = (() => { try { const v = String(document.queryCommandValue("formatBlock") || "").toLowerCase(); return v === "h2" || v === "h3" ? v : "p"; } catch { return "p"; } })();

  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#F5F7FA", minHeight: "100vh" }}>
      <V2Header mock={!live} variant="user" active="게시글" />
      <div style={{ position: "sticky", top: 0, zIndex: 20, background: "#FFFFFF", borderBottom: "1px solid #E5E9F0" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", padding: "6px 24px", display: "flex", alignItems: "center", gap: "2px", flexWrap: "wrap", borderBottom: "1px solid #EEF1F5" }}>
          <Go href="/v2/posts" style={{ fontSize: "14px", color: "#4B5563", marginRight: "10px" }}>← 게시글</Go>
          {preview == null && <>
            <label style={big} title="사진 (여러 장 고를 수 있어요)"><Icon d="M4 5h16v14H4zM8.5 10a1.5 1.5 0 1 0 0-.01M20 16l-5-5-9 8" />사진
              <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" style={{ display: "none" }} onChange={e => { void addPhotos(e.target.files); e.target.value = ""; }} /></label>
            <button style={big} onMouseDown={e => e.preventDefault()} onClick={addVideo}><Icon d="M3 6h13v12H3zM16 10l5-3v10l-5-3" />동영상</button>
            <button style={big} onMouseDown={e => e.preventDefault()} onClick={addQuote}><Icon d="M7 17h3l2-4V7H6v6h3zM15 17h3l2-4V7h-6v6h3z" />인용구</button>
            <button style={big} onMouseDown={e => e.preventDefault()} onClick={addLine}><Icon d="M4 12h16" />구분선</button>
            <button style={big} onMouseDown={e => e.preventDefault()} onClick={addLink}><Icon d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />링크</button>
            <button style={big} onMouseDown={e => e.preventDefault()} onClick={addTable}><Icon d="M3 5h18v14H3zM3 10h18M3 15h18M9 5v14M15 5v14" />표</button>
            <button style={big} onMouseDown={e => e.preventDefault()} onClick={addCode}><Icon d="M8 7l-5 5 5 5M16 7l5 5-5 5" />소스코드</button>
            <button style={big} onMouseDown={e => e.preventDefault()} onClick={addPlace}><Icon d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21zM12 11.5a2 2 0 1 0 0-.01" />장소</button>
          </>}
          <span style={{ flex: "1" }} />
          {uploading > 0 && <span style={{ fontSize: "12px", color: "#6B7280", display: "flex", alignItems: "center", gap: 6, marginRight: 8 }}><span className="v2-spin v2-spinner" />사진 {uploading}장 올리는 중</span>}
          {saved && <span style={{ fontSize: "12px", color: "#6B7280", marginRight: "6px" }}>임시저장 {saved}</span>}
          {preview == null && <button onClick={saveDraft} style={{ border: "1px solid #D9DEE6", background: "#FFFFFF", color: "#374151", fontSize: "14px", fontWeight: 700, padding: "8px 14px", borderRadius: "8px", marginRight: 4 }}>저장</button>}
          <button onClick={() => setPreview(preview == null ? toStorage(html()) : null)} style={{ border: "1px solid #D9DEE6", background: "#FFFFFF", color: "#374151", fontSize: "14px", fontWeight: 700, padding: "8px 14px", borderRadius: "8px", marginRight: 4 }}>{preview == null ? "미리보기" : "편집"}</button>
          <div style={{ position: "relative" }}>
            <button onClick={() => { setPanel(!panel); setErr(""); }} disabled={busy} style={{ border: "none", background: "#003C8F", color: "#FFFFFF", fontSize: "14px", fontWeight: 700, padding: "8px 18px", borderRadius: "8px" }}>발행</button>
            {panel && (
              <div style={{ position: "absolute", right: 0, top: "44px", width: "340px", background: "#FFFFFF", border: "1px solid #D9DEE6", borderRadius: "12px", boxShadow: "0 12px 30px rgba(0,0,0,.14)", padding: "18px", display: "flex", flexDirection: "column", gap: "14px", zIndex: 30 }}>
                <div style={{ display: "grid", gridTemplateColumns: "70px 1fr", gap: "12px", alignItems: "start" }}>
                  <b style={{ fontSize: "13px", paddingTop: 6 }}>카테고리</b>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{CATS.map(([l]) => <button key={l} onClick={() => { setCat(l); setAch(false); }} style={chip(cat === l)}>{l}</button>)}</div>
                  <b style={{ fontSize: "13px", paddingTop: 6 }}>공개 설정</b>
                  <div style={{ display: "flex", gap: 6 }}>{[["PUBLIC", "전체 공개"], ["PRIVATE", "나만 보기"]].map(([k, l]) => <button key={k} onClick={() => setVis(k)} style={chip(vis === k)}>{l}</button>)}</div>
                  {(cat === "공모전" || cat === "자격증") && <><b style={{ fontSize: "13px", paddingTop: 2 }}>결과</b>
                    <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}><input type="checkbox" checked={ach} onChange={() => setAch(!ach)} />{cat === "공모전" ? "수상했어요" : "합격했어요"}</label></>}
                  <b style={{ fontSize: "13px" }}>태그</b>
                  <span style={{ fontSize: 13, color: "#4B5563" }}>{tags.map(t => "#" + t).join(" ") || "본문 아래에서 입력"}</span>
                </div>
                {err && <span role="alert" style={{ fontSize: 12, color: "#B91C1C" }}>{err}</span>}
                <span style={{ fontSize: 12, color: "#6B7280" }}>발행하면 AI가 글을 읽고 내 방에 놓을 물건을 골라요</span>
                <button onClick={() => void publish()} disabled={busy} style={{ border: "none", background: "#003C8F", color: "#FFFFFF", fontSize: 14, fontWeight: 700, padding: 11, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>{busy && <span className="v2-spin v2-spinner" style={{ borderColor: "rgba(255,255,255,.35)", borderTopColor: "#FFFFFF" }} />}{busy ? "발행 중" : "발행"}</button>
              </div>
            )}
          </div>
        </div>
        {preview == null && (
          <div style={{ maxWidth: "1240px", margin: "0 auto", padding: "4px 24px", display: "flex", alignItems: "center", gap: "2px", flexWrap: "wrap" }}>
            <select aria-label="문단 모양" value={blockVal} onMouseDown={keepRange} onChange={e => cmd("formatBlock", e.target.value === "p" ? "<p>" : `<${e.target.value}>`)} style={{ border: "none", fontFamily: "inherit", fontSize: 14, padding: "6px 4px", background: "none" }}>
              <option value="p">본문</option><option value="h3">소제목</option><option value="h2">제목</option>
            </select>
            <select aria-label="글자 크기" defaultValue="" onMouseDown={keepRange} onChange={e => { if (e.target.value) cmd("fontSize", e.target.value); e.target.value = ""; }} style={{ border: "none", fontFamily: "inherit", fontSize: 14, padding: "6px 4px", background: "none" }}>
              <option value="">크기</option>{SIZES.map(([l, v]) => <option key={v} value={v}>{l}</option>)}
            </select>
            {sep}
            <button style={{ ...small, fontWeight: 900 }} onMouseDown={e => e.preventDefault()} onClick={() => cmd("bold")} aria-label="굵게">B</button>
            <button style={{ ...small, fontStyle: "italic" }} onMouseDown={e => e.preventDefault()} onClick={() => cmd("italic")} aria-label="기울임">I</button>
            <button style={{ ...small, textDecoration: "underline" }} onMouseDown={e => e.preventDefault()} onClick={() => cmd("underline")} aria-label="밑줄">U</button>
            <button style={{ ...small, textDecoration: "line-through" }} onMouseDown={e => e.preventDefault()} onClick={() => cmd("strikeThrough")} aria-label="취소선">S</button>
            <label style={{ ...small, display: "flex", alignItems: "center", gap: 4 }} title="글자색">가<input type="color" defaultValue="#E0457B" onMouseDown={keepRange} onChange={e => cmd("foreColor", e.target.value)} style={{ width: 22, height: 22, border: "none", padding: 0, background: "none" }} /></label>
            <label style={{ ...small, display: "flex", alignItems: "center", gap: 4 }} title="배경색"><span style={{ background: "#FFF1A8", padding: "0 3px" }}>가</span><input type="color" defaultValue="#FFF1A8" onMouseDown={keepRange} onChange={e => cmd("hiliteColor", e.target.value)} style={{ width: 22, height: 22, border: "none", padding: 0, background: "none" }} /></label>
            {sep}
            <button style={small} onMouseDown={e => e.preventDefault()} onClick={() => cmd("justifyLeft")} aria-label="왼쪽 정렬">≡</button>
            <button style={small} onMouseDown={e => e.preventDefault()} onClick={() => cmd("justifyCenter")} aria-label="가운데 정렬">☰</button>
            <button style={small} onMouseDown={e => e.preventDefault()} onClick={() => cmd("justifyRight")} aria-label="오른쪽 정렬">⫶</button>
            <button style={small} onMouseDown={e => e.preventDefault()} onClick={() => cmd("insertUnorderedList")} aria-label="글머리 목록">• 목록</button>
            <button style={small} onMouseDown={e => e.preventDefault()} onClick={() => cmd("insertOrderedList")} aria-label="번호 목록">1. 목록</button>
            {sep}
            <button style={{ ...small, fontSize: 13 }} onMouseDown={e => e.preventDefault()} onClick={() => cmd("removeFormat")}>서식 지우기</button>
          </div>
        )}
      </div>
      <main style={{ maxWidth: "900px", margin: "0 auto", padding: "24px 24px 64px", display: "flex", flexDirection: "column", gap: "14px" }}>
        {err && !panel && <p role="alert" style={{ margin: 0, color: "#B91C1C", fontSize: 13 }}>{err}</p>}
        {done && (
          <div style={{ background: "#E3F4EE", border: "1px solid #BFE8D6", borderRadius: 14, padding: "14px 18px", display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <img src={`/v2/obj_${done.type}.png`} alt="" style={{ width: 44, height: 38, objectFit: "contain" }} />
            <b style={{ fontSize: 14, color: "#0F5B4F" }}>{live ? `발행 완료 · AI가 고른 물건 ${done.label} · 새 글을 이어서 쓸 수 있어요` : "로그인하면 발행할 수 있어요"}</b>
            <span style={{ flex: 1 }} />
            {live && <Go href="/v2/home" style={{ fontSize: 13, fontWeight: 700, color: "#003C8F", background: "#FFFFFF", border: "1px solid #C9D6EA", padding: "8px 12px", borderRadius: 10 }}>방에서 보기</Go>}
            <Go href="/v2/posts" style={{ fontSize: 13, fontWeight: 700, color: "#003C8F" }}>글 목록</Go>
          </div>
        )}
        <section style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: 6, minHeight: "72vh", padding: "52px 72px 56px", display: "flex", flexDirection: "column", gap: 18 }}>
          {cat && <span style={{ fontSize: 13, fontWeight: 700, color: "#2C82C9" }}>{cat}</span>}
          {preview == null
            ? <input aria-label="제목" value={title} onChange={e => setTitle(e.target.value)} maxLength={100} placeholder="제목" style={{ border: "none", borderBottom: "1px solid #EEF1F5", padding: "4px 0 22px", fontFamily: "inherit", fontSize: 34, fontWeight: 700, outline: "none", width: "100%" }} />
            : <h2 style={{ margin: 0, fontSize: 34, fontWeight: 700, borderBottom: "1px solid #EEF1F5", paddingBottom: 22 }}>{title || "제목 없음"}</h2>}
          <div style={{ display: preview == null ? "block" : "none" }}>
            <div ref={ed} className="v2-editor v2-rich" contentEditable suppressContentEditableWarning data-placeholder="오늘 한 활동을 기록해 보세요. 사진은 위 사진 버튼으로 여러 장을 한 번에 넣을 수 있어요."
              onKeyUp={keepRange} onMouseUp={keepRange} onBlur={keepRange} onInput={() => { keepRange(); bump(x => x + 1); }}
              onPaste={e => { const f = e.clipboardData.files; if (f.length) { e.preventDefault(); void addPhotos(f); } }}
              onDrop={e => { if (e.dataTransfer.files.length) { e.preventDefault(); void addPhotos(e.dataTransfer.files); } }}
              style={{ minHeight: "50vh" }} />
          </div>
          {preview != null && <PostBody text={preview} />}
          <div style={{ marginTop: "auto", borderTop: "1px solid #EEF1F5", paddingTop: 16, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            {tags.map(t => <button key={t} onClick={preview == null ? () => setTags(tags.filter(x => x !== t)) : undefined} style={{ border: "none", background: "#F3F5F8", color: "#374151", fontSize: 13, padding: "5px 10px", borderRadius: 14 }}>#{t}{preview == null ? " ×" : ""}</button>)}
            {preview == null && <input aria-label="태그" value={tagInput} onChange={e => { const v = e.target.value; if (/[\s,]$/.test(v)) addTag(v); else setTagInput(v); }} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }} placeholder="#태그 입력 (최대 10개)" style={{ border: "none", fontFamily: "inherit", fontSize: 14, color: "#374151", outline: "none", minWidth: 200 }} />}
          </div>
        </section>
      </main>
    </div>
  );
}
