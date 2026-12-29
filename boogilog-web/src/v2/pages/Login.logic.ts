/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { DCLogic } from "../runtime";

export default class LoginLogic extends DCLogic {
  constructor(p){ super(p); this.state = { email:'demo1@example.com', pw:'demo1234', keep:true }; }
  renderVals(){
    const s=this.state, ok=s.email.trim()==='demo1@example.com'&&s.pw==='demo1234';
    return {
      email:s.email, pw:s.pw, setEmail:(e)=>this.setState({email:e.target.value,err:false}), setPw:(e)=>this.setState({pw:e.target.value,err:false}),
      err:!!s.err, goHref: ok?'/v2':'#', tryLogin:()=>{ if(!ok) this.setState({err:true}); },
      toggleKeep:()=>this.setState({keep:!s.keep}), keepBg:s.keep?'#003C8F':'#FFFFFF', keepMark:s.keep?'✓':'',
      demos:[{label:'2학년 김한성',href:'/v2'},{label:'처음 로그인 (1~4학년)',href:'First/v2/login'}]
    };
  }
}
