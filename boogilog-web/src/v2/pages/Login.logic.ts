import { DCLogic } from "../runtime";
import { clearAuthToken, getAuthToken, liveApi, login, signup } from "../../pages/auth/authApi";
import { getMe, errorMessage } from "../api/studentApi";

export default class LoginLogic extends DCLogic {
  constructor(p: Record<string, unknown>) {
    super(p);
    this.state = { email: liveApi ? "" : "demo1@example.com", pw: liveApi ? "" : "demo1234", keep: false, register: false, name: "", err: "", busy: false };
  }
  async submit() {
    const s = this.state;
    if (s.busy) return;
    if (s.register && (!s.name.trim() || s.pw.length<8)) { this.setState({err:"닉네임과 8자 이상의 비밀번호를 입력하세요."});return; }
    if (!s.email.trim() || !s.pw) { this.setState({ err: "이메일과 비밀번호를 입력해 주세요." }); return; }
    if (!liveApi) {
      if (s.email.trim() === "demo1@example.com" && s.pw === "demo1234") this.props.navigate("/v2");
      else this.setState({ err: "이메일 또는 비밀번호를 확인해 주세요." });
      return;
    }
    this.setState({ busy: true, err: "" });
    try {
      clearAuthToken();
      if (s.register) await signup(s.email, s.pw, s.name); else await login(s.email, s.pw);
      const me = await getMe();
      if (getAuthToken()) this.props.navigate(me.profileCompleted ? "/v2" : "/v2/start", { replace: true });
    } catch (e) {
      clearAuthToken();
      this.setState({ err: errorMessage(e) });
    } finally { this.setState({ busy: false }); }
  }
  renderVals() {
    const s = this.state;
    return {
      ...s, live: liveApi, mockData: !liveApi, setEmail: (e: React.ChangeEvent<HTMLInputElement>) => this.setState({ email: e.target.value, err: "" }),
      setPw: (e: React.ChangeEvent<HTMLInputElement>) => this.setState({ pw: e.target.value, err: "" }),
      tryLogin: () => void this.submit(), toggleRegister:()=>this.setState({register:!s.register,err:""}), setName:(e:React.ChangeEvent<HTMLInputElement>)=>this.setState({name:e.target.value}),
      demos: liveApi ? [] : [{ label: "2학년 김한성", href: "/v2" }, { label: "처음 로그인 (1~4학년)", href: "/v2/start" }]
    };
  }
}
