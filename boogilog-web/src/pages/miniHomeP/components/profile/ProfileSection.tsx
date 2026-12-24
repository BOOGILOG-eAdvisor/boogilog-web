
import type { MiniHomeProfile } from "../../types/miniHome";
import { Link } from "react-router-dom";

interface ProfileSectionProps {
  profile: MiniHomeProfile;
  isOwner: boolean;
}

export default function ProfileSection({
  profile,
  isOwner,
}: ProfileSectionProps) {
  return (
    <section className="profile-section">
      <div className="profile-image">
        {profile.profileImage ? (
          <img src={profile.profileImage} alt="프로필 이미지" />
        ) : (
          <span>👤</span>
        )}
      </div>

      <div className="profile-info">
        <div className="profile-name">
          <h1>{profile.name}</h1>
          {isOwner && <span className="owner-tag">MY HOME</span>}
        </div>

        <p>{profile.department} · {profile.studentId}</p>
        <span className="profile-introduction">
          {profile.introduction}
        </span>
      </div>

      {isOwner && (
        <Link to="/settings/profile" className="profile-edit-button">
          프로필 수정
        </Link>
      )}
    </section>
  );
}
