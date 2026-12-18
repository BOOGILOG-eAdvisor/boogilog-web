import type { MiniHomeUser } from "../../types/miniHome";
import MiniHomeCard from "./MiniHomeCard";

interface MiniHomeListProps {
  users: MiniHomeUser[];
}

export default function MiniHomeList({ users }: MiniHomeListProps) {
  if (users.length === 0) {
    return (
      <div className="mini-explore-empty">
        <span aria-hidden="true">⌕</span>
        <h2>검색 결과가 없습니다.</h2>
        <p>검색어나 필터를 바꿔 다시 찾아보세요.</p>
      </div>
    );
  }

  return (
    <div className="mini-explore-grid">
      {users.map((user) => <MiniHomeCard key={user.id} user={user} />)}
    </div>
  );
}
