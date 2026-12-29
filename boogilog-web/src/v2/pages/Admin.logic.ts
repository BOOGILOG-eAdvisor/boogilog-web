/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { DCLogic } from "../runtime";

export default class AdminLogic extends DCLogic {
  constructor(p){ super(p); this.state = { r:'이번 학기', badge:{0:'우수 졸업생',1:'교수 추천'}, exp:false }; }
  renderVals() {
    const chip=(label,on,go)=>({label,go,bg:on?'#111827':'#FFFFFF',fg:on?'#FFFFFF':'#4B5563',border:on?'1px solid #111827':'1px solid #E5E9F0'});
    const s=this.state, m=s.r==='전체'?3.2:(s.r==='이번 달'?0.4:1);
    const n=(x)=>Math.round(x*m).toLocaleString();
    const C=[['웹공학 × 빅데이터',420,96],['웹공학 × UX/UI',300,71],['빅데이터 × AI',350,64],['모바일 × 웹공학',180,52],['AI × 빅데이터',260,40]];
    const mx=Math.max(...C.map(c=>c[1]));
    const MAPS=[['이도윤 선배 · 백엔드','웹공학 × 빅데이터',12],['최지우 선배 · 프론트엔드','웹공학 × UX/UI',8],['한민재 선배 · 분석가','빅데이터 × AI',9],['정하린 선배 · 모바일','모바일 × 웹공학',5]];
    return {
      ranges:['이번 달','이번 학기','전체'].map(x=>chip(x,x===s.r,()=>this.setState({r:x}))),
      exportIt:()=>this.setState({exp:true}), exportLabel:s.exp?'CSV 준비됨':'CSV 내보내기',
      kpis:[{l:'가입 학생',v:n(1380),d:'신입생 1,400명 중'},{l:'로드맵 작성',v:n(1105),d:'작성률 80%'},{l:'선배 로드맵 가져가기',v:n(312),d:'지난 학기보다 +18%'},{l:'게시글',v:n(2240),d:'AI 요약 완료 96%'}],
      combos:C.map(([a,sim,real])=>({n:a,s:n(sim),r:n(real),sw:Math.round(sim/mx*100)+'%',rw:Math.round(real/mx*100)+'%'})),
      tops:[['웹프레임워크1',612],['데이터베이스설계',588],['웹서버프로그래밍',540],['인공지능',497],['빅데이터프로그래밍',455]].map(([nn,v],i)=>({i:i+1,n:nn,v:n(v)})),
      maps:MAPS.map(([nn,t,f],i)=>({n:nn,t,f,opts:['없음','우수 졸업생','교수 추천'].map(o=>{const on=(s.badge[i]||'없음')===o;return {label:o,go:()=>this.setState({badge:{...s.badge,[i]:o}}),bg:on?'#111827':'#FFFFFF',fg:on?'#FFFFFF':'#4B5563',border:on?'1px solid #111827':'1px solid #E5E9F0'};})}))
    };
  }
}
