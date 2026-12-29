/* eslint-disable */
// @ts-nocheck
// 시안 화면 로직 (가짜 데이터). API 연결 시 renderVals 안의 데이터를 API 응답으로 바꾸면 돼요.
import { DCLogic } from "../runtime";

export default class CoursesLogic extends DCLogic {
  constructor(p){ super(p); this.state = { q:'', tr:'전체', k:'전체', t:'전체', id:0, added:{} }; }
  renderVals() {
    const chip=(label,on,go)=>({label,go,bg:on?'#111827':'#FFFFFF',fg:on?'#FFFFFF':'#4B5563',border:on?'1px solid #111827':'1px solid #E5E9F0'});
    const col={전공필수:['#EEF3FB','#003C8F'],전공선택:['#E8F0FC','#1D4E89'],교양:['#E3F4EE','#0F7B6C']};
    const C=[
      {name:'웹프레임워크1',kind:'전공필수',track:'웹공학',year:'3학년',term:'2027-1',sr:'12명 중 9명',desc:'React로 컴포넌트 기반 웹 화면을 만드는 과목. 웹프로그래밍 다음에 듣는 경우가 많아요.',with:['웹서버프로그래밍','데이터베이스설계']},
      {name:'웹서버프로그래밍',kind:'전공필수',track:'웹공학',year:'3학년',term:'2027-1',sr:'12명 중 10명',desc:'서버와 REST API를 직접 만들어 보는 과목. 백엔드 진로 선배들이 가장 많이 추천했어요.',with:['웹프레임워크1','데이터베이스설계']},
      {name:'SW설계 및 테스트',kind:'전공필수',track:'웹공학',year:'3학년',term:'2027-1',sr:'12명 중 5명',desc:'요구사항 분석, 설계, 테스트 과정을 팀 프로젝트로 경험해요.',with:['웹프레임워크2']},
      {name:'웹프레임워크2',kind:'전공필수',track:'웹공학',year:'3학년',term:'2027-2',sr:'12명 중 8명',desc:'웹프레임워크1에 이어 상태 관리와 배포까지 다뤄요.',with:['클라우드 컴퓨팅']},
      {name:'클라우드 컴퓨팅',kind:'전공필수',track:'웹공학',year:'3학년',term:'2027-2',sr:'12명 중 7명',desc:'클라우드 서비스에 서버를 올리고 운영하는 방법을 배워요.',with:['웹프레임워크2','데이터마이닝']},
      {name:'웹공학 캡스톤디자인',kind:'전공필수',track:'웹공학',year:'4학년',term:'2028-1',sr:'12명 중 12명',desc:'팀으로 서비스를 기획부터 배포까지 완성하는 졸업 프로젝트.',with:['SW설계 및 테스트']},
      {name:'데이터베이스설계',kind:'전공필수',track:'빅데이터',year:'3학년',term:'2027-1',sr:'12명 중 9명',desc:'ERD 설계와 정규화, SQL을 실습해요.',with:['웹서버프로그래밍','빅데이터프로그래밍']},
      {name:'빅데이터프로그래밍',kind:'전공필수',track:'빅데이터',year:'3학년',term:'2027-1',sr:'12명 중 8명',desc:'파이썬으로 대용량 데이터를 처리하고 분석해요.',with:['데이터베이스설계','인공지능']},
      {name:'인공지능',kind:'전공필수',track:'빅데이터',year:'3학년',term:'2027-1',sr:'12명 중 6명',desc:'머신러닝 기본 모델을 직접 구현해 봐요.',with:['빅데이터프로그래밍']},
      {name:'데이터마이닝',kind:'전공필수',track:'빅데이터',year:'3학년',term:'2027-2',sr:'12명 중 6명',desc:'데이터에서 패턴을 찾는 분석 기법을 배워요.',with:['인공지능']},
      {name:'데이터의 이해',kind:'교양',track:'교양',year:'1~2학년',term:'2027-1',sr:'12명 중 4명',desc:'데이터 리터러시 기초 교양.',with:['IT와 사회']}
    ];
    const s=this.state,q=s.q.trim();
    const list=C.map((c,i)=>({...c,i})).filter(c=>(s.tr==='전체'||c.track===s.tr)&&(s.k==='전체'||c.kind===s.k)&&(s.t==='전체'||c.term===s.t)&&(!q||c.name.includes(q)));
    const cur0=C[s.id], cur={...cur0,bg:col[cur0.kind][0],fg:col[cur0.kind][1]};
    const on=!!s.added[s.id];
    return {
      q:s.q, setQ:(e)=>this.setState({q:e.target.value}),
      tracks:['전체','웹공학','빅데이터'].map(t=>chip(t,t===s.tr,()=>this.setState({tr:t}))),
      kinds:['전체','전공필수','교양'].map(t=>chip(t,t===s.k,()=>this.setState({k:t}))),
      terms:['전체','2027-1','2027-2'].map(t=>chip(t,t===s.t,()=>this.setState({t:t}))),
      list:list.map(c=>({...c,bg:col[c.kind][0],fg:col[c.kind][1],border:c.i===s.id?'2px solid #2C82C9':'1px solid #E5E9F0',pick:()=>this.setState({id:c.i})})),
      none:list.length===0, cur,
      add:()=>this.setState({added:{...s.added,[s.id]:true}}), added:on,
      addLabel:on?'3학년 1학기에 담김':'로드맵 3학년 1학기에 담기', addBg:on?'#EEF3FB':'#003C8F', addFg:on?'#003C8F':'#FFFFFF'
    };
  }
}
