
import type { MiniHomePostSummary } from "../../types/miniHome";

interface PinnedSectionProps {
  posts: MiniHomePostSummary[];
}

const categoryIcons: Record<string, string> = {
  수상: "🏆",
  프로젝트: "💻",
  학습: "📚",
  대외활동: "🌟",
};

export default function PinnedSection({ posts }: PinnedSectionProps) {
  const pinnedPosts = posts.filter((post) => post.pinned).slice(0, 3);

  return (
    <section className="pinned-section">
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">FEATURED</span>
          <h2>Pinned</h2>
        </div>
        <span className="section-count">{pinnedPosts.length} / 3</span>
      </div>

      <div className="pinned-list">
        {pinnedPosts.map((post, index) => (
          <article className="pinned-card" key={post.id}>
            <div className="pinned-number">0{index + 1}</div>

            <div className="pinned-icon">
              {categoryIcons[post.category] ?? "📌"}
            </div>

            <div className="pinned-info">
              <span>{post.category}</span>
              <h3>{post.title}</h3>
              <p>{post.date}</p>
            </div>

            <span className="pinned-arrow">↗</span>
          </article>
        ))}

        {pinnedPosts.length === 0 && (
          <p className="empty-message">고정된 게시글이 없습니다.</p>
        )}
      </div>
    </section>
  );
}
