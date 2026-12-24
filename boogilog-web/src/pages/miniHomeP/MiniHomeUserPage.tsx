import { Link, useParams } from "react-router-dom";
import MiniHeader from "../../components/layouts/MiniHeader";
import { mockMiniHomes } from "./data/mockMiniHomes";
import { mockProfile } from "./data/mockMiniHome";
import MiniHomeP from "./miniHomeP";

const CURRENT_USER_ID = 1;

export default function MiniHomeUserPage() {
  const { userId } = useParams<{ userId: string }>();
  const parsedUserId = Number(userId);
  const user = Number.isSafeInteger(parsedUserId)
    ? mockMiniHomes.find((item) => item.id === parsedUserId)
    : undefined;

  if (!user) {
    return (
      <div className="mini-home">
        <MiniHeader isOwner={false} />
        <main className="mini-home-container mini-home-not-found">
          <h1>미니홈피를 찾을 수 없습니다.</h1>
          <p>주소가 올바른지 확인하거나 다른 미니홈피를 탐색해 보세요.</p>
          <Link to="/mini-home/explore">미니홈피 탐색으로</Link>
        </main>
      </div>
    );
  }

  const isOwner = user.id === CURRENT_USER_ID;
  const profile = isOwner
    ? mockProfile
    : {
        name: user.name,
        department: user.department,
        studentId: user.studentNumber,
        introduction: `${user.name}님의 대학생활과 관심사를 기록하는 미니홈피입니다.`,
      };

  return (
    <MiniHomeP
      isOwner={isOwner}
      profile={profile}
      visitors={user.totalVisitors}
      follows={user.followerCount}
    />
  );
}
