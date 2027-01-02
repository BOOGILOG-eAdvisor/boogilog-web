/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from "react";
import { useLogic } from "../runtime";
import V2Header from "../V2Header";
import { Go } from "../Go";
import LoginLogic from "./Login.logic";

export default function LoginPage() {
  const v: any = useLogic(LoginLogic);
  return (
    <div style={{ fontFamily: "'Noto Sans KR', sans-serif", color: "#111827", background: "#F5F7FA", minHeight: "100vh" }}>
      <V2Header mock={v.mockData} variant="bare" active="" />
      <main style={{ maxWidth: "1240px", margin: "0 auto", padding: "28px 24px 64px", display: "flex", flexDirection: "column", gap: "18px" }}>
        <div style={{ display: "flex", gap: "0", flexWrap: "wrap", background: "#FFFFFF", border: "1px solid #E5E9F0", borderRadius: "24px", overflow: "hidden", maxWidth: "1000px", width: "100%", margin: "24px auto 0" }}>
          <div style={{ flex: "1 1 380px", background: "#EEF3FB", padding: "44px 40px", display: "flex", flexDirection: "column", gap: "14px" }}>
            <span style={{ fontSize: "13px", fontWeight: "700", color: "#2C82C9", letterSpacing: "1px" }}>e-ADVISOR</span>
            <h1 style={{ margin: "0", fontSize: "30px", fontWeight: "900", lineHeight: "1.35", color: "#00164F" }}>진로 로드맵부터
              <br />포트폴리오까지
            </h1>
            <span style={{ fontSize: "14px", color: "#374151" }}>로드맵 · 부기홈 · 포트폴리오</span>
            <div style={{ flex: "1", display: "flex", alignItems: "flex-end", justifyContent: "center", gap: "18px", paddingTop: "20px" }}>
              <img src="/v2/char_male.png" alt="" style={{ height: "220px" }} />
              <img src="/v2/char_female.png" alt="" style={{ height: "220px" }} />
            </div>
          </div>
          <div style={{ flex: "1 1 380px", padding: "44px 40px", display: "flex", flexDirection: "column", gap: "14px" }}>
            <h2 style={{ margin: "0 0 6px", fontSize: "22px", fontWeight: "900" }}>로그인</h2>
            <label htmlFor="lid" style={{ fontSize: "13px", fontWeight: "700", color: "#374151" }}>이메일</label>
            <input id="lid" value={v.email} onChange={v.setEmail} placeholder="학교 이메일" style={{ border: "1px solid #D9DEE6", borderRadius: "10px", padding: "13px 14px", fontFamily: "inherit", fontSize: "15px" }} />
            <label htmlFor="lpw" style={{ fontSize: "13px", fontWeight: "700", color: "#374151" }}>비밀번호</label>
            <input id="lpw" type="password" value={v.pw} onChange={v.setPw} placeholder="비밀번호" style={{ border: "1px solid #D9DEE6", borderRadius: "10px", padding: "13px 14px", fontFamily: "inherit", fontSize: "15px" }} />
            {v.err ? (<>
              <span style={{ fontSize: "13px", color: "#B91C1C" }}>{v.err}</span>
            </>) : null}
            <button onClick={v.toggleKeep} style={{ alignSelf: "flex-start", display: "flex", gap: "8px", alignItems: "center", border: "none", background: "none", fontSize: "13px", color: "#374151", padding: "0" }}>
              <span style={{ width: "16px", height: "16px", borderRadius: "4px", border: "1px solid #9CA3AF", background: v.keepBg, color: "#FFFFFF", fontSize: "11px", display: "flex", alignItems: "center", justifyContent: "center" }}>{v.keepMark}</span>로그인 유지
            </button>
            <Go href={v.goHref} onClick={v.tryLogin} style={{ textAlign: "center", background: v.loading ? "#9CA3AF" : "#003C8F", color: "#FFFFFF", fontSize: "16px", fontWeight: "700", padding: "14px", borderRadius: "12px", pointerEvents: v.loading ? "none" : "auto" }}>{v.loading ? "로그인 중..." : "로그인"}</Go>
            <div style={{ display: "flex", gap: "14px", justifyContent: "center", fontSize: "13px", color: "#4B5563" }}>
              <Go href="First/v2/login">회원가입</Go>
              <span style={{ color: "#D1D5DB" }}>|</span>
              <span>아이디 찾기</span>
              <span style={{ color: "#D1D5DB" }}>|</span>
              <span>비밀번호 찾기</span>
            </div>
            <div style={{ borderTop: "1px solid #EEF1F5", marginTop: "8px", paddingTop: "14px", display: "flex", flexDirection: "column", gap: "8px" }}>
              <span style={{ fontSize: "12px", fontWeight: "700", color: "#6B7280" }}>시연 계정</span>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {(v.demos ?? []).map((d: any, i_d: number) => (
                  <Fragment key={i_d}>
                    <Go href={d.href} style={{ border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#003C8F", fontSize: "12px", fontWeight: "700", padding: "8px 12px", borderRadius: "10px" }}>{d.label}</Go>
                  </Fragment>
                ))}
              </div>
            </div>
            <Go href="/v2/guest" style={{ fontSize: "13px", color: "#6B7280", textAlign: "center" }}>로그인 없이 둘러보기</Go>
          </div>
        </div>
      </main>
    </div>
  );
}
