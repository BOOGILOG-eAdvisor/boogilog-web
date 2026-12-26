import { useState } from "react";
import { ArrowRight, BookOpenCheck, Compass, Route, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import LoginForm from "./components/LoginForm";
import FindIdModal from "./components/FindIdModal";
import FindPasswordModal from "./components/FindPasswordModal";
import { liveApi } from "./authApi";
import "./auth.css";

export type AccountHelp = "id" | "password" | null;

export default function LoginPage() {
  const [help, setHelp] = useState<AccountHelp>(null);

  return (
    <main className="auth-page">
      <section className="auth-brand-panel" aria-label="부기로그 소개">
        <div className="auth-brand-inner">
          <Link className="auth-brand" to="/main" aria-label="부기로그 홈">
            <img src="/images/hsu-logo.png" alt="한성대학교" />
            <span className="auth-brand-divider" />
            <span className="auth-brand-name">BOOGILOG<small>e-ADVISOR</small></span>
          </Link>

          <div className="auth-brand-copy">
            <span className="auth-eyebrow"><Sparkles size={15} /> YOUR CAMPUS, YOUR JOURNEY</span>
            <h1>나만의 성장 기록,<br /><span>나만의 대학 생활.</span></h1>
            <p>대학 생활을 기록하고, 나만의 로드맵을 설계하며<br className="auth-desktop-break" /> 미래를 준비하는 공간.</p>
          </div>

          <div className="auth-journey" aria-label="부기로그의 주요 기능">
            <div className="auth-journey-line" />
            <article className="auth-journey-card auth-journey-card-record">
              <span className="auth-journey-icon"><BookOpenCheck size={18} /></span>
              <div><small>01 · RECORD</small><strong>오늘의 배움과 경험</strong></div>
              <span className="auth-card-check">✓</span>
            </article>
            <article className="auth-journey-card auth-journey-card-plan">
              <span className="auth-journey-icon"><Route size={18} /></span>
              <div><small>02 · PLAN</small><strong>나에게 맞는 로드맵</strong></div>
              <span className="auth-card-route"><i /><i /><i /></span>
            </article>
            <article className="auth-journey-card auth-journey-card-grow">
              <span className="auth-journey-icon"><Compass size={18} /></span>
              <div><small>03 · GROW</small><strong>그리고 다음 걸음</strong></div>
              <ArrowRight size={17} className="auth-card-arrow" />
            </article>
            <div className="auth-journey-caption"><span /> 나의 대학 생활이 한 걸음씩 쌓여요</div>
          </div>

          <footer className="auth-brand-footer">HANSUNG UNIVERSITY <span>·</span> STUDENT e-ADVISOR</footer>
        </div>
      </section>

      <section className="auth-form-panel" aria-label="로그인">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand">BOOGILOG <span>e-ADVISOR</span></div>
          <div className="auth-welcome">WELCOME BACK</div>
          <h2>로그인</h2>
          <p className="auth-form-intro">부기로그에 오신 것을 환영합니다.</p>

          <LoginForm onFindId={() => setHelp("id")} onFindPassword={() => setHelp("password")} />
          {!liveApi && <p className="auth-demo-account">개발용 계정 <strong>admin@hansung.ac.kr</strong> <span>/</span> 비밀번호 <strong>admin</strong></p>}

          <p className="auth-form-footnote">로그인에 문제가 있나요? <span className="auth-contact-label">서비스 관리자에게 문의해 주세요.</span></p>
        </div>
        <div className="auth-form-copyright">© HANSUNG UNIVERSITY · BOOGILOG</div>
      </section>

      {help === "id" && <FindIdModal onClose={() => setHelp(null)} />}
      {help === "password" && <FindPasswordModal onClose={() => setHelp(null)} />}
    </main>
  );
}
