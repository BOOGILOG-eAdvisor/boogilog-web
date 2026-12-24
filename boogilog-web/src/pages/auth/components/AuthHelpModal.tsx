import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { X } from "lucide-react";

interface AuthHelpModalProps {
  title: string;
  description: string;
  children: ReactNode;
  onClose: () => void;
}

export default function AuthHelpModal({ title, description, children, onClose }: AuthHelpModalProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="auth-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title" aria-describedby="auth-modal-description">
        <button className="auth-modal-close" type="button" aria-label="닫기" onClick={onClose}><X size={20} /></button>
        <span className="auth-modal-kicker">BOOGILOG ACCOUNT HELP</span>
        <h2 id="auth-modal-title">{title}</h2>
        <p id="auth-modal-description">{description}</p>
        {children}
      </section>
    </div>
  );
}

export function HelpNoticeForm({ children, buttonLabel }: { children: ReactNode; buttonLabel: string }) {
  const [message, setMessage] = useState("");
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("현재는 계정 조회 또는 재설정 요청이 전송되지 않습니다. 본인 확인 절차가 준비되면 이용할 수 있습니다.");
  }
  return <form className="auth-help-form" onSubmit={handleSubmit}>{children}<button className="auth-submit-button" type="submit">{buttonLabel} <span>→</span></button>{message && <p className="auth-help-response" role="status">{message}</p>}<p className="auth-help-note">아이디 찾기와 비밀번호 재설정은 본인 확인 및 계정 조회 API 연결 후 제공됩니다.</p></form>;
}
