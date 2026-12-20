import { Eye, Users } from "lucide-react";
import { Link } from "react-router-dom";
import type { MiniHomeUser } from "../../types/miniHome";

interface MiniHomeCardProps {
  user: MiniHomeUser;
}

export default function MiniHomeCard({ user }: MiniHomeCardProps) {
  const classYear = String(user.admissionYear).slice(-2);

  return (
    <Link
      className="mini-explore-card"
      to={`/mini-home/${encodeURIComponent(user.id)}`}
      aria-label={`${user.name} 학생의 미니홈피 보기`}
    >
      <div className={`mini-room-preview theme-${user.room.theme}`} aria-hidden="true">
        <div className="mini-room-back-wall" />
        <div className="mini-room-side-wall" />
        <div className="mini-room-floor" />
        <div className="mini-room-window"><span /><span /><span /><span /></div>
        <div className="mini-room-rug" />
        <div className="mini-room-desk"><i /><b /></div>
        <div className="mini-room-shelf"><i /><i /><i /></div>
        <div className="mini-room-plant"><i /><i /><b /></div>
        <span className="mini-room-lamp" />
      </div>

      <div className="mini-explore-card-info">
        <div className="mini-explore-card-heading">
          <strong>{user.name}</strong>
          <span>{classYear}학번 · {user.grade}학년</span>
        </div>
        <p className="mini-explore-department">{user.department}</p>
        <div className="mini-explore-card-stats">
          <span><Users size={14} aria-hidden="true" /> 팔로워 {user.followerCount.toLocaleString()}</span>
          <span><Eye size={14} aria-hidden="true" /> 방문 {user.totalVisitors.toLocaleString()}</span>
        </div>
      </div>
    </Link>
  );
}
