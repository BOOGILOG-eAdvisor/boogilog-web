import { Link, useParams } from "react-router-dom";
import MiniHeader from "../../components/layouts/MiniHeader";
import MiniHomeP from "./miniHomeP";

export default function MiniHomeUserPage() {
  const { userId } = useParams<{ userId: string }>();
  const parsedUserId = Number(userId);
  if (!Number.isSafeInteger(parsedUserId) || parsedUserId <= 0) {
    return <div className="mini-home"><MiniHeader isOwner={false} /><main className="mini-home-container mini-home-not-found"><h1>미니홈피를 찾을 수 없습니다.</h1><p>주소가 올바른지 확인하거나 다른 미니홈피를 탐색해 보세요.</p><Link to="/mini-home/explore">미니홈피 탐색으로</Link></main></div>;
  }
  return <MiniHomeP userId={parsedUserId} />;
}
