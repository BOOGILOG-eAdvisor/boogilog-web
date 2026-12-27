
import type { MiniHomeObjectView, MiniHomeRoomTheme } from "../../types/miniHome";
import MiniRoomView from "./MiniRoomView";

interface RoomSectionProps {
  isOwner: boolean;
  objects?: MiniHomeObjectView[];
  theme?: MiniHomeRoomTheme;
  onObjectClick?: (postId: number) => void;
}

export default function RoomSection({ isOwner, objects = [], theme, onObjectClick }: RoomSectionProps) {
  return (
    <section className="room-section">
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">MY SPACE</span>
          <h2>My Room</h2>
        </div>

        {isOwner && (
          <button type="button" className="outline-button">
            ✎ 방 꾸미기
          </button>
        )}
      </div>

      <MiniRoomView theme={theme} objects={objects} onObjectClick={onObjectClick} />
    </section>
  );
}
