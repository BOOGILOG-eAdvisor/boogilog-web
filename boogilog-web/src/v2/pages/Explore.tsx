/* eslint-disable @typescript-eslint/no-explicit-any */
import SourceNote from "../SourceNote";
import { Fragment } from "react";
import { useLogic } from "../runtime";
import V2Header from "../V2Header";
import { Go } from "../Go";
import ExploreLogic from "./Explore.logic";

export default function ExplorePage() {
  const v: any = useLogic(ExploreLogic);
  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#F5F7FA", minHeight: "100vh" }}>
      <V2Header mock={v.mockData} variant="user" active="부기홈 탐색" />
      <main style={{ maxWidth: "1240px", margin: "0 auto", padding: "28px 24px 64px", display: "flex", flexDirection: "column", gap: "18px" }}>
        {v.apiError && <p role="alert" style={{ margin: 0, color: "#B91C1C" }}>{v.apiError}</p>}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <h1 style={{ margin: "0", fontSize: "26px", fontWeight: "900" }}>부기홈 탐색</h1>
          <span style={{ flex: "1" }}></span>
          <Go href="/v2/track" style={{ border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#003C8F", fontSize: "14px", fontWeight: "700", padding: "10px 14px", borderRadius: "10px" }}>트랙 추천 받기</Go>
          <label htmlFor="q" style={{ position: "absolute", left: "-9999px" }}>이름·진로 검색</label>
          <input id="q" value={v.q} onChange={v.setQ} placeholder="이름·진로 검색" style={{ width: "260px", maxWidth: "100%", border: "1px solid #D9DEE6", borderRadius: "10px", padding: "11px 14px", fontFamily: "inherit", fontSize: "14px", background: "#FFFFFF" }} />
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: "13px", fontWeight: "700", color: "#6B7280", marginRight: "4px" }}>트랙</span>
          {(v.tracks ?? []).map((c: any, i_c: number) => (
            <Fragment key={i_c}>
              <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
            </Fragment>
          ))}
          <span style={{ width: "12px" }}></span>
          <span style={{ fontSize: "13px", fontWeight: "700", color: "#6B7280", marginRight: "4px" }}>정렬</span>
          {(v.sorts ?? []).map((c: any, i_c: number) => (
            <Fragment key={i_c}>
              <button onClick={c.go} style={{ border: c.border, fontSize: "13px", fontWeight: "700", padding: "8px 14px", borderRadius: "16px", background: c.bg, color: c.fg }}>{c.label}</button>
            </Fragment>
          ))}
        </div>
        {v.apiLoading ? <p style={{ color: "#6B7280" }}>부기홈 불러오는 중…</p> : null}
        {v.none && !v.apiError && !v.apiLoading ? (<>
          <div style={{ background: "#FFFFFF", border: "1px dashed #C9D3E1", borderRadius: "16px", padding: "40px", textAlign: "center", fontSize: "14px", color: "#6B7280" }}>검색 결과 없음</div>
        </>) : null}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "16px" }}>
          {(v.homes ?? []).map((h: any, i_h: number) => (
            <Fragment key={i_h}>
              <Go href={h.userId ? `/v2/home/senior?userId=${h.userId}` : "/v2/home/senior"} style={{ background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "18px", overflow: "hidden", display: "flex", flexDirection: "column" }}>
                <div aria-hidden="true" style={{ position: "relative", width: "100%", height: "200px", overflow: "hidden", background: "#FAF7F4", borderBottom: "1px solid #E5E9F0" }}>
                  {h.shot ? <img src={h.shot} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.35)", transformOrigin: "50% 45%" }} /> : h.userId ? <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "10px", color: "#6B7280", fontSize: "13px" }}><span className="v2-spin" style={{ width: "22px", height: "22px", borderRadius: "11px", border: "3px solid #E5E9F0", borderTopColor: "#003C8F" }}></span>방 불러오는 중이에요</div> :
                  <div style={{ position: "absolute", left: "50%", top: "0", width: "760px", height: "420px", marginLeft: "-380px", transform: "scale(0.476)", transformOrigin: "50% 0" }}>
                    <svg width="760" height="420" viewBox="0 0 760 420" style={{ position: "absolute", left: "0", top: "0" }}>
                      <polygon points="0,0 380,0 380,170 0,276" fill={h.wallL} />
                      <polygon points="380,0 760,0 760,276 380,170" fill={h.wallR} />
                      <polygon points="0,276 380,170 760,276 760,420 0,420" fill="#FAF7F4" />
                      <g stroke="#BEB9BE" strokeWidth="2">
                        <line x1="380" y1="0" x2="380" y2="170" />
                        <line x1="0" y1="276" x2="380" y2="170" />
                        <line x1="380" y1="170" x2="760" y2="276" />
                      </g>
                    </svg>
                    <img src="/v2/base_bookshelf.webp" alt="" style={{ position: "absolute", left: "120px", top: "8px", width: "165px" }} />
                    <img src="/v2/base_desk.webp" alt="" style={{ position: "absolute", left: "420px", top: "70px", width: "320px" }} />
                    {(h.placed ?? []).map((o: any, i_o: number) => (
                      <Fragment key={i_o}>
                        <img src={o.img} alt="" style={{ position: "absolute", left: o.x, top: o.y, width: o.w, transform: o.flip }} />
                      </Fragment>
                    ))}
                    <img src={h.img} alt="" style={{ position: "absolute", left: "380px", top: "250px", width: "80px" }} />
                  </div>}
                </div>
                <div style={{ padding: "16px 18px 18px", display: "flex", flexDirection: "column", gap: "10px" }}>
                  <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
                    <span style={{ width: "48px", height: "48px", borderRadius: "24px", background: "#EEF3FB", overflow: "hidden", display: "flex", justifyContent: "center" }}>
                      <img src={h.img} alt="" style={{ width: "34px", height: "66px", objectFit: "cover", objectPosition: "top" }} />
                    </span>
                    <span style={{ flex: "1", display: "flex", flexDirection: "column", gap: "3px" }}>
                      <b style={{ fontSize: "16px" }}>{h.name}</b>
                      <span style={{ fontSize: "12px", color: "#6B7280" }}>{h.year} · {h.track}</span>
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {h.career && <span style={{ fontSize: "12px", fontWeight: "700", padding: "4px 10px", borderRadius: "12px", background: "#FFF4D6", color: "#92400E" }}>{h.career}</span>}
                    {h.hasBadge ? (<>
                      <span style={{ fontSize: "12px", fontWeight: "700", padding: "4px 10px", borderRadius: "12px", background: "#FFFFFF", border: "1px solid #F5D98E", color: "#92400E" }}>{h.badge}</span>
                    </>) : null}
                    {h.same ? (<>
                      <span style={{ fontSize: "12px", fontWeight: "700", padding: "4px 10px", borderRadius: "12px", background: "#003C8F", color: "#FFFFFF" }}>같은 트랙</span>
                    </>) : null}
                  </div>
                  {h.bio && <span style={{ fontSize: "12px", color: "#6B7280", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>자기소개 · {h.bio}</span>}
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#4B5563" }}>
                    {(h.stats ?? [{label:"물건",value:h.count},{label:"가져감",value:h.fork},{label:"방문",value:h.visit}]).map((stat: any, i_stat: number) => (
                      <span key={i_stat}>{stat.label} {stat.value}</span>
                    ))}
                  </div>
                </div>
              </Go>
            </Fragment>
          ))}
        </div>
        {v.pages > 1 && <div style={{ display: "flex", gap: "10px", justifyContent: "center", alignItems: "center", fontSize: "14px" }}>
          <button onClick={v.prev ?? undefined} disabled={!v.prev} aria-label="이전" style={{ border: "1px solid #E5E9F0", background: "#FFFFFF", borderRadius: "10px", padding: "8px 14px", fontWeight: 700, color: v.prev ? "#111827" : "#C5CAD3" }}>이전</button>
          <span style={{ color: "#4B5563" }}>{v.page} / {v.pages}</span>
          <button onClick={v.next ?? undefined} disabled={!v.next} aria-label="다음" style={{ border: "1px solid #E5E9F0", background: "#FFFFFF", borderRadius: "10px", padding: "8px 14px", fontWeight: 700, color: v.next ? "#111827" : "#C5CAD3" }}>다음</button>
        </div>}
      <SourceNote k="explore" />
      </main>
    </div>
  );
}
