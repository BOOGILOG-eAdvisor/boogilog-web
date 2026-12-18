
import { useRef, useState } from "react";
import type {
  MiniHomePost,
  PostCategory,
  PostVisibility,
} from "../../types/post";
import { postCategories } from "../../types/post";

interface PostWriteProps {
  onSubmit: (post: MiniHomePost) => void;
  onCancel?: () => void;
  authorId: string;
}

const decorationItems = [
  { id: "desk-computer", name: "컴퓨터 책상", category: "project", type: "furniture" },
  { id: "certificate-frame", name: "자격증 액자", category: "certificate", type: "furniture" },
  { id: "art-easel", name: "이젤", category: "creation", type: "furniture" },
  { id: "trophy", name: "트로피", category: "award", type: "icon" },
  { id: "circuit-board", name: "회로 보드", category: "project", type: "furniture" },
  { id: "book-stack", name: "책 더미", category: "study", type: "furniture" },
  { id: "club-banner", name: "동아리 깃발", category: "club", type: "icon" },
  { id: "research-paper", name: "연구 자료", category: "research", type: "furniture" },
] as const;

export default function PostWrite({
  onSubmit,
  onCancel,
  authorId,
}: PostWriteProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [category, setCategory] = useState<PostCategory>("study");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [visibility, setVisibility] = useState<PostVisibility>("public");
  const [decorationId, setDecorationId] = useState<string>("");

  const filteredDecorations = decorationItems.filter(
    (item) => item.category === category
  );

  const handleImageChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(event.target.files ?? []);

    const remainingSlots = Math.max(5 - images.length, 0);
    const selectedFiles = files.slice(0, remainingSlots);

    const newImages = selectedFiles.map((file) =>
      URL.createObjectURL(file)
    );

    setImages((prev) => [...prev, ...newImages]);

    event.target.value = "";
  };

  const handleImageRemove = (index: number) => {
    URL.revokeObjectURL(images[index]);

    setImages((prev) =>
      prev.filter((_, imageIndex) => imageIndex !== index)
    );
  };

  const handleCategoryChange = (value: PostCategory) => {
    setCategory(value);
    setDecorationId("");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!title.trim() || !content.trim()) {
      return;
    }

    const selectedDecoration = decorationItems.find(
      (item) => item.id === decorationId
    );

    const now = new Date().toISOString();

    const newPost: MiniHomePost = {
      id: `post-${Date.now()}`,
      authorId,
      title: title.trim(),
      content: content.trim(),
      category,
      tags: tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      images,
      createdAt: now,
      updatedAt: now,
      likeCount: 0,
      commentCount: 0,
      viewCount: 0,
      isLiked: false,
      isPinned: false,
      visibility,
      decoration: selectedDecoration
        ? {
            itemId: selectedDecoration.id,
            itemType: selectedDecoration.type,
          }
        : null,
    };

    onSubmit(newPost);
  };

  return (
    <section className="post-write">
      <div className="post-write-header">
        <div>
          <span className="section-eyebrow">CREATE POST</span>
          <h2>게시글 작성</h2>
          <p>나의 대학생활과 경험을 기록해 보세요.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* 카테고리 */}
        <div className="post-form-group">
          <label>게시글 종류 <span>*</span></label>

          <div className="post-category-select">
            {postCategories.map((item) => (
              <button
                type="button"
                key={item.value}
                className={
                  category === item.value ? "selected" : ""
                }
                onClick={() => handleCategoryChange(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* 제목 */}
        <div className="post-form-group">
          <label htmlFor="post-title">
            제목 <span>*</span>
          </label>

          <input
            id="post-title"
            type="text"
            placeholder="게시글 제목을 입력하세요."
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={100}
            required
          />

          <span className="post-input-count">
            {title.length}/100
          </span>
        </div>

        {/* 내용 */}
        <div className="post-form-group">
          <label htmlFor="post-content">
            내용 <span>*</span>
          </label>

          <textarea
            id="post-content"
            placeholder="나의 경험과 활동을 자유롭게 기록해 보세요."
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={8}
            maxLength={5000}
            required
          />

          <span className="post-input-count">
            {content.length}/5000
          </span>
        </div>

        {/* 태그 */}
        <div className="post-form-group">
          <label htmlFor="post-tags">태그</label>

          <input
            id="post-tags"
            type="text"
            placeholder="예: 게임개발, 디자인, 팀프로젝트 (쉼표로 구분)"
            value={tags}
            onChange={(event) => setTags(event.target.value)}
          />

          <span className="post-form-help">
            게시글을 검색할 때 활용할 수 있는 키워드입니다.
          </span>
        </div>

        {/* 이미지 */}
        <div className="post-form-group">
          <label>이미지 첨부</label>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={handleImageChange}
          />

          <button
            type="button"
            className="post-image-add"
            onClick={() => fileInputRef.current?.click()}
            disabled={images.length >= 5}
          >
            <span>＋</span>
            이미지 추가 ({images.length}/5)
          </button>

          {images.length > 0 && (
            <div className="post-write-image-list">
              {images.map((image, index) => (
                <div key={image} className="post-write-image">
                  <img src={image} alt={`첨부 이미지 ${index + 1}`} />

                  <button
                    type="button"
                    onClick={() => handleImageRemove(index)}
                    aria-label="이미지 삭제"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 장식 아이템 */}
        <div className="post-form-group">
          <label>미니홈피 장식 아이템</label>

          <p className="post-form-help">
            게시글과 연결할 아이템을 선택하면 미니홈피에 활용할 수 있습니다.
          </p>

          <div className="post-decoration-select">
            <button
              type="button"
              className={!decorationId ? "selected" : ""}
              onClick={() => setDecorationId("")}
            >
              아이템 선택 안 함
            </button>

            {filteredDecorations.map((item) => (
              <button
                type="button"
                key={item.id}
                className={
                  decorationId === item.id ? "selected" : ""
                }
                onClick={() => setDecorationId(item.id)}
              >
                {item.name}
              </button>
            ))}
          </div>

          {filteredDecorations.length === 0 && (
            <p className="post-form-help">
              이 카테고리에 연결된 아이템이 아직 없습니다.
            </p>
          )}
        </div>

        {/* 공개 범위 */}
        <div className="post-form-group">
          <label>공개 범위</label>

          <div className="post-visibility-select">
            <label>
              <input
                type="radio"
                name="visibility"
                value="public"
                checked={visibility === "public"}
                onChange={() => setVisibility("public")}
              />
              <span>전체 공개</span>
            </label>

            <label>
              <input
                type="radio"
                name="visibility"
                value="private"
                checked={visibility === "private"}
                onChange={() => setVisibility("private")}
              />
              <span>비공개</span>
            </label>
          </div>
        </div>

        {/* 버튼 */}
        <div className="post-write-actions">
          {onCancel && (
            <button
              type="button"
              className="post-cancel-button"
              onClick={onCancel}
            >
              취소
            </button>
          )}

          <button
            type="submit"
            className="post-submit-button"
            disabled={!title.trim() || !content.trim()}
          >
            게시글 등록
          </button>
        </div>
      </form>
    </section>
  );
}
