
interface MiniHomeHeaderProps {
  isOwner: boolean;
}

export default function MiniHomeHeader({ isOwner }: MiniHomeHeaderProps) {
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
        <a href="/">메인 페이지</a>
        <a href="/">학생 탐색</a>
        <a href="/">로드맵</a>
      </nav>

      <div className="mini-header-actions">
        <button type="button" aria-label="검색">⌕</button>
        <button type="button" aria-label="알림">♧</button>
        {isOwner && (
          <button type="button" className="mini-edit-button">
            설정
          </button>
        )}
      </div>
    </header>
  );
}
