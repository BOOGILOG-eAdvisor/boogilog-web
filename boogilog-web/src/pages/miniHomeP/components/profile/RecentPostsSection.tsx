
import type { MiniHomePostSummary } from "../../types/miniHome";

interface RecentPostsSectionProps {
  posts: MiniHomePostSummary[];
}

export default function RecentPostsSection({
  posts,
}: RecentPostsSectionProps) {
  const recentPosts = [...posts]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);

  return (
    <section className="recent-posts-section">
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">LATEST ACTIVITIES</span>
          <h2>Recent Posts</h2>
        </div>

        <button type="button" className="text-button">
          전체 게시글 →
        </button>
      </div>

      <div className="recent-posts-list">
        {recentPosts.map((post) => (
          <article className="recent-post-card" key={post.id}>
            <div className="post-category">{post.category}</div>

            <div className="recent-post-info">
              <h3>{post.title}</h3>
              <p>{post.description}</p>
              <span>{post.date}</span>
            </div>

            <div className="post-likes">♡ {post.likes}</div>
          </article>
        ))}
      </div>
    </section>
  );
}
