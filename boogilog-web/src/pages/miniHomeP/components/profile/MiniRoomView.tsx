import type { MiniHomeObjectView, MiniHomeRoomTheme } from "../../types/miniHome";
import "./MiniRoomView.css";

const objectSymbols: Record<string, string> = {
  LAPTOP: "💻",
  TROPHY: "🏆",
  EVENT_POSTER: "🎭",
  SKETCHBOOK: "🎨",
  PROJECT_BOARD: "📋",
};

interface MiniRoomViewProps {
  theme?: MiniHomeRoomTheme;
  objects: MiniHomeObjectView[];
  compact?: boolean;
  onObjectClick?: (postId: number) => void;
}

export default function MiniRoomView({ theme = "cozy", objects, compact = false, onObjectClick }: MiniRoomViewProps) {
  return (
    <div className={`mini-room-stage theme-${theme}${compact ? " is-compact" : ""}`}>
      <div className="mini-room-back-wall" />
      <div className="mini-room-side-wall" />
      <div className="mini-room-floor" />
      <div className="mini-room-window" aria-hidden="true"><span /><span /><span /><span /></div>
      <div className="mini-room-rug" />
      <div className="mini-room-desk" aria-hidden="true"><i /><b /></div>
      <div className="mini-room-shelf" aria-hidden="true"><i /><i /><i /></div>
      <div className="mini-room-plant" aria-hidden="true"><i /><i /><b /></div>
      <span className="mini-room-lamp" aria-hidden="true" />
      <div className="mini-room-items" aria-label="방 오브젝트">
        {objects.slice(0, 6).map((object, index) => {
          const symbol = objectSymbols[object.type ?? ""] ?? "📦";
          const label = object.typeLabel || object.postTitle || `오브젝트 ${object.id}`;
          const content = <><span aria-hidden="true">{symbol}</span><span className="mini-room-item-label">{label}</span></>;
          return object.postId !== null && object.postId !== undefined && onObjectClick
            ? <button key={object.id} type="button" className={`mini-room-item item-${index + 1}`} aria-label={`${label} — ${object.postTitle || `게시글 ${object.postId}`} 열기`} onClick={() => onObjectClick(object.postId!)}>{content}</button>
            : <span key={object.id} className={`mini-room-item item-${index + 1}`} title={label}>{content}</span>;
        })}
      </div>
    </div>
  );
}
