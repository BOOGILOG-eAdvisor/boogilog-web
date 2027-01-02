/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from "react";
import { useLogic } from "../runtime";
import V2Header from "../V2Header";
import { Go } from "../Go";
import PostWriteLogic from "./PostWrite.logic";

/** 블로그 글쓰기 화면처럼: 위에 도구 막대, 가운데 넓은 종이(제목·본문·태그), 발행 버튼을 누르면 발행 설정 창 */
const tool = { border: "none", background: "none", display: "flex", flexDirection: "column" as const, alignItems: "center", gap: "4px", fontSize: "12px", color: "#374151", padding: "6px 10px", borderRadius: "8px", cursor: "pointer", fontFamily: "inherit" };
const Icon = ({ d }: { d: string }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

export default function PostWritePage() {
  const v: any = useLogic(PostWriteLogic);
  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#F5F7FA", minHeight: "100vh" }}>
      <V2Header mock={v.mockData} variant="user" active="게시글" />
      <div style={{ position: "sticky", top: 0, zIndex: 20, background: "#FFFFFF", borderBottom: "1px solid #E5E9F0" }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto", padding: "8px 24px", display: "flex", alignItems: "center", gap: "4px", flexWrap: "wrap" }}>
          <Go href="/v2/posts" style={{ fontSize: "14px", color: "#4B5563", marginRight: "12px" }}>← 게시글</Go>
          {v.editing && <>
            <button onClick={v.addPhoto1} style={tool}><Icon d="M4 5h16v14H4zM8.5 10a1.5 1.5 0 1 0 0-.01M20 16l-5-5-9 8" />사진</button>
            <button onClick={v.addPhoto2} style={tool}><Icon d="M3 6h8v12H3zM13 6h8v12h-8z" />사진 2장</button>
            <button onClick={v.addPhoto3} style={tool}><Icon d="M3 7h5v10H3zM9.5 7h5v10h-5zM16 7h5v10h-5z" />사진 3장</button>
            <button onClick={v.addText} style={tool}><Icon d="M5 6h14M5 12h14M5 18h9" />본문</button>
            <button onClick={v.addQuote} style={tool}><Icon d="M7 17h3l2-4V7H6v6h3zM15 17h3l2-4V7h-6v6h3z" />인용구</button>
            <button onClick={v.addLine} style={tool}><Icon d="M4 12h16" />구분선</button>
          </>}
          <span style={{ flex: "1" }}></span>
          {v.apiMode && v.draftSaved && <span style={{ fontSize: "12px", color: "#6B7280", marginRight: "6px" }}>임시저장 {v.draftSaved}</span>}
          {v.apiMode && v.editing && <button onClick={v.saveDraft} style={{ border: "1px solid #D9DEE6", background: "#FFFFFF", color: "#374151", fontSize: "14px", fontWeight: "700", padding: "9px 14px", borderRadius: "8px" }}>저장</button>}
          <button onClick={v.togglePreview} style={{ border: "1px solid #D9DEE6", background: "#FFFFFF", color: "#374151", fontSize: "14px", fontWeight: "700", padding: "9px 14px", borderRadius: "8px" }}>{v.previewLabel}</button>
          <div style={{ position: "relative" }}>
            <button onClick={v.apiMode ? v.openPublish : v.publish} disabled={v.publishing || v.published} style={{ border: "none", background: "#003C8F", color: "#FFFFFF", fontSize: "14px", fontWeight: "700", padding: "9px 18px", borderRadius: "8px", opacity: v.publishing ? 0.7 : 1 }}>{v.publishing ? "발행 중" : "발행"}</button>
            {v.showPublish && (
              <div style={{ position: "absolute", right: 0, top: "46px", width: "340px", background: "#FFFFFF", border: "1px solid #D9DEE6", borderRadius: "12px", boxShadow: "0 12px 30px rgba(0,0,0,.14)", padding: "18px", display: "flex", flexDirection: "column", gap: "14px", zIndex: 30 }}>
                <div style={{ display: "grid", gridTemplateColumns: "70px 1fr", gap: "12px", alignItems: "start" }}>
                  <b style={{ fontSize: "13px", paddingTop: "8px" }}>카테고리</b>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {(v.cats ?? []).map((c: any, i: number) => <button key={i} onClick={c.go} style={{ border: c.border, fontSize: "12px", fontWeight: "700", padding: "6px 11px", borderRadius: "14px", background: c.bg, color: c.fg }}>{c.label}</button>)}
                  </div>
                  <b style={{ fontSize: "13px", paddingTop: "8px" }}>공개 설정</b>
                  <div style={{ display: "flex", gap: "6px" }}>
                    {(v.visOpts ?? []).map((c: any, i: number) => <button key={i} onClick={c.go} style={{ border: c.border, fontSize: "12px", fontWeight: "700", padding: "6px 11px", borderRadius: "14px", background: c.bg, color: c.fg }}>{c.label}</button>)}
                  </div>
                  {v.canAch && <>
                    <b style={{ fontSize: "13px", paddingTop: "4px" }}>결과</b>
                    <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px" }}><input type="checkbox" checked={v.achOn} onChange={v.toggleAch} />{v.achText}</label>
                  </>}
                  <b style={{ fontSize: "13px", paddingTop: "4px" }}>태그</b>
                  <span style={{ fontSize: "13px", color: "#4B5563" }}>{(v.tags ?? []).map((t: any) => t.label).join(" ") || "본문 아래에서 입력"}</span>
                </div>
                {v.publishError && <span role="alert" style={{ fontSize: "12px", color: "#B91C1C" }}>{v.publishError}</span>}
                <span style={{ fontSize: "12px", color: "#6B7280" }}>발행하면 AI가 글을 읽고 내 방에 놓을 물건을 골라요</span>
                <button onClick={v.publish} disabled={v.publishing} style={{ border: "none", background: "#003C8F", color: "#FFFFFF", fontSize: "14px", fontWeight: "700", padding: "11px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>{v.publishing && <span className="v2-spin v2-spinner" style={{ borderColor: "rgba(255,255,255,.35)", borderTopColor: "#FFFFFF" }} />}{v.publishing ? "발행 중" : "발행"}</button>
              </div>
            )}
          </div>
        </div>
      </div>
      <main style={{ maxWidth: "860px", margin: "0 auto", padding: "28px 24px 64px", display: "flex", flexDirection: "column", gap: "16px" }}>
        {v.publishError && !v.showPublish && <p role="alert" style={{ margin: 0, color: "#B91C1C", fontSize: "13px" }}>{v.publishError}</p>}
        {v.published && (
          <div style={{ background: "#E3F4EE", border: "1px solid #BFE8D6", borderRadius: "14px", padding: "14px 18px", display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <img src={v.publishedImg || v.objImg} alt="" style={{ width: "44px", height: "38px", objectFit: "contain" }} />
            <b style={{ fontSize: "14px", color: "#0F5B4F" }}>{v.mockData ? "브라우저에서만 미리보기 중" : `발행 완료 · AI가 고른 물건 ${v.publishedObject}`}</b>
            <span style={{ flex: "1" }}></span>
            {!v.mockData && <Go href="/v2/home" style={{ fontSize: "13px", fontWeight: "700", color: "#003C8F", background: "#FFFFFF", border: "1px solid #C9D6EA", padding: "8px 12px", borderRadius: "10px" }}>방에서 보기</Go>}
            <Go href="/v2/posts" style={{ fontSize: "13px", fontWeight: "700", color: "#003C8F" }}>글 목록</Go>
          </div>
        )}
        <section style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "6px", minHeight: "70vh", padding: "48px 64px 56px", display: "flex", flexDirection: "column", gap: "16px", boxShadow: "0 1px 3px rgba(0,0,0,.04)" }}>
          <span style={{ fontSize: "13px", fontWeight: "700", color: "#2C82C9" }}>{v.apiMode ? v.catLabel : v.seriesLabel}</span>
          {v.editing ? (
            <input aria-label="제목" value={v.title} onChange={v.setTitle} placeholder="제목" style={{ width: "100%", boxSizing: "border-box", border: "none", borderBottom: "1px solid #EEF1F5", padding: "4px 0 18px", fontFamily: "inherit", fontSize: "32px", fontWeight: "700", outline: "none" }} />
          ) : (
            <h2 style={{ margin: "0", fontSize: "32px", fontWeight: "700", borderBottom: "1px solid #EEF1F5", paddingBottom: "18px" }}>{v.title || "제목 없음"}</h2>
          )}
          {(v.blocks ?? []).map((b: any, i_b: number) => (
            <Fragment key={i_b}>
              <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: "6px", padding: b.edit ? "4px 0" : "0" }}>
                {b.isText && (b.edit
                  ? <textarea value={b.text} onChange={b.setText} rows={Math.max(3, (b.text || "").split("\n").length + 1)} aria-label="본문" placeholder={i_b === 0 ? "오늘 한 활동을 기록해 보세요." : "본문"} style={{ width: "100%", boxSizing: "border-box", border: "none", resize: "none", fontFamily: "inherit", fontSize: "16px", lineHeight: "1.9", color: "#1F2937", outline: "none" }} />
                  : <p style={{ margin: "0", fontSize: "16px", lineHeight: "1.9", color: "#1F2937", whiteSpace: "pre-line" }}>{b.text}</p>)}
                {b.isQuote && (b.edit
                  ? <textarea value={b.text} onChange={b.setText} rows={2} aria-label="인용구" style={{ borderLeft: "4px solid #2C82C9", background: "#F4F8FE", padding: "12px 16px", fontSize: "17px", color: "#1F2937", borderTop: "none", borderRight: "none", borderBottom: "none", borderRadius: "0 10px 10px 0", fontFamily: "inherit", resize: "none", outline: "none" }} />
                  : <div style={{ borderLeft: "4px solid #2C82C9", background: "#F4F8FE", padding: "12px 16px", fontSize: "17px", color: "#1F2937", borderRadius: "0 10px 10px 0" }}>{b.text}</div>)}
                {b.isLine && <div style={{ height: "1px", background: "#D6DEEA", margin: "10px 0" }}></div>}
                {b.isPhoto && <>
                  <div style={{ display: "flex", gap: "8px" }}>
                    {(b.tiles ?? []).map((t: any, i_t: number) => (
                      <Fragment key={i_t}>
                        {t.src ? <img src={t.src} alt={b.cap || "사진"} style={{ flex: "1", minWidth: "0", height: b.ph, objectFit: "cover", borderRadius: "4px" }} /> : (
                          <label style={{ position: "relative", flex: "1", minWidth: "0", height: b.ph, borderRadius: "4px", background: "#F3F5F8", border: "1px dashed #C9D2DE", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "6px", cursor: t.canUpload ? "pointer" : "default" }}>
                            <Icon d="M4 5h16v14H4zM8.5 10a1.5 1.5 0 1 0 0-.01M20 16l-5-5-9 8" />
                            <span style={{ fontSize: "12px", color: "#6B7280" }}>{b.uploading ? "올리는 중" : t.canUpload ? "사진 올리기" : "사진"}</span>
                            {t.canUpload && <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={t.pick} aria-label="사진 올리기" style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }} />}
                          </label>)}
                      </Fragment>
                    ))}
                  </div>
                  {b.edit ? <input value={b.cap} onChange={b.setCap} placeholder="사진 설명 (선택)" aria-label="사진 설명" style={{ border: "none", textAlign: "center", fontFamily: "inherit", fontSize: "13px", color: "#6B7280", outline: "none" }} />
                    : b.cap && <span style={{ textAlign: "center", fontSize: "13px", color: "#6B7280" }}>{b.cap}</span>}
                </>}
                {b.edit && (
                  <div style={{ display: "flex", gap: "4px", justifyContent: "flex-end", opacity: 0.8 }}>
                    {b.isPhoto && <span style={{ display: "flex", gap: "4px", marginRight: "auto" }}>
                      {(b.layouts ?? []).map((l: any, i_l: number) => <button key={i_l} onClick={l.go} style={{ border: "none", fontSize: "11px", fontWeight: "700", padding: "4px 8px", borderRadius: "6px", background: l.bg, color: l.fg }}>{l.label}</button>)}
                    </span>}
                    <button onClick={b.up} aria-label="위로" style={{ border: "1px solid #E5E9F0", background: "#FFFFFF", borderRadius: "6px", width: "26px", height: "24px", color: "#6B7280", fontSize: "12px" }}>↑</button>
                    <button onClick={b.down} aria-label="아래로" style={{ border: "1px solid #E5E9F0", background: "#FFFFFF", borderRadius: "6px", width: "26px", height: "24px", color: "#6B7280", fontSize: "12px" }}>↓</button>
                    <button onClick={b.del} aria-label="삭제" style={{ border: "1px solid #F3D3D3", background: "#FFFFFF", borderRadius: "6px", width: "26px", height: "24px", color: "#B91C1C", fontSize: "12px" }}>×</button>
                  </div>
                )}
              </div>
            </Fragment>
          ))}
          {v.editing && <button onClick={v.addText} style={{ alignSelf: "flex-start", border: "none", background: "none", color: "#9CA3AF", fontSize: "14px", cursor: "pointer", padding: 0 }}>+ 본문 이어 쓰기</button>}
          {v.apiMode && (
            <div style={{ marginTop: "auto", borderTop: "1px solid #EEF1F5", paddingTop: "16px", display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
              {(v.tags ?? []).map((t: any, i: number) => <button key={i} onClick={v.editing ? t.remove : undefined} style={{ border: "none", background: "#F3F5F8", color: "#374151", fontSize: "13px", padding: "5px 10px", borderRadius: "14px" }}>{t.label}{v.editing ? " ×" : ""}</button>)}
              {v.editing && <input aria-label="태그" value={v.tagInput} onChange={v.setTagInput} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); v.addTag(); } }} placeholder="#태그 입력 (최대 10개)" style={{ border: "none", fontFamily: "inherit", fontSize: "14px", color: "#374151", outline: "none", minWidth: "200px" }} />}
            </div>
          )}
        </section>
        <div style={{ background: "#F4F8FE", border: "1px solid #D6E3F6", borderRadius: "12px", padding: "14px 16px", display: "flex", flexDirection: "column", gap: "6px" }}>
          <b style={{ fontSize: "13px", color: "#003C8F" }}>요약 미리보기 · 발행하면 AI가 다시 요약해요</b>
          {(v.summary ?? []).map((s: any, i_s: number) => <span key={i_s} style={{ fontSize: "13px", color: "#1F2937", lineHeight: "1.6" }}>· {s}</span>)}
        </div>
      </main>
    </div>
  );
}
