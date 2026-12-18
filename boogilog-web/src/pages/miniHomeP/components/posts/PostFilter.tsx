
import type { PostCategory } from "../../types/post";
import { postCategories } from "../../types/post";

interface PostFilterProps {
  searchQuery: string;
  selectedCategory: PostCategory | "all";
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: PostCategory | "all") => void;
}

export default function PostFilter({
  searchQuery,
  selectedCategory,
  onSearchChange,
  onCategoryChange,
}: PostFilterProps) {
  return (
    <section className="post-filter">
      <div className="post-search">
        <span>⌕</span>
        <input
          type="text"
          placeholder="게시글 제목, 내용, 작성자, 태그 검색"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="검색어 지우기"
          >
            ×
          </button>
        )}
      </div>

      <div className="post-category-filter">
        <button
          type="button"
          className={selectedCategory === "all" ? "selected" : ""}
          onClick={() => onCategoryChange("all")}
        >
          전체
        </button>

        {postCategories.map((category) => (
          <button
            type="button"
            key={category.value}
            className={
              selectedCategory === category.value ? "selected" : ""
            }
            onClick={() => onCategoryChange(category.value)}
          >
            {category.label}
          </button>
        ))}
      </div>
    </section>
  );
}
