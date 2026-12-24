import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Bell, Search } from "lucide-react";
import { getProfilePreferences } from "../../api/profilePreferences";
import "./MiniHeader.css";

interface MiniHeaderProps { isOwner?: boolean; }

export default function MiniHeader({ isOwner = true }: MiniHeaderProps) {
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const profilePreferences = getProfilePreferences();

  return (
    <header className="mini-header">
      <Link to="/main" className="mini-logo">
        <img src="/images/hsu-logo.png" alt="한성대학교 HANSUNG UNIVERSITY" />
        <span className="mini-logo-divider" />
        <span className="mini-logo-service">e-ADVISOR</span>
      </Link>

      <nav className="mini-header-nav">
        <NavLink to="/roadmap">로드맵</NavLink>
        <Link to="/portfolio">포트폴리오</Link>
        <Link to="/explore">교과·비교과 탐색</Link>
        <Link to="/mini-home/explore">미니홈피 탐색</Link>
        <Link to="/mini-home/posts">게시글 탐색</Link>
      </nav>

      <div className="mini-header-actions">
        <Link to="/mini-home/explore" aria-label="검색" className="mini-header-icon-link">
          <Search size={20} strokeWidth={1.8} aria-hidden="true" />
        </Link>
        <div className="mini-header-notifications">
          <button type="button" aria-label="알림" aria-expanded={isNotificationOpen} onClick={() => setIsNotificationOpen((open) => !open)}>
            <Bell size={20} strokeWidth={1.8} aria-hidden="true" />
          </button>
          {isNotificationOpen && (
            <div className="mini-header-notification-panel">
              <strong>알림</strong>
              <p>새로운 알림이 없습니다.</p>
            </div>
          )}
        </div>
        {isOwner && (
          <Link to="/settings/profile" className="mini-profile-settings-link" aria-label="개인 설정" title="개인 설정">
            {profilePreferences.profileImage ? <img src={profilePreferences.profileImage} alt="" /> : <span aria-hidden="true">👤</span>}
          </Link>
        )}
      </div>
    </header>
  );
}
