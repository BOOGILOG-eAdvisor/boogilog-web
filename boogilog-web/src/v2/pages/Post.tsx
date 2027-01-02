/* eslint-disable @typescript-eslint/no-explicit-any */
import SourceNote from "../SourceNote";
import { Fragment } from "react";
import { useLogic } from "../runtime";
import PostBody from "../PostBody";
import V2Header from "../V2Header";
import { Go } from "../Go";
import PostLogic from "./Post.logic";

export default function PostPage() {
  const v: any = useLogic(PostLogic);
  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#F5F7FA", minHeight: "100vh" }}>
      <V2Header mock={v.mockData} variant="user" active="게시글" />
      <main style={{ maxWidth: "1240px", margin: "0 auto", padding: "28px 24px 64px", display: "flex", flexDirection: "column", gap: "18px" }}>
        {v.apiError && <p role="alert" style={{ margin: 0, color: "#B91C1C" }}>{v.apiError}</p>}
        {v.likeError && <p role="alert" style={{ margin: 0, color: "#B91C1C" }}>{v.likeError}</p>}
        {v.gotObject && <p role="status" style={{ margin: 0, background: "#F4F8FE", color: "#003C8F", fontWeight: 700, padding: "10px 14px", borderRadius: "10px" }}>AI가 글을 읽고 고른 물건 · {v.gotObject} · 내 방에 놓였어요</p>}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <h1 style={{ margin: "0", fontSize: "26px", fontWeight: "900" }}>게시글</h1>
          {(v.scopes ?? []).map((c: any, i: number) => <button key={i} onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "7px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>)}
          <span style={{ flex: "1" }}></span>
          {v.localWrite ? <button onClick={v.openWrite} style={{ background: "#003C8F", color: "#FFFFFF", fontSize: "14px", fontWeight: "700", padding: "11px 18px", borderRadius: "10px" }}>목업 글쓰기</button> : <Go href="/v2/posts/write" style={{ background: "#003C8F", color: "#FFFFFF", fontSize: "14px", fontWeight: "700", padding: "11px 18px", borderRadius: "10px" }}>글쓰기</Go>}
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {(v.cats ?? []).map((c: any, i_c: number) => (
            <Fragment key={i_c}>
              <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
            </Fragment>
          ))}
        </div>
        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "flex-start" }}>
          <section aria-label="글 목록" style={{ flex: "1 1 380px", display: "flex", flexDirection: "column", gap: "10px" }}>
            {v.apiLoading && <p style={{ color: "#6B7280", display: "flex", alignItems: "center", gap: 8 }}><span className="v2-spin v2-spinner" />게시글 불러오는 중</p>}
            {!v.apiLoading && !v.apiError && v.empty && <p style={{ color: "#6B7280" }}>등록된 게시글이 없습니다.</p>}
            {(v.list ?? []).map((p: any, i_p: number) => (
              <Fragment key={i_p}>
                <button onClick={p.pick} style={{ textAlign: "left", background: "#FFFFFF", border: p.border, borderRadius: "14px", padding: "14px 16px", display: "flex", gap: "12px", alignItems: "center" }}>
                  <img src={p.obj} alt="" style={{ width: "48px", height: "42px", objectFit: "contain" }} />
                  <span style={{ flex: "1", display: "flex", flexDirection: "column", gap: "4px", minWidth: "0" }}>
                    <span style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                      <span style={{ fontSize: "11px", fontWeight: "700", padding: "2px 8px", borderRadius: "8px", background: p.bg, color: p.fg }}>{p.cat}</span>
                      <span style={{ fontSize: "12px", color: "#6B7280" }}>{p.who} · {p.date}</span>
                      <span style={{ flex: "1" }}></span>
                      <span style={{ fontSize: "12px", color: p.likeFg }}>{p.heart} {p.likeN}</span>
                    </span>
                    <span style={{ fontSize: "15px", fontWeight: "700", color: "#111827" }}>{p.title}</span>
                  </span>
                </button>
              </Fragment>
            ))}
          </section>
          {v.writing ? (<>
            <section aria-label="글쓰기" style={{ flex: "999 1 560px", minWidth: "0", background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "20px", padding: "26px 28px", display: "flex", flexDirection: "column", gap: "16px" }}>
              <h2 style={{ margin: "0", fontSize: "22px", fontWeight: "900" }}>새 글</h2>
              {v.submitError && <p role="alert" style={{ margin: 0, color: "#B91C1C", fontSize: "13px" }}>{v.submitError}</p>}
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <span style={{ fontSize: "13px", fontWeight: "700" }}>카테고리</span>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {(v.wcats ?? []).map((c: any, i_c: number) => (
                    <Fragment key={i_c}>
                      <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
                    </Fragment>
                  ))}
                </div>
              </div>
              <label style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <span style={{ fontSize: "13px", fontWeight: "700" }}>제목</span>
                <input value={v.wTitle} onChange={v.setTitle} placeholder="예: 동계 SW 해커톤 후기" style={{ border: "1px solid #D9DEE6", borderRadius: "10px", padding: "12px 14px", fontFamily: "inherit", fontSize: "15px" }} />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <span style={{ fontSize: "13px", fontWeight: "700" }}>내용</span>
                <textarea value={v.wBody} onChange={v.setBody} rows={6} placeholder="무엇을 했고, 무엇을 배웠는지" style={{ border: "1px solid #D9DEE6", borderRadius: "10px", padding: "12px 14px", fontFamily: "inherit", fontSize: "15px", resize: "vertical" }}></textarea>
              </label>
              <div style={{ display: "flex", gap: "14px", alignItems: "center", background: "#F7F8FA", borderRadius: "14px", padding: "12px 16px" }}>
                <img src={v.wObj} alt="" style={{ width: "56px", height: "48px", objectFit: "contain" }} />
                <span style={{ flex: "1", display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "12px", color: "#6B7280" }}>{v.localWrite ? "목업 보상" : "등록하면 받는 물건"}</span>
                  <b style={{ fontSize: "15px" }}>{v.wObjName}</b>
                </span>
                <button onClick={v.toggleAch} style={{ border: "none", fontSize: "12px", fontWeight: "700", padding: "7px 12px", borderRadius: "12px", background: v.achBg, color: v.achFg }}>{v.achLabel}</button>
              </div>
              <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                <button onClick={v.closeWrite} style={{ border: "none", background: "#F3F4F6", color: "#374151", fontSize: "14px", fontWeight: "700", padding: "11px 18px", borderRadius: "10px" }}>취소</button>
                <button onClick={v.submit} disabled={v.submitting} style={{ border: "none", background: "#003C8F", color: "#FFFFFF", fontSize: "14px", fontWeight: "700", padding: "11px 18px", borderRadius: "10px", opacity: v.submitting ? 0.6 : 1 }}>{v.submitting ? "등록 중..." : v.localWrite ? "브라우저에만 추가" : "등록"}</button>
              </div>
            </section>
          </>) : null}
          {v.reading ? (<>
            <article style={{ flex: "999 1 560px", minWidth: "0", background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "20px", padding: "26px 28px", display: "flex", flexDirection: "column", gap: "18px" }}>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <span style={{ fontSize: "12px", fontWeight: "700", padding: "4px 10px", borderRadius: "10px", background: v.cur.bg, color: v.cur.fg }}>{v.cur.cat}</span>
                <span style={{ fontSize: "13px", color: "#6B7280" }}>{v.cur.date}</span>
              </div>
              <h2 style={{ margin: "0", fontSize: "26px", fontWeight: "900", lineHeight: "1.3" }}>{v.cur.title}</h2>
              <Go href={v.cur.room} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ width: "36px", height: "36px", borderRadius: "18px", background: "#EEF3FB", overflow: "hidden", display: "flex", justifyContent: "center" }}>
                  <img src={v.cur.char} alt="" style={{ width: "28px", height: "54px", objectFit: "cover", objectPosition: "top" }} />
                </span>
                <span style={{ fontSize: "14px", fontWeight: "700" }}>{v.cur.who}</span>
                <span style={{ fontSize: "12px", color: "#6B7280" }}>{v.cur.track}</span>
              </Go>
              <div style={{ background: "#F4F8FE", border: "1px solid #D6E3F6", borderRadius: "14px", padding: "16px 18px", display: "flex", flexDirection: "column", gap: "8px" }}>
                <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#003C8F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z" />
                  </svg>
                  <b style={{ fontSize: "13px", color: "#003C8F" }}>AI 요약</b>
                </span>
                {(v.cur.sum ?? []).map((s: any, i_s: number) => (
                  <Fragment key={i_s}>
                    <span style={{ fontSize: "14px", color: "#1F2937", lineHeight: "1.6" }}>· {s}</span>
                  </Fragment>
                ))}
                <span style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "2px" }}>
                  {(v.cur.tags ?? []).map((t: any, i_t: number) => (
                    <Fragment key={i_t}>
                      <span style={{ fontSize: "12px", padding: "4px 10px", borderRadius: "12px", background: "#FFFFFF", border: "1px solid #D6E3F6", color: "#003C8F" }}>{t}</span>
                    </Fragment>
                  ))}
                </span>
              </div>
              {v.cur.plain ? (<>
                <PostBody text={v.cur.body} style={{ fontSize: "15px", lineHeight: "1.8", color: "#374151" }} />
              </>) : null}
              {(v.cur.blocks ?? []).map((b: any, i_b: number) => (
                <Fragment key={i_b}>
                  {b.isText ? (<>
                    <p style={{ margin: "0", fontSize: "15px", lineHeight: "1.8", color: "#374151" }}>{b.text}</p>
                  </>) : null}
                  {b.isQuote ? (<>
                    <div style={{ borderLeft: "4px solid #2C82C9", background: "#F4F8FE", padding: "12px 16px", fontSize: "15px", borderRadius: "0 10px 10px 0" }}>{b.text}</div>
                  </>) : null}
                  {b.isPhoto ? (<>
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      <div style={{ display: "flex", gap: "8px" }}>
                        {(b.tiles ?? []).map((_t: any, i_t: number) => (
                          <Fragment key={i_t}>
                            <div style={{ flex: "1", height: b.ph, borderRadius: "10px", background: "#E9EEF5", border: "1px solid #D6DEEA", display: "flex", alignItems: "center", justifyContent: "center" }}>
                              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#8A9AB2" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <rect x="3" y="4" width="18" height="16" rx="2" />
                                <circle cx="9" cy="10" r="2" />
                                <path d="M21 17l-5-5-9 8" />
                              </svg>
                            </div>
                          </Fragment>
                        ))}
                      </div>
                      <span style={{ textAlign: "center", fontSize: "12px", color: "#6B7280" }}>{b.cap}</span>
                    </div>
                  </>) : null}
                </Fragment>
              ))}
              <div style={{ display: "flex", justifyContent: "center" }}>
                <button onClick={v.cur.like} disabled={!v.cur.hasPost} aria-pressed={v.cur.liked} style={{ border: `1px solid ${v.cur.likeBd}`, background: "#FFFFFF", color: v.cur.likeFg, fontSize: "15px", fontWeight: "700", padding: "10px 22px", borderRadius: "22px", opacity: v.cur.hasPost ? 1 : 0.5 }}>{v.cur.heart} 좋아요 {v.cur.likeN}</button>
              </div>
              <div style={{ display: "flex", gap: "14px", alignItems: "center", background: "#F7F8FA", borderRadius: "14px", padding: "14px 16px", flexWrap: "wrap" }}>
                <img src={v.cur.obj} alt="" style={{ width: "64px", height: "56px", objectFit: "contain" }} />
                <span style={{ flex: "1", display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "12px", color: "#6B7280" }}>이 글로 받은 물건</span>
                  <b style={{ fontSize: "15px" }}>{v.cur.objName}</b>
                </span>
                <Go href={v.cur.room} style={{ fontSize: "13px", fontWeight: "700", color: "#003C8F", padding: "9px 14px", border: "1px solid #C9D6EA", borderRadius: "10px", background: "#FFFFFF" }}>방에서 보기</Go>
              </div>
            </article>
          </>) : null}
        </div>
      <SourceNote k="posts" />
      </main>
    </div>
  );
}
