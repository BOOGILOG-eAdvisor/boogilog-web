import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowLeft, Camera, LogOut, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import MiniHeader from "../../components/layouts/MiniHeader";
import { logout } from "../../api/authApi";
import { getProfilePreferences, saveProfilePreferences } from "../../api/profilePreferences";
import "./profileSettings.css";

export default function ProfileSettingsPage() {
  const navigate = useNavigate();
  const fileInput = useRef<HTMLInputElement>(null);
  const [preferences, setPreferences] = useState(getProfilePreferences);
  const [message, setMessage] = useState("");

  function selectImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { setMessage("이미지 파일을 선택해 주세요."); return; }
    if (file.size > 5 * 1024 * 1024) { setMessage("이미지는 5MB 이하로 선택해 주세요."); return; }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPreferences((current) => ({ ...current, profileImage: reader.result as string }));
        setMessage("");
      }
    };
    reader.onerror = () => setMessage("이미지를 읽지 못했어요.");
    reader.readAsDataURL(file);
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveProfilePreferences(preferences);
    navigate(-1);
  }

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="profile-settings-page">
      <MiniHeader />
      <main className="profile-settings-main">
        <Link to="/main" className="profile-settings-back"><ArrowLeft size={17} /> 메인으로</Link>
        <header className="profile-settings-heading">
          <span>ACCOUNT</span>
          <h1>개인 설정</h1>
          <p>프로필 사진과 화면에 표시할 이름을 설정할 수 있어요.</p>
        </header>
        <form className="profile-settings-card" onSubmit={save}>
          <section className="profile-settings-avatar-section" aria-label="프로필 사진 설정">
            <div className="profile-settings-avatar">
              {preferences.profileImage ? <img src={preferences.profileImage} alt="프로필 미리보기" /> : <UserRound size={38} aria-hidden="true" />}
            </div>
            <div>
              <strong>프로필 사진</strong>
              <p>JPG, PNG 등 이미지 파일을 사용할 수 있어요. 최대 5MB</p>
              <div className="profile-settings-photo-actions">
                <button type="button" onClick={() => fileInput.current?.click()}><Camera size={15} /> 사진 선택</button>
                {preferences.profileImage && <button type="button" className="profile-settings-clear" onClick={() => setPreferences((current) => ({ ...current, profileImage: null }))}>사진 제거</button>}
              </div>
              <input ref={fileInput} className="profile-settings-file" type="file" accept="image/*" onChange={selectImage} />
            </div>
          </section>
          <label className="profile-settings-field" htmlFor="profile-display-name">
            <span>이름</span>
            <input id="profile-display-name" value={preferences.displayName} maxLength={40} placeholder="표시할 이름을 입력하세요" onChange={(event) => setPreferences((current) => ({ ...current, displayName: event.target.value }))} />
            <small>입력하지 않으면 기본 프로필 이름을 사용합니다.</small>
          </label>
          {message && <p className="profile-settings-message" role="alert">{message}</p>}
          <div className="profile-settings-actions">
            <button type="button" className="profile-settings-cancel" onClick={() => navigate(-1)}>취소</button>
            <button type="submit" className="profile-settings-save">저장</button>
          </div>
        </form>
        <button type="button" className="profile-settings-logout" onClick={handleLogout}>
          <LogOut size={16} aria-hidden="true" /> 로그아웃
        </button>
      </main>
    </div>
  );
}
