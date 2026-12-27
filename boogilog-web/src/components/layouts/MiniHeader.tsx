import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Bell, Menu, Search, X } from "lucide-react";
import { getProfilePreferences } from "../../api/profilePreferences";
import "./MiniHeader.css";

interface MiniHeaderProps { isOwner?: boolean; }

export default function MiniHeader({ isOwner = true }: MiniHeaderProps) {
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const profilePreferences = getProfilePreferences();

  useEffect(() => {
    if (!isMenuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="mini-header">
      <Link to="/main" className="mini-logo">
        <img src="/images/hsu-logo.png" alt="한성대학교 HANSUNG UNIVERSITY" />
        <span className="mini-logo-divider" />
        <span className="mini-logo-service">e-ADVISOR</span>
      </Link>

      <nav id="mini-header-navigation" className={`mini-header-nav${isMenuOpen ? " is-open" : ""}`}>
        <NavLink to="/roadmap" onClick={closeMenu}>로드맵</NavLink>
        <Link to="/portfolio" onClick={closeMenu}>포트폴리오</Link>
        <Link to="/explore" onClick={closeMenu}>교과·비교과 탐색</Link>
        <Link to="/mini-home/explore" onClick={closeMenu}>미니홈피 탐색</Link>
        <Link to="/mini-home/posts" onClick={closeMenu}>게시글 탐색</Link>
      </nav>

      <div className="mini-header-actions">
        <button
          type="button"
          className="mini-header-menu-toggle"
          aria-label="Toggle navigation"
          aria-expanded={isMenuOpen}
          aria-controls="mini-header-navigation"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
        </button>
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
