import { useState } from "react";
import { defaultCharacterPreferences, readCharacterPreferences, writeCharacterPreferences, type CharacterAccessory, type CharacterPalette, type CharacterPreset, type CharacterPreferences } from "../../../../api/characterPreferences";
import type { MiniHomeObjectView, MiniHomePostSummary, MiniHomeProfile, MiniHomeRoomTheme } from "../../types/miniHome";
import MiniRoomView from "./MiniRoomView";
import type { RoomPosition } from "./roomCoordinates";

interface RoomSectionProps {
  isOwner: boolean;
  userId?: number;
  canEdit?: boolean;
  objects?: MiniHomeObjectView[];
  profile?: MiniHomeProfile;
  posts?: MiniHomePostSummary[];
  theme?: MiniHomeRoomTheme;
  onObjectClick?: (postId: number) => void;
  onPositionChange?: (objectId: number, position: RoomPosition) => Promise<RoomPosition>;
  onError?: (message: string) => void;
}

const symbols: Record<string, string> = { LAPTOP: "▣", TROPHY: "✦", SKETCHBOOK: "▤", EVENT_POSTER: "▧", ACTIVITY_BADGE: "◈", PROJECT_BOARD: "▤" };

export default function RoomSection({ isOwner, userId, canEdit = true, objects = [], profile, posts = [], theme, onObjectClick, onPositionChange, onError }: RoomSectionProps) {
  const [editing, setEditing] = useState(false);
  const [character, setCharacter] = useState<CharacterPreferences>(() => userId === undefined ? { ...defaultCharacterPreferences } : readCharacterPreferences(userId));

  function updateCharacter(next: CharacterPreferences) {
    if (userId === undefined) return;
    try {
      writeCharacterPreferences(userId, next);
      setCharacter(next);
    } catch (error) {
      onError?.(error instanceof Error ? error.message : "캐릭터 설정을 이 기기에 저장하지 못했습니다.");
    }
  }
  return (
    <section className="room-section">
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">MY SPACE</span>
          <h2>My Room</h2>
        </div>
        {isOwner && canEdit && <button type="button" className="outline-button" aria-pressed={editing} onClick={() => setEditing((value) => !value)}>
          {editing ? "꾸미기 완료" : "방 꾸미기"}
        </button>}
      </div>
      {editing && <p className="room-edit-hint" role="status">오브젝트를 드래그하거나 아래 목록에서 화살표 키로 이동하세요.</p>}
      <div className={`mini-room-experience${profile ? " has-info-panel" : ""}`}>
        <div className="mini-room-primary-view">
          <MiniRoomView theme={theme} objects={objects} character={userId === undefined ? undefined : character} isOwner={isOwner} editing={editing} onObjectClick={onObjectClick} onPositionChange={onPositionChange} onError={onError} />
        </div>
        {profile && <aside className="mini-room-info-panel" aria-label="미니홈 방 정보">
          <div className="room-info-heading"><span>ROOM NOTES</span><strong>이 공간의 기록</strong></div>
          <section className="room-info-block">
            <span className="room-info-label">선택 트랙</span>
            {profile.tracks.length ? <div className="room-info-tags">{profile.tracks.map((track) => <span key={track}>{track}</span>)}</div> : <p>선택 트랙 정보가 없습니다.</p>}
          </section>
          <section className="room-info-block">
            <span className="room-info-label">관심 진로</span>
            <strong className="room-info-career">{profile.desiredCareer || "등록된 관심 진로가 없습니다."}</strong>
          </section>
          <section className="room-info-block">
            <span className="room-info-label">대표 활동</span>
            {posts.length ? <ul className="room-info-activities">{posts.slice(0, 3).map((post) => <li key={post.id}><span>{post.category}</span><strong>{post.title}</strong></li>)}</ul> : <p>아직 등록된 활동이 없습니다.</p>}
          </section>
          <section className="room-info-block room-info-inventory">
            <span className="room-info-label">받은 오브젝트 <b>{objects.length}</b></span>
            {objects.length ? <ul>{objects.map((object) => <li key={object.id}><span aria-hidden="true">{symbols[object.type ?? ""] || "◇"}</span><div><strong>{object.typeLabel || `오브젝트 ${object.id}`}</strong>{object.postTitle && <small>{object.postTitle}</small>}</div></li>)}</ul> : <p>아직 받은 오브젝트가 없습니다.</p>}
          </section>
          {isOwner && userId !== undefined && <section className="room-info-block room-character-settings">
            <span className="room-info-label">캐릭터 꾸미기</span>
            <label><span>프리셋</span><select value={character.preset} onChange={(event) => updateCharacter({ ...character, preset: event.target.value as CharacterPreset })}>
              <option value="campus">캠퍼스</option><option value="creative">크리에이티브</option><option value="stage">스테이지</option>
            </select></label>
            <div className="room-character-colors"><span>포인트 색</span><div>
              {(["sage", "rose", "blue"] as const satisfies readonly CharacterPalette[]).map((palette) => <button key={palette} type="button" className={`character-color color-${palette}`} aria-label={`${palette} 색`} aria-pressed={character.palette === palette} onClick={() => updateCharacter({ ...character, palette })} />)}
            </div></div>
            <label><span>소품</span><select value={character.accessory} onChange={(event) => updateCharacter({ ...character, accessory: event.target.value as CharacterAccessory })}>
              <option value="none">소품 없음</option><option value="book">책</option><option value="flower">꽃 핀</option><option value="headphones">헤드폰</option>
            </select></label>
            <small className="room-character-storage-note">캐릭터 선택은 이 브라우저에 저장됩니다.</small>
          </section>}
        </aside>}
      </div>
    </section>
  );
}
