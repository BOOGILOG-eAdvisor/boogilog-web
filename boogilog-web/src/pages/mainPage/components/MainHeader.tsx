import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

export default function MainHeader() {
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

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
          <Link to="/">대시보드</Link>
          <NavLink to="/roadmap">로드맵</NavLink>
          <Link to="/portfolio">포트폴리오</Link>
          <Link to="/explore">교과·비교과 탐색</Link>
        </nav>

        <div className="main-header-right">
          <div className="notification-wrapper">
            <button
              type="button"
              aria-label="알림"
              aria-expanded={isNotificationOpen}
              className="header-icon"
              onClick={() => setIsNotificationOpen((prev) => !prev)}
            >
              ♧
            </button>

            {isNotificationOpen && (
              <div className="notification-panel">
                <div className="notification-panel-heading">
                  <strong>알림</strong>
                  <button
                    type="button"
                    onClick={() => setIsNotificationOpen(false)}
                    aria-label="알림 닫기"
                  >
                    ×
                  </button>
                </div>
                <p>새로운 알림이 없습니다.</p>
                <span>
                  추후 학사 일정, 비교과 프로그램 마감 및 추천 정보가
                  표시됩니다.
                </span>
              </div>
            )}
          </div>

          <Link to="/mini-home" className="header-profile">
            <span className="header-avatar">👤</span>
            <span>내 미니홈피</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
