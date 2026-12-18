
import type { MiniHomePost } from "../../types/post";
import { postCategories } from "../../types/post";

interface PostCardProps {
  post: MiniHomePost;
  authorName: string;
  authorDepartment: string;
  onLike?: (postId: string) => void;
  onClick?: (postId: string) => void;
}

export default function PostCard({
  post,
  authorName,
  authorDepartment,
  onLike,
  onClick,
}: PostCardProps) {
  const category = postCategories.find(
    (item) => item.value === post.category
  );

  const formattedDate = new Date(post.createdAt).toLocaleDateString(
    "ko-KR",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );

  return (
    <article className="post-card">
      {/* 게시글 상단 */}
      <div className="post-card-header">
        <div className="post-author">
          <div className="post-author-avatar">
            {authorName.charAt(0)}
          </div>

          <div className="post-author-info">
            <strong>{authorName}</strong>
            <span>{authorDepartment}</span>
          </div>
        </div>

        <div className="post-header-right">
          {post.isPinned && (
            <span className="post-pinned-badge">
              <span>📌</span> 고정
            </span>
          )}

          <span className="post-date">{formattedDate}</span>
        </div>
      </div>

      {/* 게시글 본문 */}
      <div
        className="post-card-body"
        onClick={() => onClick?.(post.id)}
        role={onClick ? "button" : undefined}
        tabIndex={onClick ? 0 : undefined}
        onKeyDown={(event) => {
          if (onClick && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            onClick(post.id);
          }
        }}
      >
        <div className="post-category">
          {category?.label ?? "기타"}
        </div>

        <h3 className="post-title">{post.title}</h3>

        <p className="post-content">{post.content}</p>

        {post.images.length > 0 && (
          <div className="post-image-list">
            {post.images.map((image, index) => (
              <img
                key={`${post.id}-image-${index}`}
                src={image}
                alt={`${post.title} 이미지 ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* 게시글 하단 */}
      <div className="post-card-footer">
        <button
          type="button"
          className={`post-like-button ${post.isLiked ? "liked" : ""}`}
          onClick={() => onLike?.(post.id)}
          aria-label={post.isLiked ? "좋아요 취소" : "좋아요"}
        >
          <span>{post.isLiked ? "♥" : "♡"}</span>
          <span>{post.likeCount}</span>
        </button>

        <div className="post-card-stats">
          <span>💬 {post.commentCount}</span>
          <span>조회 {post.viewCount}</span>
        </div>
      </div>
    </article>
  );
}
