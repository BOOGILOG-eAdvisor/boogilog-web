
interface RoomSectionProps {
  isOwner: boolean;
}

export default function RoomSection({ isOwner }: RoomSectionProps) {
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

      <div className="room-canvas">
        <div className="room-placeholder">
          <span className="room-placeholder-icon">⌂</span>
          <h3>My Personal Room</h3>
          <p>나만의 공간을 준비하고 있습니다.</p>
          <span className="room-placeholder-label">
            2D ISOMETRIC ROOM
          </span>
        </div>
      </div>
    </section>
  );
}
