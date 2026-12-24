
import { useState } from "react";
import type {
  PostContentBlock,
  PostCategory,
  PostVisibility,
  MiniHomePostDraft,
} from "../../types/post";
import { postCategories, postTagOptions } from "../../types/post";
import PostContentEditor from "./PostContentEditor";

interface PostWriteProps {
  onSubmit: (post: MiniHomePostDraft) => void | Promise<void>;
  onCancel?: () => void;
  authorId: number;
}

const decorationItems = [
  { id: 1, name: "컴퓨터 책상", category: "project", type: "furniture" },
  { id: 2, name: "자격증 액자", category: "certificate", type: "furniture" },
  { id: 3, name: "이젤", category: "project", type: "furniture" },
  { id: 4, name: "트로피", category: "contest", type: "icon" },
  { id: 5, name: "회로 보드", category: "project", type: "furniture" },
  { id: 6, name: "책 더미", category: "class", type: "furniture" },
  { id: 7, name: "동아리 깃발", category: "extracurricular", type: "icon" },
  { id: 8, name: "연구 자료", category: "class", type: "furniture" },
] as const;

export default function PostWrite({
  onSubmit,
  onCancel,
  authorId,
}: PostWriteProps) {
  const [category, setCategory] = useState<PostCategory>("class");
  const [title, setTitle] = useState("");
  const [contentBlocks, setContentBlocks] = useState<PostContentBlock[]>([
    {
      id: 0,
      type: "text",
      text: "",
      fontFamily: "sans",
      fontSize: "medium",
      align: "left",
    },
  ]);
  const [tags, setTags] = useState("");
  const [visibility, setVisibility] = useState<PostVisibility>("public");
  const [decorationId, setDecorationId] = useState<number | null>(null);
  const [achieved, setAchieved] = useState(false);
  const [myRole, setMyRole] = useState("");
  const [resultUrl, setResultUrl] = useState("");
  const [learned, setLearned] = useState("");
  const [kind, setKind] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const filteredDecorations = decorationItems.filter(
    (item) => item.category === category
  );

  const handleCategoryChange = (value: PostCategory) => {
    setCategory(value);
    setDecorationId(null);
  };

  const toggleTagOption = (tag: string) => {
    const selected = tags.split(",").map((item) => item.trim()).filter(Boolean);
    setTags((selected.includes(tag)
      ? selected.filter((item) => item !== tag)
      : [...selected, tag]).join(", "));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const content = contentBlocks
      .filter((block) => block.type === "text" || block.type === "link")
      .map((block) => block.type === "text" ? block.text : block.label)
      .join("\n")
      .trim();
    const hasBody = contentBlocks.some((block) =>
      block.type === "image" ||
      (block.type === "video" && block.url.trim()) ||
      (block.type === "link" && (block.label.trim() || block.url.trim()))
    );

    if (!title.trim() || (!content && !hasBody)) {
      return;
    }

    const selectedDecoration = decorationItems.find(
      (item) => item.id === decorationId
    );

    const newPost: MiniHomePostDraft = {
      authorId,
      title: title.trim(),
      content,
      contentBlocks,
      category,
      tags: tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      visibility,
      decoration: selectedDecoration ? { itemId: selectedDecoration.id, itemType: selectedDecoration.type } : null,
      achieved,
      myRole,
      resultUrl,
      learned,
      kind,
    };
    setSubmitting(true);
    setSubmitError("");
    try { await onSubmit(newPost); }
    catch (error) { setSubmitError(error instanceof Error ? error.message : "게시글을 등록하지 못했어요."); }
    finally { setSubmitting(false); }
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

        {/* 본문 편집기 */}
        <div className="post-form-group">
          <label>본문 <span>*</span></label>
          <p className="post-form-help">문단을 나누고 글꼴을 바꾸거나 이미지·동영상·링크를 원하는 순서로 배치할 수 있습니다.</p>
          <PostContentEditor blocks={contentBlocks} onChange={setContentBlocks} />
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

          <div className="post-category-select" aria-label="태그 선택지">
            {postTagOptions.map((tag) => {
              const selected = tags.split(",").map((item) => item.trim()).includes(tag);
              return <button type="button" key={tag} className={selected ? "selected" : ""} aria-pressed={selected} onClick={() => toggleTagOption(tag)}>{tag}</button>;
            })}
          </div>

          <span className="post-form-help">
            게시글을 검색할 때 활용할 수 있는 키워드입니다.
          </span>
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
              className={decorationId === null ? "selected" : ""}
              onClick={() => setDecorationId(null)}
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

        <div className="post-form-group">
          <label>추가 정보 <span>(선택)</span></label>
          <label><input type="checkbox" checked={achieved} onChange={(event) => setAchieved(event.target.checked)} /> 수상·합격</label>
          <label htmlFor="post-my-role">내 역할</label>
          <input id="post-my-role" value={myRole} onChange={(event) => setMyRole(event.target.value)} />
          <label htmlFor="post-result-url">결과 링크</label>
          <input id="post-result-url" type="url" value={resultUrl} onChange={(event) => setResultUrl(event.target.value)} />
          <label htmlFor="post-learned">배운 점</label>
          <textarea id="post-learned" value={learned} onChange={(event) => setLearned(event.target.value)} />
          <label htmlFor="post-kind">종류</label>
          <input id="post-kind" value={kind} onChange={(event) => setKind(event.target.value)} />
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

          {submitError && <p role="alert" className="post-form-help">{submitError}</p>}
          <button
            type="submit"
            className="post-submit-button"
            disabled={submitting || !title.trim() || !contentBlocks.some((block) =>
              (block.type === "text" && block.text.trim()) ||
              block.type === "image" ||
              (block.type === "video" && block.url.trim()) ||
              (block.type === "link" && (block.label.trim() || block.url.trim()))
            )}
          >
            {submitting ? "등록 중..." : "게시글 등록"}
          </button>
        </div>
      </form>
    </section>
  );
}
