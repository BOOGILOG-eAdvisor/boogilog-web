import { useRef, useState } from "react";
import type { ChangeEvent } from "react";
import type { PostContentBlock } from "../../types/post";

interface PostContentEditorProps {
  blocks: PostContentBlock[];
  onChange: (blocks: PostContentBlock[]) => void;
}

const makeId = () =>
  globalThis.crypto?.randomUUID?.() ?? `block-${Date.now()}-${Math.random()}`;

const newTextBlock = (): PostContentBlock => ({
  id: makeId(),
  type: "text",
  text: "",
  fontFamily: "sans",
  fontSize: "medium",
  align: "left",
});

const readFileAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("이미지를 읽지 못했습니다."));
    reader.readAsDataURL(file);
  });

export default function PostContentEditor({
  blocks,
  onChange,
}: PostContentEditorProps) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState("");

  const updateBlock = (index: number, updated: PostContentBlock) => {
    onChange(blocks.map((block, blockIndex) => blockIndex === index ? updated : block));
  };

  const addBlock = (block: PostContentBlock) => onChange([...blocks, block]);

  const moveBlock = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= blocks.length) return;
    const next = [...blocks];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    onChange(next);
  };

  const handleImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    const acceptedFiles = files.filter((file) =>
      file.type.startsWith("image/") && file.size <= 8 * 1024 * 1024
    );
    setUploadError(
      acceptedFiles.length < files.length
        ? "이미지 파일만 첨부할 수 있으며, 한 장당 8MB 이하여야 합니다."
        : ""
    );
    try {
      const imageBlocks = await Promise.all(acceptedFiles.map(async (file) => ({
        id: makeId(),
        type: "image" as const,
        src: await readFileAsDataUrl(file),
        alt: file.name,
      })));
      onChange([...blocks, ...imageBlocks]);
    } catch {
      setUploadError("이미지를 불러오지 못했습니다. 다른 파일을 선택해 주세요.");
    } finally {
      event.target.value = "";
    }
  };

  return (
    <div className="post-content-editor">
      <div className="post-editor-toolbar" aria-label="본문 요소 추가">
        <button type="button" onClick={() => addBlock(newTextBlock())}>＋ 문단</button>
        <button type="button" onClick={() => imageInputRef.current?.click()}>＋ 이미지</button>
        <button
          type="button"
          onClick={() => addBlock({ id: makeId(), type: "video", url: "" })}
        >
          ＋ 동영상
        </button>
        <button
          type="button"
          onClick={() => addBlock({ id: makeId(), type: "link", label: "", url: "" })}
        >
          ＋ 링크
        </button>
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(event) => void handleImageChange(event)}
        />
      </div>
      {uploadError && <p className="post-editor-error" role="alert">{uploadError}</p>}

      <div className="post-editor-blocks">
        {blocks.map((block, index) => (
          <section className="post-editor-block" key={block.id}>
            <div className="post-editor-block-tools">
              <span>{block.type === "text" ? "문단" : block.type === "image" ? "이미지" : block.type === "video" ? "동영상" : "링크"}</span>
              <button type="button" onClick={() => moveBlock(index, -1)} disabled={index === 0} aria-label="위로 이동">↑</button>
              <button type="button" onClick={() => moveBlock(index, 1)} disabled={index === blocks.length - 1} aria-label="아래로 이동">↓</button>
              <button
                type="button"
                onClick={() => onChange(blocks.filter((_, blockIndex) => blockIndex !== index))}
                aria-label="본문 요소 삭제"
              >
                삭제
              </button>
            </div>

            {block.type === "text" && (
              <>
                <div className="post-editor-text-options">
                  <label>
                    글꼴
                    <select
                      value={block.fontFamily}
                      onChange={(event) => updateBlock(index, { ...block, fontFamily: event.target.value as typeof block.fontFamily })}
                    >
                      <option value="sans">고딕</option>
                      <option value="serif">명조</option>
                      <option value="mono">고정폭</option>
                    </select>
                  </label>
                  <label>
                    크기
                    <select
                      value={block.fontSize}
                      onChange={(event) => updateBlock(index, { ...block, fontSize: event.target.value as typeof block.fontSize })}
                    >
                      <option value="small">작게</option>
                      <option value="medium">보통</option>
                      <option value="large">크게</option>
                    </select>
                  </label>
                  <label>
                    정렬
                    <select
                      value={block.align}
                      onChange={(event) => updateBlock(index, { ...block, align: event.target.value as typeof block.align })}
                    >
                      <option value="left">왼쪽</option>
                      <option value="center">가운데</option>
                      <option value="right">오른쪽</option>
                    </select>
                  </label>
                </div>
                <textarea
                  aria-label={`본문 문단 ${index + 1}`}
                  className={`post-editor-paragraph font-${block.fontFamily} size-${block.fontSize}`}
                  style={{ textAlign: block.align }}
                  value={block.text}
                  onChange={(event) => updateBlock(index, { ...block, text: event.target.value })}
                  placeholder="이곳에 내용을 입력하세요. 줄을 바꾸면 문단 안에서 줄이 나뉩니다."
                  rows={5}
                />
              </>
            )}

            {block.type === "image" && (
              <>
                <img className="post-editor-image" src={block.src} alt={block.alt} />
                <input
                  aria-label="이미지 설명"
                  value={block.alt}
                  onChange={(event) => updateBlock(index, { ...block, alt: event.target.value })}
                  placeholder="이미지 설명"
                />
              </>
            )}

            {block.type === "video" && (
              <>
                <input
                  aria-label="동영상 주소"
                  type="url"
                  value={block.url}
                  onChange={(event) => updateBlock(index, { ...block, url: event.target.value })}
                  placeholder="YouTube 또는 동영상 파일 URL을 입력하세요."
                />
                <p className="post-form-help">YouTube 공유 주소 또는 MP4/WebM 주소를 넣으면 글 안에 표시됩니다.</p>
              </>
            )}

            {block.type === "link" && (
              <div className="post-editor-link-fields">
                <input
                  aria-label="링크 표시 문구"
                  value={block.label}
                  onChange={(event) => updateBlock(index, { ...block, label: event.target.value })}
                  placeholder="링크에 표시할 문구"
                />
                <input
                  aria-label="링크 주소"
                  type="url"
                  value={block.url}
                  onChange={(event) => updateBlock(index, { ...block, url: event.target.value })}
                  placeholder="https://example.com"
                />
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
