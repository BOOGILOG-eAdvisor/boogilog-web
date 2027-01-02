/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { DCLogic } from "../runtime";
import { liveApi, login } from "../../pages/auth/authApi";

export default class LoginLogic extends DCLogic {
  constructor(p){ super(p); this.state = { email:'demo1@example.com', pw:'demo1234', keep:true, loading:false }; }
  renderVals(){
    const s=this.state;
    const tryLogin = async () => {
      if (liveApi) {
        if (!s.email.trim() || !s.pw) {
          this.setState({err:true});
          return;
        }
        this.setState({loading:true,err:false});
        try {
          await login(s.email, s.pw);
          window.location.href="/v2";
        } catch (error) {
          this.setState({err:error.message,loading:false});
        }
        return;
      }
      const ok=s.email.trim()==='demo1@example.com'&&s.pw==='demo1234';
      if(!ok) this.setState({err:true});
      else window.location.href="/v2";
    };
    return {
      email:s.email, pw:s.pw, setEmail:(e)=>this.setState({email:e.target.value,err:false}), setPw:(e)=>this.setState({pw:e.target.value,err:false}),
      mockData:!liveApi,err:s.err===true?'이메일 또는 비밀번호를 확인해 주세요.':s.err, loading:!!s.loading, goHref:'#', tryLogin,
      toggleKeep:()=>this.setState({keep:!s.keep}), keepBg:s.keep?'#003C8F':'#FFFFFF', keepMark:s.keep?'✓':'',
      demos:[{label:'2학년 김한성',href:'/v2'},{label:'처음 로그인 (1~4학년)',href:'First/v2/login'}]
    };
  }
}
