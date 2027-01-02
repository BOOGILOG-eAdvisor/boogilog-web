/* eslint-disable @typescript-eslint/no-explicit-any */
import { Fragment } from "react";
import { useNavigate } from "react-router-dom";
import { useLogic } from "../runtime";
import V2Header from "../V2Header";
import { Go } from "../Go";
import LoginLogic from "./Login.logic";

export default function LoginPage() {
  const navigate = useNavigate();
  const v: any = useLogic(LoginLogic, { navigate });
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
            <h2 style={{ margin: "0 0 6px", fontSize: "22px", fontWeight: "900" }}>{v.register?"회원가입":"로그인"}</h2>{v.register && <>
              <label htmlFor="lname" style={{ fontSize: "13px", fontWeight: "700", color: "#374151" }}>이름</label>
              <input id="lname" placeholder="실명" autoComplete="name" style={{border:"1px solid #D9DEE6",borderRadius:10,padding:"13px 14px",fontFamily:"inherit",fontSize:"15px"}} value={v.name} onChange={v.setName} maxLength={40}/>
              <label style={{ display: "flex", gap: "8px", alignItems: "center", fontSize: "13px", color: "#374151" }}><input type="checkbox" checked={v.showReal} onChange={v.toggleShowReal} />이름 공개</label>
              <label htmlFor="lnick" style={{ fontSize: "13px", fontWeight: "700", color: "#374151" }}>별명</label>
              <input id="lnick" placeholder="부기홈에 보일 이름" autoComplete="nickname" style={{border:"1px solid #D9DEE6",borderRadius:10,padding:"13px 14px",fontFamily:"inherit",fontSize:"15px"}} value={v.nick} onChange={v.setNick} maxLength={30}/>
            </>}
            <label htmlFor="lid" style={{ fontSize: "13px", fontWeight: "700", color: "#374151" }}>이메일</label>
            <input id="lid" value={v.email} onChange={v.setEmail} placeholder="학번@hansung.ac.kr" type="email" autoComplete="email" style={{ border: "1px solid #D9DEE6", borderRadius: "10px", padding: "13px 14px", fontFamily: "inherit", fontSize: "15px" }} />
            <label htmlFor="lpw" style={{ fontSize: "13px", fontWeight: "700", color: "#374151" }}>비밀번호</label>
            <input id="lpw" type="password" value={v.pw} onChange={v.setPw} placeholder="비밀번호" style={{ border: "1px solid #D9DEE6", borderRadius: "10px", padding: "13px 14px", fontFamily: "inherit", fontSize: "15px" }} />
            {v.err ? (<>
              <span style={{ fontSize: "13px", color: "#B91C1C" }}>{v.err}</span>
            </>) : null}
            <button type="button" onClick={v.tryLogin} disabled={v.busy} style={{ border: "none", textAlign: "center", background: "#003C8F", color: "#FFFFFF", fontSize: "16px", fontWeight: "700", padding: "14px", borderRadius: "12px" }}>{v.busy ? "처리 중…" : v.register ? "회원가입" : "로그인"}</button>
            <div style={{ display: "flex", gap: "14px", justifyContent: "center", fontSize: "13px", color: "#4B5563" }}>
              {v.live && <button disabled={v.busy} style={{border:"none",background:"none",color:"#003C8F"}} onClick={v.toggleRegister}>{v.register?"로그인으로":"회원가입"}</button>}
              <span style={{ color: "#D1D5DB" }}>|</span>
              <span>아이디 찾기</span>
              <span style={{ color: "#D1D5DB" }}>|</span>
              <span>비밀번호 찾기</span>
            </div>
            {!v.live && <div style={{ borderTop: "1px solid #EEF1F5", marginTop: "8px", paddingTop: "14px", display: "flex", flexDirection: "column", gap: "8px" }}>
              <span style={{ fontSize: "12px", fontWeight: "700", color: "#6B7280" }}>시연 계정</span>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {(v.demos ?? []).map((d: any, i_d: number) => (
                  <Fragment key={i_d}>
                    <Go href={d.href} style={{ border: "1px solid #C9D6EA", background: "#FFFFFF", color: "#003C8F", fontSize: "12px", fontWeight: "700", padding: "8px 12px", borderRadius: "10px" }}>{d.label}</Go>
                  </Fragment>
                ))}
              </div>
            </div>}
            <Go href="/v2/guest" style={{ fontSize: "13px", color: "#6B7280", textAlign: "center" }}>로그인 없이 둘러보기</Go>
          </div>
        </div>
      </main>
    </div>
  );
}
