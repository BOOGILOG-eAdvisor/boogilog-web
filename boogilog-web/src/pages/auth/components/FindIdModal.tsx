import { Mail, UserRound } from "lucide-react";
import AuthHelpModal, { HelpNoticeForm } from "./AuthHelpModal";

export default function FindIdModal({ onClose }: { onClose: () => void }) {
  return (
    <AuthHelpModal title="아이디 찾기" description="가입 시 사용한 이름과 학교 이메일 주소를 확인해 주세요." onClose={onClose}>
      <HelpNoticeForm buttonLabel="조회 절차 확인">
        <label className="auth-field-label" htmlFor="find-id-name">이름</label>
        <div className="auth-input-wrap"><UserRound size={18} aria-hidden="true" /><input id="find-id-name" autoComplete="name" placeholder="이름을 입력하세요" required /></div>
        <label className="auth-field-label auth-password-label" htmlFor="find-id-email">학교 이메일</label>
        <div className="auth-input-wrap"><Mail size={18} aria-hidden="true" /><input id="find-id-email" type="email" autoComplete="email" placeholder="이메일 주소를 입력하세요" required /></div>
      </HelpNoticeForm>
    </AuthHelpModal>
  );
}
