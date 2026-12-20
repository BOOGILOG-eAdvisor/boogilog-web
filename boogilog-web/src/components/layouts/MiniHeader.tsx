import { Link } from "react-router-dom";
import { Bell, Search } from "lucide-react";
import "./MiniHeader.css";

interface MiniHeaderProps {
  isOwner: boolean;
}

export default function MiniHeader({ isOwner }: MiniHeaderProps) {
  return (
    <header className="mini-header">
        <a href="/" className="mini-logo">
            <img
                src="/images/hsu-logo.png"
                alt="한성대학교 HANSUNG UNIVERSITY"
            />

            <span className="mini-logo-divider" />

            <span className="mini-logo-service">
                MINIHOME
            </span>
        </a>

      <nav className="mini-header-nav">
        <a href="/">로드맵</a>
        <a href="/">포트폴리오</a>
        <a href="/">교과•비교과 탐색</a>
        <Link to="/mini-home/explore">미니홈피 탐색</Link>
        <Link to="/mini-home/posts">게시글 탐색</Link>
      </nav>

      <div className="mini-header-actions">
        <button type="button" aria-label="검색">
          <Search size={20} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <button type="button" aria-label="알림">
          <Bell size={20} strokeWidth={1.8} aria-hidden="true" />
        </button>
        {isOwner && (
          <button type="button" className="mini-edit-button">
            설정
          </button>
        )}
      </div>
    </header>
  );
}
