import { IMAGE_LINE, imageSrc } from "./postImages";
import { isRich, toDisplay } from "./richHtml";

/** 글 본문. 사진 줄은 사진으로, 나머지는 글로 */
export default function PostBody({ text, style }: { text?: string | null; style?: React.CSSProperties }) {
  if (isRich(text)) return <div className="v2-rich" style={style} dangerouslySetInnerHTML={{ __html: toDisplay(String(text)) }} />;
  const parts: { img?: string; alt?: string; text?: string }[] = [];
  for (const line of String(text ?? "").split("\n")) {
    const m = IMAGE_LINE.exec(line.trim());
    if (m) parts.push({ img: m[2], alt: m[1] });
    else if (parts.length && parts[parts.length - 1].text !== undefined) parts[parts.length - 1].text += "\n" + line;
    else parts.push({ text: line });
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      {parts.map((p, i) => p.img
        ? <img key={i} src={imageSrc(p.img)} alt={p.alt || "사진"} loading="lazy" style={{ maxWidth: "100%", borderRadius: "10px", border: "1px solid #E5E9F0" }} />
        : p.text?.trim() ? <p key={i} style={{ margin: 0, whiteSpace: "pre-line", ...style }}>{p.text.trim()}</p> : null)}
    </div>
  );
}

