
import { useEffect, useMemo, useState } from "react";
import { PenLine } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

import type {
  MiniHomePost,
  PostCategory,
} from "../../types/post";
import { getGrantedObjectNotice } from "../../../../api/presentationMappers";
import type { GrantedObjectResponse } from "../../../../api/types/post";

import PostCard from "./PostCard";
import PostFilter from "./PostFilter";

import { getExplorePosts, getPost } from "../../../../api/postApi";
import { likePost } from "../../../../api/miniHomeApi";
import { getPostAuthors, type PostAuthorView } from "../../../../api/userApi";

type PostTab = "all" | "popular" | "following" | "liked";

interface PostExploreProps {
  currentUserId: number;
}

const followingUserIds = [
  2,
  3,
  4,
];

export default function PostExplore({
  currentUserId,
}: PostExploreProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const routeState = location.state as { newPost?: MiniHomePost; grantedObject?: GrantedObjectResponse | null } | null;
  const createdPost = routeState
    ?.newPost;
  const rewardNotice = getGrantedObjectNotice(routeState?.grantedObject);
  const [posts, setPosts] = useState<MiniHomePost[]>(createdPost ? [createdPost] : []);
  const [authors, setAuthors] = useState<PostAuthorView[]>([]);
  const [detailPost, setDetailPost] = useState<MiniHomePost | null>(null);

  useEffect(() => {
    let active = true;
    void Promise.all([getExplorePosts(), getPostAuthors()]).then(([items, userList]) => {
      if (active) {
        setPosts(createdPost ? [createdPost, ...items.filter((post) => post.id !== createdPost.id)] : items);
        setAuthors(userList);
      }
    });
    return () => { active = false; };
  }, [createdPost]);

  const [activeTab, setActiveTab] = useState<PostTab>(createdPost ? "all" : "popular");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<PostCategory | "all">("all");

  const filteredPosts = useMemo(() => {
    let result = posts.filter(
      (post) =>
        post.visibility === "public" ||
        post.authorId === currentUserId
    );

    // 탭별 필터링
    switch (activeTab) {
      case "popular":
        result = result.filter(
          (post) => post.visibility === "public"
        );
        result.sort(
          (a, b) =>
            (b.likeCount ?? 0) - (a.likeCount ?? 0) ||
            (b.viewCount ?? 0) - (a.viewCount ?? 0)
        );
        break;

      case "following":
        result = result.filter(
          (post) =>
            followingUserIds.includes(post.authorId) &&
            post.visibility === "public"
        );
        break;

      case "liked":
        result = result.filter((post) => post.isLiked);
        break;

      case "all":
      default:
        result.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        );
        break;
    }

    // 카테고리 필터
    if (selectedCategory !== "all") {
      result = result.filter(
        (post) => post.category === selectedCategory
      );
    }

    // 검색어 필터
    const keyword = searchQuery.trim().toLowerCase();

    if (keyword) {
      result = result.filter((post) => {
        const author = authors.find(
          (user) => user.id === post.authorId
        );

        const searchableText = [
          post.title,
          post.content,
          ...(post.contentBlocks ?? []).flatMap((block) =>
            block.type === "text" ? [block.text] :
            block.type === "link" ? [block.label, block.url] :
            block.type === "video" ? [block.url] : []
          ),
          author?.name ?? "",
          author?.department ?? "",
          ...(post.tags ?? []),
        ]
          .join(" ")
          .toLowerCase();

        return searchableText.includes(keyword);
      });
    }

    return result;
  }, [
    posts,
    activeTab,
    searchQuery,
    selectedCategory,
    currentUserId,
    authors,
  ]);

  // 좋아요 토글
  const handleLike = (postId: number) => {
    void likePost(postId);
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id !== postId) return post;

        const nextLiked = post.isLiked !== true;

        return {
          ...post,
          isLiked: nextLiked,
          likeCount: post.likeCount === null ? null : Math.max(0, post.likeCount + (nextLiked ? 1 : -1)),
        };
      })
    );
  };

  async function openPost(postId: number) {
    try {
      const post = await getPost(postId);
      if (post) setDetailPost(post);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "게시글을 불러오지 못했어요.");
    }
  }

  const tabs: { value: PostTab; label: string }[] = [
    { value: "all", label: "전체 게시글" },
    { value: "popular", label: "인기 게시글" },
    { value: "following", label: "팔로잉" },
    { value: "liked", label: "좋아요" },
  ];

  return (
    <section className="post-explore">
      <div className="post-explore-header">
        <div>
          <span className="section-eyebrow">EXPLORE POSTS</span>
          <h2>게시글 탐색</h2>
          <p>
            다양한 학생들의 대학생활과 활동을 살펴보세요.
          </p>
        </div>
        <button
          type="button"
          className="post-write-open-button"
          onClick={() => navigate("/mini-home/posts/write")}
        >
          <PenLine size={17} aria-hidden="true" />
          게시글 작성
        </button>
      </div>

      {rewardNotice && <p className="post-reward-notice" role="status">{rewardNotice}</p>}

      <div className="post-explore-tabs">
        {tabs.map((tab) => (
          <button
            type="button"
            key={tab.value}
            className={activeTab === tab.value ? "active" : ""}
            onClick={() => setActiveTab(tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <PostFilter
        searchQuery={searchQuery}
        selectedCategory={selectedCategory}
        onSearchChange={setSearchQuery}
        onCategoryChange={setSelectedCategory}
      />

      <div className="post-explore-result">
        <span>
          검색 결과 <strong>{filteredPosts.length}</strong>개
        </span>
      </div>

      {filteredPosts.length > 0 ? (
        <div className="post-explore-list">
          {filteredPosts.map((post) => {
            const author = authors.find(
              (user) => user.id === post.authorId
            );

            return (
              <PostCard
                key={post.id}
                post={post}
                authorName={author?.name ?? "알 수 없는 사용자"}
                authorDepartment={author?.department ?? ""}
                onLike={handleLike}
                onClick={openPost}
              />
            );
          })}
        </div>
      ) : (
        <div className="post-explore-empty">
          <span>📝</span>
          <h3>게시글이 없습니다.</h3>
          <p>
            다른 검색어나 카테고리를 선택해 보세요.
          </p>
        </div>
      )}
      {detailPost && <div className="post-detail-backdrop" role="presentation" onClick={() => setDetailPost(null)}>
        <section className="post-detail-dialog" role="dialog" aria-modal="true" aria-label="게시글 상세" onClick={(event) => event.stopPropagation()}>
          <button type="button" className="post-detail-close" onClick={() => setDetailPost(null)}>닫기</button>
          <PostCard post={detailPost} authorName={authors.find((user) => user.id === detailPost.authorId)?.name ?? "알 수 없는 사용자"}
            authorDepartment={authors.find((user) => user.id === detailPost.authorId)?.department ?? ""} />
        </section>
      </div>}
    </section>
  );
}
