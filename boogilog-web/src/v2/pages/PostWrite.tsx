/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from "react";
import { useLogic } from "../runtime";
import V2Header from "../V2Header";
import { Go } from "../Go";
import PostWriteLogic from "./PostWrite.logic";

export default function PostWritePage() {
  const v: any = useLogic(PostWriteLogic);
  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#F5F7FA", minHeight: "100vh" }}>
      <V2Header mock={v.mockData} variant="user" active="게시글" />
      <main style={{ maxWidth: "1240px", margin: "0 auto", padding: "28px 24px 64px", display: "flex", flexDirection: "column", gap: "18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <Go href="/v2/posts" style={{ fontSize: "14px", color: "#4B5563" }}>← 게시글</Go>
          <h1 style={{ margin: "0", fontSize: "22px", fontWeight: "900" }}>글쓰기</h1>
          <span style={{ flex: "1" }}></span>
          <button onClick={v.togglePreview} style={{ border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#003C8F", fontSize: "14px", fontWeight: "700", padding: "10px 16px", borderRadius: "10px" }}>{v.previewLabel}</button>
          <button onClick={v.publish} disabled={v.publishing} style={{ border: "none", background: "#003C8F", color: "#FFFFFF", fontSize: "14px", fontWeight: "700", padding: "10px 18px", borderRadius: "10px", opacity: v.publishing ? 0.6 : 1 }}>{v.publishing ? "발행 중..." : v.localPreview ? "목업 미리보기" : "발행"}</button>
        </div>
        {v.publishError && <p role="alert" style={{ margin: 0, color: "#B91C1C", fontSize: "13px" }}>{v.publishError}</p>}
        {v.published ? (<>
          <div style={{ background: "#E3F4EE", border: "1px solid #BFE8D6", borderRadius: "14px", padding: "14px 18px", display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <img src={v.objImg} alt="" style={{ width: "44px", height: "38px", objectFit: "contain" }} />
            <b style={{ fontSize: "14px", color: "#0F5B4F" }}>{v.mockData ? "브라우저에서만 미리보기 중입니다." : `발행 완료 · ${v.publishedObject}을(를) 받았어요`}</b>
            <span style={{ flex: "1" }}></span>
            {!v.mockData && <Go href="/v2/home" style={{ fontSize: "13px", fontWeight: "700", color: "#003C8F", background: "#FFFFFF", border: "1px solid #C9D6EA", padding: "8px 12px", borderRadius: "10px" }}>방에 놓기</Go>}
            <Go href="/v2/posts" style={{ fontSize: "13px", fontWeight: "700", color: "#003C8F" }}>글 목록</Go>
          </div>
        </>) : null}
        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "flex-start" }}>
          <section style={{ flex: "999 1 680px", minWidth: "0", background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", overflow: "hidden" }}>
            {v.editing ? (<>
              <div style={{ display: "flex", gap: "6px", padding: "10px 14px", borderBottom: "1px solid #E5E9F0", background: "#FAFBFC", flexWrap: "wrap" }}>
                <button onClick={v.addText} style={{ border: "1px solid #E5E9F0", background: "#FFFFFF", fontSize: "13px", fontWeight: "700", padding: "8px 12px", borderRadius: "8px", color: "#374151" }}>+ 글</button>
                <button onClick={v.addPhoto1} style={{ border: "1px solid #E5E9F0", background: "#FFFFFF", fontSize: "13px", fontWeight: "700", padding: "8px 12px", borderRadius: "8px", color: "#374151" }}>+ 사진 1장</button>
                <button onClick={v.addPhoto2} style={{ border: "1px solid #E5E9F0", background: "#FFFFFF", fontSize: "13px", fontWeight: "700", padding: "8px 12px", borderRadius: "8px", color: "#374151" }}>+ 사진 2장</button>
                <button onClick={v.addPhoto3} style={{ border: "1px solid #E5E9F0", background: "#FFFFFF", fontSize: "13px", fontWeight: "700", padding: "8px 12px", borderRadius: "8px", color: "#374151" }}>+ 사진 3장</button>
                <button onClick={v.addQuote} style={{ border: "1px solid #E5E9F0", background: "#FFFFFF", fontSize: "13px", fontWeight: "700", padding: "8px 12px", borderRadius: "8px", color: "#374151" }}>+ 인용</button>
                <button onClick={v.addLine} style={{ border: "1px solid #E5E9F0", background: "#FFFFFF", fontSize: "13px", fontWeight: "700", padding: "8px 12px", borderRadius: "8px", color: "#374151" }}>+ 구분선</button>
              </div>
            </>) : null}
            <div style={{ padding: "28px 40px 36px", display: "flex", flexDirection: "column", gap: "14px" }}>
              <span style={{ fontSize: "13px", fontWeight: "700", color: "#2C82C9" }}>{v.seriesLabel}</span>
              {v.editing ? (<>
                <label style={{ display: "block" }}>
                  <span style={{ position: "absolute", left: "-9999px" }}>제목</span>
                  <input value={v.title} onChange={v.setTitle} style={{ width: "100%", boxSizing: "border-box", border: "none", borderBottom: "1px solid #E5E9F0", padding: "6px 0 12px", fontFamily: "inherit", fontSize: "30px", fontWeight: "900", outline: "none" }} />
                </label>
              </>) : null}
              {v.previewing ? (<>
                <h2 style={{ margin: "0", fontSize: "30px", fontWeight: "900", borderBottom: "1px solid #E5E9F0", paddingBottom: "12px" }}>{v.title}</h2>
              </>) : null}
              {(v.blocks ?? []).map((b: any, i_b: number) => (
                <Fragment key={i_b}>
                  <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: "6px", padding: b.pad, borderRadius: "10px", border: b.ring }}>
                    {b.isText ? (<>
                      {b.edit ? (<>
                        <textarea value={b.text} onChange={b.setText} rows={3} aria-label="본문" style={{ width: "100%", boxSizing: "border-box", border: "none", resize: "vertical", fontFamily: "inherit", fontSize: "16px", lineHeight: "1.8", color: "#1F2937", outline: "none", background: "transparent" }}></textarea>
                      </>) : null}
                      {b.view ? (<>
                        <p style={{ margin: "0", fontSize: "16px", lineHeight: "1.8", color: "#1F2937", whiteSpace: "pre-line" }}>{b.text}</p>
                      </>) : null}
                    </>) : null}
                    {b.isQuote ? (<>
                      <div style={{ borderLeft: "4px solid #2C82C9", background: "#F4F8FE", padding: "12px 16px", fontSize: "16px", color: "#1F2937", borderRadius: "0 10px 10px 0" }}>{b.text}</div>
                    </>) : null}
                    {b.isLine ? (<>
                      <div style={{ height: "1px", background: "#D6DEEA", margin: "10px 0" }}></div>
                    </>) : null}
                    {b.isPhoto ? (<>
                      <div style={{ display: "flex", gap: "8px" }}>
                        {(b.tiles ?? []).map((t: any, i_t: number) => (
                          <Fragment key={i_t}>
                            {t.src ? <img src={t.src} alt={b.cap || "사진"} style={{ flex: "1", minWidth: "0", height: b.ph, objectFit: "cover", borderRadius: "10px", border: "1px solid #D6DEEA" }} /> : (
                            <label style={{ position: "relative", flex: "1", minWidth: "0", height: b.ph, borderRadius: "10px", background: "#E9EEF5", border: "1px solid #D6DEEA", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "6px", cursor: t.canUpload ? "pointer" : "default" }}>
                              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#8A9AB2" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <rect x="3" y="4" width="18" height="16" rx="2" />
                                <circle cx="9" cy="10" r="2" />
                                <path d="M21 17l-5-5-9 8" />
                              </svg>
                              <span style={{ fontSize: "12px", color: "#6B7280" }}>{b.uploading ? "올리는 중" : t.canUpload ? "사진 고르기" : "사진"}</span>
                              {t.canUpload && <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={t.pick} aria-label="사진 고르기" style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />}
                            </label>)}
                          </Fragment>
                        ))}
                      </div>
                      {b.edit ? (<>
                        <input value={b.cap} onChange={b.setCap} placeholder="사진 설명" aria-label="사진 설명" style={{ border: "none", textAlign: "center", fontFamily: "inherit", fontSize: "13px", color: "#6B7280", outline: "none" }} />
                      </>) : null}
                      {b.view ? (<>
                        <span style={{ textAlign: "center", fontSize: "13px", color: "#6B7280" }}>{b.cap}</span>
                      </>) : null}
                    </>) : null}
                    {b.edit ? (<>
                      <div style={{ display: "flex", gap: "4px", justifyContent: "flex-end", flexWrap: "wrap" }}>
                        {b.isPhoto ? (<>
                          <span style={{ display: "flex", gap: "4px", marginRight: "auto" }}>
                            {(b.layouts ?? []).map((l: any, i_l: number) => (
                              <Fragment key={i_l}>
                                <button onClick={l.go} style={{ border: "none", fontSize: "11px", fontWeight: "700", padding: "5px 9px", borderRadius: "8px", background: l.bg, color: l.fg }}>{l.label}</button>
                              </Fragment>
                            ))}
                          </span>
                        </>) : null}
                        <button onClick={b.up} aria-label="위로" style={{ border: "1px solid #E5E9F0", background: "#FFFFFF", borderRadius: "8px", width: "30px", height: "28px", color: "#4B5563" }}>↑</button>
                        <button onClick={b.down} aria-label="아래로" style={{ border: "1px solid #E5E9F0", background: "#FFFFFF", borderRadius: "8px", width: "30px", height: "28px", color: "#4B5563" }}>↓</button>
                        <button onClick={b.del} aria-label="삭제" style={{ border: "1px solid #F3D3D3", background: "#FFFFFF", borderRadius: "8px", width: "30px", height: "28px", color: "#B91C1C" }}>×</button>
                      </div>
                    </>) : null}
                  </div>
                </Fragment>
              ))}
            </div>
          </section>
          <aside style={{ flex: "1 1 300px", display: "flex", flexDirection: "column", gap: "14px" }}>
            <div style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "16px", padding: "16px", display: "flex", flexDirection: "column", gap: "10px" }}>
              <b style={{ fontSize: "14px" }}>카테고리</b>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                {(v.cats ?? []).map((c: any, i_c: number) => (
                  <Fragment key={i_c}>
                    <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
                  </Fragment>
                ))}
              </div>
              <b style={{ fontSize: "14px", marginTop: "4px" }}>시리즈</b>
              {v.series.some((series: any) => series.disabled) && <span style={{ fontSize: "11px", color: "#6B7280" }}>시리즈 저장 API가 없어 미리보기용입니다. (TODO)</span>}
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                {(v.series ?? []).map((c: any, i_c: number) => (
                  <Fragment key={i_c}>
                    <button onClick={c.go} disabled={c.disabled} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg, opacity: c.disabled ? 0.6 : 1 }}>{c.label}</button>
                  </Fragment>
                ))}
              </div>
            </div>
            <div style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "16px", padding: "16px", display: "flex", gap: "12px", alignItems: "center" }}>
              <img src={v.objImg} alt="" style={{ width: "56px", height: "48px", objectFit: "contain" }} />
              <span style={{ flex: "1", display: "flex", flexDirection: "column", gap: "2px" }}>
                <span style={{ fontSize: "12px", color: "#6B7280" }}>발행하면 받는 물건</span>
                <b style={{ fontSize: "15px" }}>{v.objName}</b>
              </span>
              <button onClick={v.toggleAch} style={{ border: "none", fontSize: "12px", fontWeight: "700", padding: "7px 10px", borderRadius: "10px", background: v.achBg, color: v.achFg }}>{v.achLabel}</button>
            </div>
            <div style={{ background: "#F4F8FE", border: "1px solid #D6E3F6", borderRadius: "16px", padding: "16px", display: "flex", flexDirection: "column", gap: "8px" }}>
              <b style={{ fontSize: "13px", color: "#003C8F" }}>AI 요약 미리보기</b>
              {(v.summary ?? []).map((s: any, i_s: number) => (
                <Fragment key={i_s}>
                  <span style={{ fontSize: "13px", color: "#1F2937", lineHeight: "1.6" }}>· {s}</span>
                </Fragment>
              ))}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
