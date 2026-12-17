
import { Link } from "react-router-dom";

export default function MainHeader() {
  return (
    <header className="main-header">
      <div className="main-header-inner">
        <Link to="/" className="main-logo">
          <img
            src="/images/hsu-logo.png"
            alt="한성대학교 HANSUNG UNIVERSITY"
          />
          <span className="main-logo-divider" />
          <span className="main-logo-service">e-ADVISOR</span>
        </Link>

        <nav className="main-nav">
          <a href="#dashboard">대시보드</a>
          <a href="#academic">학업 관리</a>
          <a href="#calendar">일정 관리</a>
          <a href="#courses">교과 관리</a>
        </nav>

        <div className="main-header-right">
          <button type="button" aria-label="알림" className="header-icon">
            ♧
          </button>

          <Link to="/mini-home" className="header-profile">
            <span className="header-avatar">👤</span>
            <span>내 미니홈피</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
