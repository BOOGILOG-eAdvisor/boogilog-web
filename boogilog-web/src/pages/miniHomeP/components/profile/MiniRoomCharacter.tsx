import type { CharacterPreferences, CharacterPreset } from "../../../../api/characterPreferences";
import "./MiniRoomCharacter.css";

const characterAssets: Record<CharacterPreset, string | null> = {
  campus: null,
  creative: null,
  stage: null,
};
const presetNames: Record<CharacterPreset, string> = { campus: "캠퍼스", creative: "크리에이티브", stage: "스테이지" };
const accessoryNames: Record<CharacterPreferences["accessory"], string> = { none: "소품 없음", book: "책", flower: "꽃 핀", headphones: "헤드폰" };

export default function MiniRoomCharacter({ preferences }: { preferences: CharacterPreferences }) {
  const asset = characterAssets[preferences.preset];
  return (
    <div className={`mini-room-character palette-${preferences.palette}`} aria-label={`${presetNames[preferences.preset]} 캐릭터, ${accessoryNames[preferences.accessory]}`}>
      {asset
        ? <img src={asset} alt="" draggable={false} />
        : <div className="mini-room-character-art-pending"><span>CHARACTER ART</span><strong>{presetNames[preferences.preset]} 프리셋</strong><small>캐릭터 원화 준비 중</small></div>}
      {preferences.accessory !== "none" && <span className="mini-room-character-accessory">{accessoryNames[preferences.accessory]}</span>}
    </div>
  );
}
