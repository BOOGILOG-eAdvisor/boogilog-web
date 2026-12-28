import { useState, type FormEvent } from "react";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { clearAuthToken, liveApi, login } from "../authApi";

interface LoginFormProps {
  onFindId: () => void;
  onFindPassword: () => void;
}

export default function LoginForm({ onFindId, onFindPassword }: LoginFormProps) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setMessage("");
    if (!email.trim() || !password) {
      setMessage("이메일과 비밀번호를 모두 입력해 주세요.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setMessage("올바른 이메일 주소를 입력해 주세요.");
      return;
    }
    if (liveApi) {
      setLoading(true);
      try {
        clearAuthToken();
        await login(email, password);
        navigate("/main", { replace: true });
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "로그인에 실패했어요.");
      } finally {
        setLoading(false);
      }
      return;
    }
    if (email.trim().toLowerCase() === "admin@hansung.ac.kr" && password === "admin") {
      navigate("/main", { replace: true });
      return;
    }
    setMessage("이메일 또는 비밀번호를 확인해 주세요.");
  }

  return (
    <form className="auth-login-form" onSubmit={handleSubmit} noValidate>
      <label className="auth-field-label" htmlFor="login-email">아이디 <span>이메일 주소</span></label>
      <div className="auth-input-wrap">
        <Mail size={18} aria-hidden="true" />
        <input id="login-email" type="email" inputMode="email" autoComplete="username" placeholder="학교 이메일 주소를 입력하세요" value={email} onChange={(event) => { setEmail(event.target.value); setMessage(""); }} />
      </div>

      <label className="auth-field-label auth-password-label" htmlFor="login-password">비밀번호</label>
      <div className="auth-input-wrap">
        <LockKeyhole size={18} aria-hidden="true" />
        <input id="login-password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="비밀번호를 입력하세요" value={password} onChange={(event) => { setPassword(event.target.value); setMessage(""); }} />
        <button className="auth-password-toggle" type="button" aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 표시"} onClick={() => setShowPassword((shown) => !shown)}>
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {message && <p className="auth-form-message" role="alert">{message}</p>}
      <button className="auth-submit-button" type="submit" disabled={loading}>{loading ? "로그인 중…" : "로그인"} <span>→</span></button>

      <div className="auth-account-links">
        <button type="button" onClick={onFindId}>아이디 찾기</button>
        <span />
        <button type="button" onClick={onFindPassword}>비밀번호 찾기</button>
      </div>
    </form>
  );
}
