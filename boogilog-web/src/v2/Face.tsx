import { useUserPhoto } from "./userFace";
import { charSrc } from "./ui";

/** 동그란 프로필: 올린 사진이 있으면 사진, 없으면 캐릭터 얼굴 */
export default function Face({ userId, avatarKey, char, size = 44, big = false }: { userId?: number | null; avatarKey?: string | null; char?: string; size?: number; big?: boolean }) {
  const photo = useUserPhoto(userId);
  const src = char || charSrc(avatarKey);
  if (big) {
    return photo
      ? <img src={photo} alt="프로필 사진" style={{ width: 160, height: 160, borderRadius: 80, objectFit: "cover", border: "4px solid #FFFFFF", boxShadow: "0 4px 14px rgba(0,16,52,.15)" }} />
      : <img src={src} alt="캐릭터" style={{ width: 108, height: 206, objectFit: "contain" }} />;
  }
  return (
    <span style={{ width: size, height: size, borderRadius: size / 2, background: "#EEF3FB", overflow: "hidden", display: "flex", justifyContent: "center", flexShrink: 0 }}>
      {photo
        ? <img src={photo} alt="" style={{ width: size, height: size, objectFit: "cover" }} />
        : <img src={src} alt="" style={{ width: size * 0.77, height: size * 1.5, objectFit: "cover", objectPosition: "top" }} />}
    </span>
  );
}
