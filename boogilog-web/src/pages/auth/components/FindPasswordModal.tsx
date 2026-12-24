import { Mail } from "lucide-react";
import AuthHelpModal, { HelpNoticeForm } from "./AuthHelpModal";

export default function FindPasswordModal({ onClose }: { onClose: () => void }) {
  return (
    <AuthHelpModal title="비밀번호 찾기" description="계정 아이디 또는 이메일을 입력하면 재설정 절차를 안내해 드립니다." onClose={onClose}>
      <HelpNoticeForm buttonLabel="재설정 절차 확인">
        <label className="auth-field-label" htmlFor="find-password-email">아이디 또는 이메일</label>
        <div className="auth-input-wrap"><Mail size={18} aria-hidden="true" /><input id="find-password-email" autoComplete="username" placeholder="아이디 또는 이메일을 입력하세요" required /></div>
      </HelpNoticeForm>
    </AuthHelpModal>
  );
}
