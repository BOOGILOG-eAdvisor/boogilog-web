
import { useEffect, useMemo, useState } from "react";
import { PenLine } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

import type {
  MiniHomePost,
  PostCategory,
} from "../../types/post";

import PostCard from "./PostCard";
import PostFilter from "./PostFilter";
import PostWrite from "./PostWrite";

import { mockPosts } from "../../data/mockPosts";
import { mockUsers } from "../../data/mockUsers";

type PostTab = "all" | "popular" | "following" | "liked";

interface PostExploreProps {
  currentUserId: string;
}

const followingUserIds = [
  "user-002",
  "user-003",
  "user-004",
];

export default function PostExplore({
  currentUserId,
}: PostExploreProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [posts, setPosts] = useState<MiniHomePost[]>(mockPosts);

  const [activeTab, setActiveTab] = useState<PostTab>("popular");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<PostCategory | "all">("all");

  const createdPost = (location.state as { newPost?: MiniHomePost } | null)
    ?.newPost;

  useEffect(() => {
    if (!createdPost) return;
    setPosts((prevPosts) => [
      createdPost,
      ...prevPosts.filter((post) => post.id !== createdPost.id),
    ]);
    setActiveTab("all");
  }, [createdPost]);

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
            b.likeCount - a.likeCount ||
            b.viewCount - a.viewCount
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
        const author = mockUsers.find(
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
  ]);

  // 좋아요 토글
  const handleLike = (postId: string) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id !== postId) return post;

        const nextLiked = !post.isLiked;

        return {
          ...post,
          isLiked: nextLiked,
          likeCount: Math.max(
            0,
            post.likeCount + (nextLiked ? 1 : -1)
          ),
        };
      })
    );
  };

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
            const author = mockUsers.find(
              (user) => user.id === post.authorId
            );

            return (
              <PostCard
                key={post.id}
                post={post}
                authorName={author?.name ?? "알 수 없는 사용자"}
                authorDepartment={author?.department ?? ""}
                onLike={handleLike}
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
    </section>
  );
}
