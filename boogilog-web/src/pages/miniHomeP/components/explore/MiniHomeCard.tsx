import { useState } from "react";
import { Eye, Heart } from "lucide-react";
import MiniRoomView from "../profile/MiniRoomView";
import { Link } from "react-router-dom";
import { readCharacterPreferences } from "../../../../api/characterPreferences";
import type { MiniHomeUser } from "../../types/miniHome";

interface MiniHomeCardProps {
  user: MiniHomeUser;
}

export default function MiniHomeCard({ user }: MiniHomeCardProps) {
  const [character] = useState(() => readCharacterPreferences(user.id));
  const classYear = user.admissionYear === undefined ? null : String(user.admissionYear).slice(-2);

  return (
    <Link
      className="mini-explore-card"
      to={`/mini-home/${encodeURIComponent(user.id)}`}
      aria-label={`${user.name} 학생의 미니홈피 보기`}
    >
      <MiniRoomView theme={user.room?.theme} objects={user.roomObjects ?? []} character={character} compact emptyPreview={!user.room} />

      <div className="mini-explore-card-info">
        <div className="mini-explore-card-heading">
          <strong>{user.name}</strong>
          <span>{classYear ? `${classYear}학번` : ""}{classYear && user.grade ? " · " : ""}{user.grade ? `${user.grade}학년` : ""}</span>
        </div>
        <p className="mini-explore-department">{user.tracks?.join(" / ") ?? ""}</p>
        <div className="mini-explore-card-stats">
          {user.likeCount !== undefined && <span><Heart size={14} aria-hidden="true" /> 좋아요 {user.likeCount.toLocaleString()}</span>}
          {user.totalVisitors !== undefined && <span><Eye size={14} aria-hidden="true" /> 방문 {user.totalVisitors.toLocaleString()}</span>}
        </div>
      </div>
    </Link>
  );
}
