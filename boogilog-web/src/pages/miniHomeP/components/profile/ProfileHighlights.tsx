import type { MiniHomePostSummary, MiniHomeProfile } from "../../types/miniHome";

interface ProfileHighlightsProps {
  profile: MiniHomeProfile;
  posts: MiniHomePostSummary[];
}

export default function ProfileHighlights({ profile, posts }: ProfileHighlightsProps) {
  const activities = posts.slice(0, 3);
  if (!profile.tracks.length && !profile.desiredCareer && activities.length === 0) return null;

  return (
    <section className="profile-highlights" aria-label="Profile highlights">
      {profile.tracks.length > 0 && <div><span>Selected tracks</span><strong>{profile.tracks.join(" · ")}</strong></div>}
      {profile.desiredCareer && <div><span>Career interest</span><strong>{profile.desiredCareer}</strong></div>}
      {activities.length > 0 && <div className="profile-highlight-activities"><span>Representative activities</span>
        <ul>{activities.map((post) => <li key={post.id}><strong>{post.title}</strong><small>{post.category} · {post.date}</small></li>)}</ul>
      </div>}
    </section>
  );
}
