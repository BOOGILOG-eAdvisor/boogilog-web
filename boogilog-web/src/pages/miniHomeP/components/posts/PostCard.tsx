
import type { MiniHomePost } from "../../types/post";
import { postCategories } from "../../types/post";

const safeWebUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
};

const getVideoEmbedUrl = (value: string) => {
  const safeUrl = safeWebUrl(value);
  if (!safeUrl) return null;
  const url = new URL(safeUrl);
  const isShortYoutubeHost = url.hostname === "youtu.be" || url.hostname.endsWith(".youtu.be");
  const isYoutubeHost = url.hostname === "youtube.com" || url.hostname.endsWith(".youtube.com");
  const youtubeId = isShortYoutubeHost
    ? url.pathname.slice(1)
    : isYoutubeHost
      ? url.searchParams.get("v") ?? url.pathname.match(/\/embed\/([^/]+)/)?.[1]
      : null;
  if (youtubeId) return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}`;
  const isVimeoHost = url.hostname === "vimeo.com" || url.hostname.endsWith(".vimeo.com");
  const vimeoId = isVimeoHost ? url.pathname.match(/\/(\d+)/)?.[1] : null;
  return vimeoId ? `https://player.vimeo.com/video/${vimeoId}` : null;
};

interface PostCardProps {
  post: MiniHomePost;
  authorName: string;
  authorDepartment: string;
  onLike?: (postId: number) => void;
  onClick?: (postId: number) => void;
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

        {post.contentBlocks?.length ? (
          <div className="post-content post-content-blocks">
            {post.contentBlocks.map((block) => {
              if (block.type === "text") {
                return (
                  <p
                    key={block.id}
                    className={`post-content-paragraph font-${block.fontFamily} size-${block.fontSize}`}
                    style={{ textAlign: block.align }}
                  >
                    {block.text}
                  </p>
                );
              }
              if (block.type === "image") {
                return <img key={block.id} className="post-content-image" src={block.src} alt={block.alt} />;
              }
              if (block.type === "link") {
                const href = safeWebUrl(block.url);
                return href ? (
                  <p key={block.id} className="post-content-link">
                    <a href={href} target="_blank" rel="noreferrer">{block.label || block.url}</a>
                  </p>
                ) : null;
              }

              const embedUrl = getVideoEmbedUrl(block.url);
              const directVideoUrl = safeWebUrl(block.url);
              if (embedUrl) {
                return (
                  <div key={block.id} className="post-content-video">
                    <iframe src={embedUrl} title="게시글 동영상" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
                  </div>
                );
              }
              if (directVideoUrl && /\.(mp4|webm|ogg)(\?|#|$)/i.test(directVideoUrl)) {
                return <video key={block.id} className="post-content-video-file" src={directVideoUrl} controls preload="metadata" />;
              }
              return null;
            })}
          </div>
        ) : (
          <p className="post-content">{post.content}</p>
        )}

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
          className={`post-like-button ${post.isLiked === true ? "liked" : ""}`}
          onClick={() => onLike?.(post.id)}
          aria-label={post.isLiked ? "좋아요 취소" : "좋아요"}
        >
          <span>{post.isLiked ? "♥" : "♡"}</span>
          {post.likeCount !== null && <span>{post.likeCount}</span>}
        </button>

        <div className="post-card-stats">
          {post.commentCount !== null && <span>💬 {post.commentCount}</span>}
          {post.viewCount !== null && <span>조회 {post.viewCount}</span>}
        </div>
      </div>
    </article>
  );
}
